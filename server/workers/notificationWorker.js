/**
 * Notification Worker
 * 
 * Processes notification jobs from the notification queue
 * Handles all notification operations asynchronously
 */

const { Worker } = require('bullmq');
const { getRedisConfig } = require('../config/bullmq');
const { QUEUE_NAMES, workerOptions } = require('../config/bullmq');
const { processNotification } = require('../processors/notificationProcessor');

let notificationWorker = null;

/**
 * Get or create Notification Worker instance
 */
function getNotificationWorker() {
  if (!notificationWorker) {
    notificationWorker = new Worker(
      QUEUE_NAMES.NOTIFICATION,
      async (job) => {
        console.log(`🔔 Processing notification job: ${job.id} - ${job.name}`);
        return await processNotification(job);
      },
      {
        ...workerOptions,
        connection: getRedisConfig(),
      }
    );
    
    // Handle worker events
    notificationWorker.on('completed', (job) => {
      console.log(`✅ Notification worker completed job: ${job.id}`);
    });
    
    notificationWorker.on('failed', (job, error) => {
      console.error(`❌ Notification worker failed job: ${job.id}`, error);
    });
    
    notificationWorker.on('error', (error) => {
      console.error('❌ Notification worker error:', error);
    });
  }
  return notificationWorker;
}

/**
 * Start notification worker
 */
async function startNotificationWorker() {
  const worker = getNotificationWorker();
  // Workers auto-start when created, no need to call run()
  console.log('🔔 Notification worker started');
}

/**
 * Stop notification worker
 */
async function stopNotificationWorker() {
  if (notificationWorker) {
    await notificationWorker.close();
    notificationWorker = null;
    console.log('🛑 Notification worker stopped');
  }
}

/**
 * Get worker status
 */
function getWorkerStatus() {
  return {
    running: notificationWorker !== null,
    queue: QUEUE_NAMES.NOTIFICATION,
  };
}

module.exports = {
  getNotificationWorker,
  startNotificationWorker,
  stopNotificationWorker,
  getWorkerStatus,
};