/**
 * Booking Queue
 * 
 * Manages booking processing jobs using BullMQ
 * Heavy booking workflows are queued for background processing
 */

const { Queue } = require('bullmq');
const { getRedisClient } = require('../config/bullmq');
const { QUEUE_NAMES, JOB_TYPES, queueOptions } = require('../config/bullmq');

let bookingQueue = null;

/**
 * Get or create Booking Queue instance
 */
function getBookingQueue() {
  if (!bookingQueue) {
    bookingQueue = new Queue(QUEUE_NAMES.BOOKING, {
      ...queueOptions,
      connection: getRedisClient(),
    });
    
    // Handle queue events
    bookingQueue.on('error', (error) => {
      console.error('❌ Booking Queue error:', error);
    });
    
    bookingQueue.on('waiting', (job) => {
      console.log(`🚗 Booking job waiting: ${job.id}`);
    });
    
    bookingQueue.on('active', (job) => {
      console.log(`🚗 Booking job started: ${job.id}`);
    });
    
    bookingQueue.on('completed', (job) => {
      console.log(`✅ Booking job completed: ${job.id}`);
    });
    
    bookingQueue.on('failed', (job, error) => {
      console.error(`❌ Booking job failed: ${job.id}`, error);
    });
  }
  return bookingQueue;
}

/**
 * Add booking confirmation job
 */
async function addBookingConfirmationJob(bookingId, renterId, ownerId, carId) {
  const queue = getBookingQueue();
  return await queue.add(JOB_TYPES.BOOKING.CONFIRMATION, {
    bookingId,
    renterId,
    ownerId,
    carId,
    action: 'confirmation',
  });
}

/**
 * Add availability update job
 */
async function addAvailabilityUpdateJob(bookingId, carId, available) {
  const queue = getBookingQueue();
  return await queue.add(JOB_TYPES.BOOKING.AVAILABILITY_UPDATE, {
    bookingId,
    carId,
    available,
    action: 'availability-update',
  });
}

/**
 * Add status update job
 */
async function addStatusUpdateJob(bookingId, status, previousStatus) {
  const queue = getBookingQueue();
  return await queue.add(JOB_TYPES.BOOKING.STATUS_UPDATE, {
    bookingId,
    status,
    previousStatus,
    action: 'status-update',
  });
}

/**
 * Add notification creation job
 */
async function addNotificationCreationJob(bookingId, userId, message, type) {
  const queue = getBookingQueue();
  return await queue.add(JOB_TYPES.BOOKING.NOTIFICATION_CREATION, {
    bookingId,
    userId,
    message,
    type,
    action: 'notification-creation',
  });
}

/**
 * Get queue statistics
 */
async function getQueueStats() {
  const queue = getBookingQueue();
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
  if (bookingQueue) {
    await bookingQueue.close();
    bookingQueue = null;
    console.log('🚗 Booking queue closed');
  }
}

module.exports = {
  getBookingQueue,
  addBookingConfirmationJob,
  addAvailabilityUpdateJob,
  addStatusUpdateJob,
  addNotificationCreationJob,
  getQueueStats,
  closeQueue,
};