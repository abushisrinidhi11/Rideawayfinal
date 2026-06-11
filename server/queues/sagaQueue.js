/**
 * Saga Queue
 * 
 * Manages Saga execution jobs using BullMQ
 * Heavy Saga workflows are queued for background processing
 */

const { Queue } = require('bullmq');
const { getRedisClient } = require('../config/bullmq');
const { QUEUE_NAMES, JOB_TYPES, queueOptions } = require('../config/bullmq');

let sagaQueue = null;

/**
 * Get or create Saga Queue instance
 */
function getSagaQueue() {
  if (!sagaQueue) {
    sagaQueue = new Queue(QUEUE_NAMES.SAGA || 'saga', {
      ...queueOptions,
      connection: getRedisClient(),
    });
    
    // Handle queue events
    sagaQueue.on('error', (error) => {
      console.error('❌ Saga Queue error:', error);
    });
    
    sagaQueue.on('waiting', (job) => {
      console.log(`🔄 Saga job waiting: ${job.id}`);
    });
    
    sagaQueue.on('active', (job) => {
      console.log(`🔄 Saga job started: ${job.id}`);
    });
    
    sagaQueue.on('completed', (job) => {
      console.log(`✅ Saga job completed: ${job.id}`);
    });
    
    sagaQueue.on('failed', (job, error) => {
      console.error(`❌ Saga job failed: ${job.id}`, error);
    });
  }
  return sagaQueue;
}

/**
 * Add Booking Saga job
 */
async function addBookingSagaJob(metadata) {
  const queue = getSagaQueue();
  const sagaId = `booking-saga-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  return await queue.add(JOB_TYPES.SAGA?.BOOKING || 'booking-saga', {
    sagaId,
    sagaType: 'booking',
    metadata,
  }, {
    jobId: sagaId,
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  });
}

/**
 * Add Payment Saga job
 */
async function addPaymentSagaJob(metadata) {
  const queue = getSagaQueue();
  const sagaId = `payment-saga-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  return await queue.add(JOB_TYPES.SAGA?.PAYMENT || 'payment-saga', {
    sagaId,
    sagaType: 'payment',
    metadata,
  }, {
    jobId: sagaId,
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  });
}

/**
 * Add Saga retry job
 */
async function addSagaRetryJob(sagaId) {
  const queue = getSagaQueue();
  
  return await queue.add(JOB_TYPES.SAGA?.RETRY || 'saga-retry', {
    sagaId,
    action: 'retry',
  }, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  });
}

/**
 * Get queue statistics
 */
async function getQueueStats() {
  const queue = getSagaQueue();
  const waiting = await queue.getWaiting();
  const active = await queue.getActive();
  const completed = await queue.getCompleted();
  const failed = await queue.getFailed();
  const delayed = await queue.getDelayed();
  
  return {
    waiting: waiting.length,
    active: active.length,
    completed: completed.length,
    failed: failed.length,
    delayed: delayed.length,
  };
}

/**
 * Close queue connection
 */
async function closeQueue() {
  if (sagaQueue) {
    await sagaQueue.close();
    sagaQueue = null;
    console.log('🔄 Saga queue closed');
  }
}

module.exports = {
  getSagaQueue,
  addBookingSagaJob,
  addPaymentSagaJob,
  addSagaRetryJob,
  getQueueStats,
  closeQueue,
};
