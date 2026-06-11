/**
 * Saga Worker
 * 
 * Processes Saga execution jobs from the saga queue
 * Handles heavy Saga workflows asynchronously
 */

const { Worker } = require('bullmq');
const { getRedisConfig } = require('../config/bullmq');
const { QUEUE_NAMES, workerOptions } = require('../config/bullmq');
const { processSagaJob } = require('../processors/sagaProcessor');

let sagaWorker = null;

/**
 * Get or create Saga Worker instance
 */
function getSagaWorker() {
  if (!sagaWorker) {
    sagaWorker = new Worker(
      QUEUE_NAMES.SAGA,
      async (job) => {
        console.log(`🔄 Processing saga job: ${job.id} - ${job.name}`);
        return await processSagaJob(job);
      },
      {
        ...workerOptions,
        connection: getRedisConfig(),
      }
    );
    
    // Handle worker events
    sagaWorker.on('completed', (job) => {
      console.log(`✅ Saga worker completed job: ${job.id}`);
    });
    
    sagaWorker.on('failed', (job, error) => {
      console.error(`❌ Saga worker failed job: ${job.id}`, error);
    });
    
    sagaWorker.on('error', (error) => {
      console.error('❌ Saga worker error:', error);
    });
  }
  return sagaWorker;
}

/**
 * Start saga worker
 */
async function startSagaWorker() {
  const worker = getSagaWorker();
  // Workers auto-start when created, no need to call run()
  console.log('🔄 Saga worker started');
}

/**
 * Stop saga worker
 */
async function stopSagaWorker() {
  if (sagaWorker) {
    await sagaWorker.close();
    sagaWorker = null;
    console.log('🛑 Saga worker stopped');
  }
}

/**
 * Get worker status
 */
function getWorkerStatus() {
  return {
    running: sagaWorker !== null,
    queue: QUEUE_NAMES.SAGA,
  };
}

module.exports = {
  getSagaWorker,
  startSagaWorker,
  stopSagaWorker,
  getWorkerStatus,
};
