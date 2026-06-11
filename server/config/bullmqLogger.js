/**
 * BullMQ Winston Logger Configuration
 * 
 * Centralized logging for all BullMQ operations
 * Logs job lifecycle events, worker events, and errors
 */

const winston = require('winston');
const path = require('path');

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: process.env.BULLMQ_LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'bullmq' },
  transports: [
    // Write all logs to combined.log
    new winston.transports.File({
      filename: path.join(__dirname, '../../logs/bullmq.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Write error logs to error.log
    new winston.transports.File({
      filename: path.join(__dirname, '../../logs/bullmq-error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: consoleFormat,
  }));
}

/**
 * Log job created event
 */
function logJobCreated(queueName, jobId, jobName, data) {
  logger.info('Job created', {
    queueName,
    jobId,
    jobName,
    data: sanitizeData(data),
  });
}

/**
 * Log job started event
 */
function logJobStarted(queueName, jobId, jobName) {
  logger.info('Job started', {
    queueName,
    jobId,
    jobName,
  });
}

/**
 * Log job completed event
 */
function logJobCompleted(queueName, jobId, jobName, duration) {
  logger.info('Job completed', {
    queueName,
    jobId,
    jobName,
    duration: `${duration}ms`,
  });
}

/**
 * Log job failed event
 */
function logJobFailed(queueName, jobId, jobName, error, attemptsMade) {
  logger.error('Job failed', {
    queueName,
    jobId,
    jobName,
    error: error.message,
    stack: error.stack,
    attemptsMade,
  });
}

/**
 * Log job retried event
 */
function logJobRetried(queueName, jobId, jobName, attemptNumber, nextDelay) {
  logger.warn('Job retried', {
    queueName,
    jobId,
    jobName,
    attemptNumber,
    nextDelay: `${nextDelay}ms`,
  });
}

/**
 * Log job moved to DLQ event
 */
function logJobMovedToDLQ(queueName, jobId, jobName, error) {
  logger.error('Job moved to DLQ', {
    queueName,
    jobId,
    jobName,
    error: error.message,
    stack: error.stack,
  });
}

/**
 * Log worker started event
 */
function logWorkerStarted(queueName, workerId) {
  logger.info('Worker started', {
    queueName,
    workerId,
  });
}

/**
 * Log worker shutdown event
 */
function logWorkerShutdown(queueName, workerId) {
  logger.info('Worker shutdown', {
    queueName,
    workerId,
  });
}

/**
 * Log queue error event
 */
function logQueueError(queueName, error) {
  logger.error('Queue error', {
    queueName,
    error: error.message,
    stack: error.stack,
  });
}

/**
 * Log worker error event
 */
function logWorkerError(queueName, workerId, error) {
  logger.error('Worker error', {
    queueName,
    workerId,
    error: error.message,
    stack: error.stack,
  });
}

/**
 * Sanitize sensitive data from logs
 */
function sanitizeData(data) {
  if (!data) return {};
  
  const sanitized = { ...data };
  const sensitiveFields = ['password', 'token', 'apiKey', 'secret', 'creditCard', 'cvv'];
  
  Object.keys(sanitized).forEach(key => {
    if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
      sanitized[key] = '***REDACTED***';
    }
  });
  
  return sanitized;
}

/**
 * Create a child logger with additional metadata
 */
function createChildLogger(meta) {
  return logger.child(meta);
}

/**
 * Close logger (flush logs)
 */
async function closeLogger() {
  await new Promise((resolve) => {
    logger.on('finish', resolve);
    logger.end();
  });
  console.log('📝 BullMQ logger closed');
}

module.exports = {
  logger,
  logJobCreated,
  logJobStarted,
  logJobCompleted,
  logJobFailed,
  logJobRetried,
  logJobMovedToDLQ,
  logWorkerStarted,
  logWorkerShutdown,
  logQueueError,
  logWorkerError,
  createChildLogger,
  closeLogger,
};