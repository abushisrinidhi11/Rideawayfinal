const SagaExecution = require('../../models/SagaExecution');
const Redis = require('ioredis');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/saga.log' })
  ]
});

let redisClient;

async function getRedisClient() {
  if (!redisClient) {
    try {
      // Use Upstash configuration from .env
      const host = process.env.UPSTASH_REDIS_HOST;
      const port = parseInt(process.env.UPSTASH_REDIS_PORT, 10);
      const password = process.env.UPSTASH_REDIS_PASSWORD;
      const tlsEnabled = process.env.UPSTASH_REDIS_TLS === 'true';
      if (!host || !port || !password) {
        throw new Error('Missing Upstash Redis configuration');
      }
      const options = { host, port, password };
      if (tlsEnabled) {
        options.tls = {};
      }
      redisClient = new Redis(options);
      redisClient.on('error', (err) => {
        console.warn('Redis connection error:', err.message);
      });
    } catch (error) {
      console.warn('Redis not available, running without Redis');
      return null;
    }
  }
  return redisClient;
}

class BaseSaga {
  constructor(sagaType, steps) {
    this.sagaType = sagaType;
    this.steps = steps;
    this.retryDelays = [2000, 4000, 8000, 16000, 32000]; // Exponential backoff
  }

  async execute(sagaId, metadata) {
    logger.info(`Saga Started: ${sagaId}`, { sagaType: this.sagaType, metadata });

    // Create or update saga execution record
    let sagaExecution = await SagaExecution.findOne({ sagaId });
    if (!sagaExecution) {
      sagaExecution = new SagaExecution({
        sagaId,
        sagaType: this.sagaType,
        status: 'PENDING',
        metadata,
        startedAt: new Date(),
        currentStep: 0,
        completedSteps: [],
        compensationStatus: 'NONE'
      });
    } else {
      sagaExecution.status = 'RUNNING';
      sagaExecution.startedAt = new Date();
    }

    await sagaExecution.save();

    // Store in Redis with TTL (24 hours)
    const redis = await getRedisClient();
    if (redis) {
      await redis.setex(`saga:${sagaId}`, 86400, JSON.stringify({
        sagaId,
        sagaType: this.sagaType,
        status: 'RUNNING',
        currentStep: 0,
        metadata
      }));
      await redis.sadd('saga:active', sagaId);
    }

    try {
      // Execute each step
      for (let i = 0; i < this.steps.length; i++) {
        const step = this.steps[i];
        sagaExecution.currentStep = i + 1;
        // Record step name in completedSteps after successful execution (below)
        logger.info(`Step Started: ${step.name}`, { sagaId, step: i + 1 });

        // Update Redis state
        if (redis) {
          await redis.setex(`saga:${sagaId}`, 86400, JSON.stringify({
            sagaId,
            sagaType: this.sagaType,
            status: 'RUNNING',
            currentStep: i + 1,
            metadata
          }));
        }

        // Execute step with retry logic
        await this.executeStepWithRetry(step, sagaId, metadata, sagaExecution);

        // Mark step as completed
        if (!sagaExecution.completedSteps.includes(step.name)) {
          sagaExecution.completedSteps.push(step.name);
        }
        await sagaExecution.save();

        logger.info(`Step Completed: ${step.name}`, { sagaId, step: i + 1 });
      }

      // All steps completed successfully
      sagaExecution.status = 'COMPLETED';
      sagaExecution.completedAt = new Date();
      await sagaExecution.save();

      // Update Redis
      if (redis) {
        await redis.setex(`saga:${sagaId}`, 86400, JSON.stringify({
          sagaId,
          sagaType: this.sagaType,
          status: 'COMPLETED',
          currentStep: this.steps.length,
          metadata
        }));
        await redis.srem('saga:active', sagaId);
        await redis.sadd('saga:completed', sagaId);
      }

      logger.info(`Saga Completed: ${sagaId}`, { sagaType: this.sagaType });

      return { success: true, sagaExecution };

    } catch (error) {
      logger.error(`Saga Failed: ${sagaId}`, { error: error.message, step: sagaExecution.currentStep });

      // Mark saga as failed and record failed step name
      sagaExecution.status = 'FAILED';
      sagaExecution.failedStep = this.steps[sagaExecution.currentStep - 1]?.name || null;
      sagaExecution.error = {
        message: error.message,
        stack: error.stack,
        step: sagaExecution.currentStep
      };
      await sagaExecution.save();

      // Update Redis
      if (redis) {
        await redis.setex(`saga:${sagaId}`, 86400, JSON.stringify({
          sagaId,
          sagaType: this.sagaType,
          status: 'FAILED',
          currentStep: sagaExecution.currentStep,
          error: error.message,
          metadata
        }));
        await redis.srem('saga:active', sagaId);
        await redis.sadd('saga:failed', sagaId);
      }

      // Start compensation
      await this.compensate(sagaId, metadata, sagaExecution);

      throw error;
    }
  }

