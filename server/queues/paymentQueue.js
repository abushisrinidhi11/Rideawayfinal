/**
 * Payment Queue
 * 
 * Manages payment processing jobs using BullMQ
 * Payment verification, receipt generation, and analytics update are queued
 */

const { Queue } = require('bullmq');
const { getRedisClient } = require('../config/bullmq');
const { QUEUE_NAMES, JOB_TYPES, queueOptions } = require('../config/bullmq');

let paymentQueue = null;

/**
 * Get or create Payment Queue instance
 */
function getPaymentQueue() {
  if (!paymentQueue) {
    paymentQueue = new Queue(QUEUE_NAMES.PAYMENT, {
      ...queueOptions,
      connection: getRedisClient(),
    });
    
    // Handle queue events
    paymentQueue.on('error', (error) => {
      console.error('❌ Payment Queue error:', error);
    });
    
    paymentQueue.on('waiting', (job) => {
      console.log(`💳 Payment job waiting: ${job.id}`);
    });
    
    paymentQueue.on('active', (job) => {
      console.log(`💳 Payment job started: ${job.id}`);
    });
    
    paymentQueue.on('completed', (job) => {
      console.log(`✅ Payment job completed: ${job.id}`);
    });
    
    paymentQueue.on('failed', (job, error) => {
      console.error(`❌ Payment job failed: ${job.id}`, error);
    });
  }
  return paymentQueue;
}

/**
 * Add payment verification job
 */
async function addPaymentVerificationJob(bookingId, paymentId, razorpayOrderId, razorpayPaymentId, userId) {
  const queue = getPaymentQueue();
  return await queue.add(JOB_TYPES.PAYMENT.VERIFICATION, {
    bookingId,
    paymentId,
    razorpayOrderId,
    razorpayPaymentId,
    userId,
    action: 'verification',
  });
}

/**
 * Add receipt generation job
 */
async function addReceiptGenerationJob(bookingId, paymentId, userId, amount) {
  const queue = getPaymentQueue();
  return await queue.add(JOB_TYPES.PAYMENT.RECEIPT_GENERATION, {
    bookingId,
    paymentId,
    userId,
    amount,
    action: 'receipt-generation',
  });
}

/**
 * Add transaction logging job
 */
async function addTransactionLoggingJob(bookingId, paymentId, userId, amount, status, method) {
  const queue = getPaymentQueue();
  return await queue.add(JOB_TYPES.PAYMENT.TRANSACTION_LOGGING, {
    bookingId,
    paymentId,
    userId,
    amount,
    status,
    method,
    action: 'transaction-logging',
  });
}

/**
 * Add analytics update job
 */
async function addAnalyticsUpdateJob(bookingId, paymentId, userId, amount, status) {
  const queue = getPaymentQueue();
  return await queue.add(JOB_TYPES.PAYMENT.ANALYTICS_UPDATE, {
    bookingId,
    paymentId,
    userId,
    amount,
    status,
    action: 'analytics-update',
  });
}

/**
 * Add notification generation job
 */
async function addNotificationGenerationJob(bookingId, userId, status, amount) {
  const queue = getPaymentQueue();
  return await queue.add(JOB_TYPES.PAYMENT.NOTIFICATION_GENERATION, {
    bookingId,
    userId,
    status,
    amount,
    action: 'notification-generation',
  });
}

/**
 * Get queue statistics
 */
async function getQueueStats() {
  const queue = getPaymentQueue();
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
  if (paymentQueue) {
    await paymentQueue.close();
    paymentQueue = null;
    console.log('💳 Payment queue closed');
  }
}

module.exports = {
  getPaymentQueue,
  addPaymentVerificationJob,
  addReceiptGenerationJob,
  addTransactionLoggingJob,
  addAnalyticsUpdateJob,
  addNotificationGenerationJob,
  getQueueStats,
  closeQueue,
};