/**
 * Cleanup Queue
 * 
 * Manages cleanup jobs using BullMQ
 * Integrates with existing garbage collection system
 * Node-cron triggers jobs, BullMQ executes them
 */

const { Queue } = require('bullmq');
const { getRedisClient } = require('../config/bullmq');
const { QUEUE_NAMES, JOB_TYPES, queueOptions } = require('../config/bullmq');

let cleanupQueue = null;

/**
 * Get or create Cleanup Queue instance
 */
function getCleanupQueue() {
  if (!cleanupQueue) {
    cleanupQueue = new Queue(QUEUE_NAMES.CLEANUP, {
      ...queueOptions,
      connection: getRedisClient(),
    });
    
    // Handle queue events
    cleanupQueue.on('error', (error) => {
      console.error('❌ Cleanup Queue error:', error);
    });
    
    cleanupQueue.on('waiting', (job) => {
      console.log(`🧹 Cleanup job waiting: ${job.id}`);
    });
    
    cleanupQueue.on('active', (job) => {
      console.log(`🧹 Cleanup job started: ${job.id}`);
    });
    
    cleanupQueue.on('completed', (job) => {
      console.log(`✅ Cleanup job completed: ${job.id}`);
    });
    
    cleanupQueue.on('failed', (job, error) => {
      console.error(`❌ Cleanup job failed: ${job.id}`, error);
    });
  }
  return cleanupQueue;
}

/**
 * Add booking cleanup job
 */
async function addBookingCleanupJob() {
  const queue = getCleanupQueue();
  return await queue.add(JOB_TYPES.CLEANUP.BOOKING_CLEANUP, {
    action: 'booking-cleanup',
  });
}

/**
 * Add OTP cleanup job
 */
async function addOTPCleanupJob() {
  const queue = getCleanupQueue();
  return await queue.add(JOB_TYPES.CLEANUP.OTP_CLEANUP, {
    action: 'otp-cleanup',
  });
}

/**
 * Add notification cleanup job
 */
async function addNotificationCleanupJob() {
  const queue = getCleanupQueue();
  return await queue.add(JOB_TYPES.CLEANUP.NOTIFICATION_CLEANUP, {
    action: 'notification-cleanup',
  });
}

/**
 * Add vehicle cleanup job
 */
async function addVehicleCleanupJob() {
  const queue = getCleanupQueue();
  return await queue.add(JOB_TYPES.CLEANUP.VEHICLE_CLEANUP, {
    action: 'vehicle-cleanup',
  });
}

/**
 * Add session cleanup job
 */
async function addSessionCleanupJob() {
  const queue = getCleanupQueue();
  return await queue.add(JOB_TYPES.CLEANUP.SESSION_CLEANUP, {
    action: 'session-cleanup',
  });
}

/**
 * Add ticket cleanup job
 */
async function addTicketCleanupJob() {
  const queue = getCleanupQueue();
  return await queue.add(JOB_TYPES.CLEANUP.TICKET_CLEANUP, {
    action: 'ticket-cleanup',
  });
}

/**
 * Add Redis cleanup job
 */
async function addRedisCleanupJob() {
  const queue = getCleanupQueue();
  return await queue.add(JOB_TYPES.CLEANUP.REDIS_CLEANUP, {
    action: 'redis-cleanup',
  });
}

/**
 * Add orphan image cleanup job
 */
async function addOrphanImageCleanupJob() {
  const queue = getCleanupQueue();
  return await queue.add(JOB_TYPES.CLEANUP.ORPHAN_IMAGE_CLEANUP, {
    action: 'orphan-image-cleanup',
  });
}

/**
 * Add analytics archival job
 */
async function addAnalyticsArchivalJob() {
  const queue = getCleanupQueue();
  return await queue.add(JOB_TYPES.CLEANUP.ANALYTICS_ARCHIVAL, {
    action: 'analytics-archival',
  });
}

/**
 * Get queue statistics
 */
async function getQueueStats() {
  const queue = getCleanupQueue();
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
  if (cleanupQueue) {
    await cleanupQueue.close();
    cleanupQueue = null;
    console.log('🧹 Cleanup queue closed');
  }
}

module.exports = {
  getCleanupQueue,
  addBookingCleanupJob,
  addOTPCleanupJob,
  addNotificationCleanupJob,
  addVehicleCleanupJob,
  addSessionCleanupJob,
  addTicketCleanupJob,
  addRedisCleanupJob,
  addOrphanImageCleanupJob,
  addAnalyticsArchivalJob,
  getQueueStats,
  closeQueue,
};