  async executeStepWithRetry(step, sagaId, metadata, sagaExecution) {
    let lastError;
    for (let attempt = 0; attempt < sagaExecution.maxRetries; attempt++) {
      try {
        const result = await step.execute(metadata);
        return result;
      } catch (error) {
        lastError = error;
        sagaExecution.retryCount = attempt + 1;
        await sagaExecution.save();

        logger.warn(`Step Retry: ${step.name}`, { 
          sagaId, 
          attempt: attempt + 1, 
          error: error.message 
        });

        if (attempt < sagaExecution.maxRetries - 1) {
          const delay = this.retryDelays[Math.min(attempt, this.retryDelays.length - 1)];
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    throw lastError;
  }

  async compensate(sagaId, metadata, sagaExecution) {
    logger.info(`Compensation Started: ${sagaId}`, { failedStep: sagaExecution.failedStep });

    // Update status to compensating
    sagaExecution.status = 'COMPENSATING';
    sagaExecution.compensationStatus = 'IN_PROGRESS';
    await sagaExecution.save();

    const redis = await getRedisClient();
    if (redis) {
      await redis.setex(`saga:${sagaId}`, 86400, JSON.stringify({
        sagaId,
        sagaType: this.sagaType,
        status: 'COMPENSATING',
        currentStep: sagaExecution.currentStep,
        metadata
      }));
    }

    try {
      // Execute compensations in reverse order
      const completedSteps = [...sagaExecution.completedSteps].reverse();

      for (const stepName of completedSteps) {
        const step = this.steps.find(s => s.name === stepName);
        if (!step) continue;
        if (step.compensate) {
          logger.info(`Compensation Step: ${step.name}`, { sagaId, step: stepName });
          try {
            await step.compensate(metadata);
            logger.info(`Compensation Step Completed: ${step.name}`, { sagaId, step: stepName });
          } catch (error) {
            logger.error(`Compensation Step Failed: ${step.name}`, { sagaId, step: stepName, error: error.message });
          }
        }
      }

      // Mark compensation as completed
      sagaExecution.status = 'COMPENSATED';
      sagaExecution.compensationStatus = 'COMPLETED';
      sagaExecution.compensatedAt = new Date();
      await sagaExecution.save();

      // Update Redis
      if (redis) {
        await redis.setex(`saga:${sagaId}`, 86400, JSON.stringify({
          sagaId,
          sagaType: this.sagaType,
          status: 'COMPENSATED',
          currentStep: sagaExecution.currentStep,
          metadata
        }));
        await redis.srem('saga:failed', sagaId);
        await redis.sadd('saga:compensated', sagaId);
      }

      logger.info(`Compensation Completed: ${sagaId}`);

    } catch (error) {
      sagaExecution.compensationStatus = 'FAILED';
      await sagaExecution.save();
      
      logger.error(`Compensation Failed: ${sagaId}`, { error: error.message });
      
      throw error;
    }
  }

  async retry(sagaId) {
    const sagaExecution = await SagaExecution.findOne({ sagaId });
    if (!sagaExecution) {
      throw new Error('Saga not found');
    }

    if (sagaExecution.status !== 'FAILED' && sagaExecution.status !== 'COMPENSATED') {
      throw new Error('Can only retry failed or compensated sagas');
    }

    logger.info(`Saga Retry: ${sagaId}`, { previousStatus: sagaExecution.status });

    // Reset state for retry
    sagaExecution.status = 'PENDING';
    sagaExecution.currentStep = 0;
    sagaExecution.completedSteps = [];
    sagaExecution.failedStep = null;
    sagaExecution.compensationStatus = 'NONE';
    sagaExecution.retryCount = 0;
    sagaExecution.error = null;
    sagaExecution.startedAt = null;
    sagaExecution.completedAt = null;
    sagaExecution.compensatedAt = null;
    await sagaExecution.save();

    // Update Redis
    const redis = await getRedisClient();
    if (redis) {
      await redis.setex(`saga:${sagaId}`, 86400, JSON.stringify({
        sagaId,
        sagaType: this.sagaType,
        status: 'PENDING',
        currentStep: 0,
        metadata: sagaExecution.metadata
      }));
      await redis.srem('saga:failed', sagaId);
      await redis.srem('saga:compensated', sagaId);
    }

    // Re-execute the saga
    return this.execute(sagaId, sagaExecution.metadata);
  }
}

module.exports = BaseSaga;
