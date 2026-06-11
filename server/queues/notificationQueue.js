/**
 * Notification Queue
 * 
 * Manages notification jobs using BullMQ
 * All notification operations are queued for background processing
 */

const { Queue } = require('bullmq');
const { getRedisClient } = require('../config/bullmq');
const { QUEUE_NAMES, JOB_TYPES, queueOptions } = require('../config/bullmq');

let notificationQueue = null;

/**
 * Get or create Notification Queue instance
 */
function getNotificationQueue() {
  if (!notificationQueue) {
    notificationQueue = new Queue(QUEUE_NAMES.NOTIFICATION, {
      ...queueOptions,
      connection: getRedisClient(),
    });
    
    // Handle queue events
    notificationQueue.on('error', (error) => {
      console.error('❌ Notification Queue error:', error);
    });
    
    notificationQueue.on('waiting', (job) => {
      console.log(`🔔 Notification job waiting: ${job.id}`);
    });
    
    notificationQueue.on('active', (job) => {
      console.log(`🔔 Notification job started: ${job.id}`);
    });
    
    notificationQueue.on('completed', (job) => {
      console.log(`✅ Notification job completed: ${job.id}`);
    });
    
    notificationQueue.on('failed', (job, error) => {
      console.error(`❌ Notification job failed: ${job.id}`, error);
    });
  }
  return notificationQueue;
}

/**
 * Add owner notification job
 */
async function addOwnerNotificationJob(userId, message, type, link = '') {
  const queue = getNotificationQueue();
  return await queue.add(JOB_TYPES.NOTIFICATION.OWNER_NOTIFICATION, {
    userId,
    message,
    type,
    link,
    recipientType: 'owner',
  });
}

/**
 * Add renter notification job
 */
async function addRenterNotificationJob(userId, message, type, link = '') {
  const queue = getNotificationQueue();
  return await queue.add(JOB_TYPES.NOTIFICATION.RENTER_NOTIFICATION, {
    userId,
    message,
    type,
    link,
    recipientType: 'renter',
  });
}

/**
 * Add admin notification job
 */
async function addAdminNotificationJob(userId, message, type, link = '') {
  const queue = getNotificationQueue();
  return await queue.add(JOB_TYPES.NOTIFICATION.ADMIN_NOTIFICATION, {
    userId,
    message,
    type,
    link,
    recipientType: 'admin',
  });
}

/**
 * Add booking update notification job
 */
async function addBookingUpdateNotificationJob(userId, bookingId, status, message) {
  const queue = getNotificationQueue();
  return await queue.add(JOB_TYPES.NOTIFICATION.BOOKING_UPDATE, {
    userId,
    bookingId,
    status,
    message,
    type: 'booking',
  });
}

/**
 * Add payment update notification job
 */
async function addPaymentUpdateNotificationJob(userId, bookingId, paymentStatus, amount) {
  const queue = getNotificationQueue();
  return await queue.add(JOB_TYPES.NOTIFICATION.PAYMENT_UPDATE, {
    userId,
    bookingId,
    paymentStatus,
    amount,
    type: 'payment',
  });
}

/**
 * Get queue statistics
 */
async function getQueueStats() {
  const queue = getNotificationQueue();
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
  if (notificationQueue) {
    await notificationQueue.close();
    notificationQueue = null;
    console.log('🔔 Notification queue closed');
  }
}

module.exports = {
  getNotificationQueue,
  addOwnerNotificationJob,
  addRenterNotificationJob,
  addAdminNotificationJob,
  addBookingUpdateNotificationJob,
  addPaymentUpdateNotificationJob,
  getQueueStats,
  closeQueue,
};