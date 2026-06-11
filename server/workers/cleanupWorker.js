/**
 * Cleanup Worker
 * 
 * Processes cleanup jobs from the cleanup queue
 * Integrates with existing garbage collection services
 * Executes cleanup operations asynchronously
 */

const { Worker } = require('bullmq');
const { getRedisConfig } = require('../config/bullmq');
const { QUEUE_NAMES, workerOptions } = require('../config/bullmq');
const { processCleanupJob } = require('../processors/cleanupProcessor');

let cleanupWorker = null;

/**
 * Get or create Cleanup Worker instance
 */
function getCleanupWorker() {
  if (!cleanupWorker) {
    cleanupWorker = new Worker(
      QUEUE_NAMES.CLEANUP,
      async (job) => {
        console.log(`🧹 Processing cleanup job: ${job.id} - ${job.name}`);
        return await processCleanupJob(job);
      },
      {
        ...workerOptions,
        connection: getRedisConfig(),
      }
    );
    
    // Handle worker events
    cleanupWorker.on('completed', (job) => {
      console.log(`✅ Cleanup worker completed job: ${job.id}`);
    });
    
    cleanupWorker.on('failed', (job, error) => {
      console.error(`❌ Cleanup worker failed job: ${job.id}`, error);
    });
    
    cleanupWorker.on('error', (error) => {
      console.error('❌ Cleanup worker error:', error);
    });
  }
  return cleanupWorker;
}

/**
 * Start cleanup worker
 */
async function startCleanupWorker() {
  const worker = getCleanupWorker();
  // Workers auto-start when created, no need to call run()
  console.log('🧹 Cleanup worker started');
}

/**
 * Stop cleanup worker
 */
async function stopCleanupWorker() {
  if (cleanupWorker) {
    await cleanupWorker.close();
    cleanupWorker = null;
    console.log('🛑 Cleanup worker stopped');
  }
}

/**
 * Get worker status
 */
function getWorkerStatus() {
  return {
    running: cleanupWorker !== null,
    queue: QUEUE_NAMES.CLEANUP,
  };
}

module.exports = {
  getCleanupWorker,
  startCleanupWorker,
  stopCleanupWorker,
  getWorkerStatus,
};