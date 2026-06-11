/**
 * Analytics Worker
 * 
 * Processes analytics jobs from the analytics queue
 * Handles revenue calculations, owner analytics, admin analytics
 */

const { Worker } = require('bullmq');
const { getRedisConfig } = require('../config/bullmq');
const { QUEUE_NAMES, workerOptions } = require('../config/bullmq');
const { processAnalyticsJob } = require('../processors/analyticsProcessor');

let analyticsWorker = null;

/**
 * Get or create Analytics Worker instance
 */
function getAnalyticsWorker() {
  if (!analyticsWorker) {
    analyticsWorker = new Worker(
      QUEUE_NAMES.ANALYTICS,
      async (job) => {
        console.log(`📊 Processing analytics job: ${job.id} - ${job.name}`);
        return await processAnalyticsJob(job);
      },
      {
        ...workerOptions,
        connection: getRedisConfig(),
      }
    );
    
    // Handle worker events
    analyticsWorker.on('completed', (job) => {
      console.log(`✅ Analytics worker completed job: ${job.id}`);
    });
    
    analyticsWorker.on('failed', (job, error) => {
      console.error(`❌ Analytics worker failed job: ${job.id}`, error);
    });
    
    analyticsWorker.on('error', (error) => {
      console.error('❌ Analytics worker error:', error);
    });
  }
  return analyticsWorker;
}

/**
 * Start analytics worker
 */
async function startAnalyticsWorker() {
  const worker = getAnalyticsWorker();
  // Workers auto-start when created, no need to call run()
  console.log('📊 Analytics worker started');
}

/**
 * Stop analytics worker
 */
async function stopAnalyticsWorker() {
  if (analyticsWorker) {
    await analyticsWorker.close();
    analyticsWorker = null;
    console.log('🛑 Analytics worker stopped');
  }
}

/**
 * Get worker status
 */
function getWorkerStatus() {
  return {
    running: analyticsWorker !== null,
    queue: QUEUE_NAMES.ANALYTICS,
  };
}

module.exports = {
  getAnalyticsWorker,
  startAnalyticsWorker,
  stopAnalyticsWorker,
  getWorkerStatus,
};