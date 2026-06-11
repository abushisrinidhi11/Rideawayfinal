/**
 * Email Worker
 * 
 * Processes email jobs from the email queue
 * Handles all email sending operations asynchronously
 */

const { Worker } = require('bullmq');
const { getRedisConfig } = require('../config/bullmq');
const { QUEUE_NAMES, workerOptions } = require('../config/bullmq');
const { processEmail } = require('../processors/emailProcessor');

let emailWorker = null;

/**
 * Get or create Email Worker instance
 */
function getEmailWorker() {
  if (!emailWorker) {
    emailWorker = new Worker(
      QUEUE_NAMES.EMAIL,
      async (job) => {
        console.log(`📧 Processing email job: ${job.id} - ${job.name}`);
        return await processEmail(job);
      },
      {
        ...workerOptions,
        connection: getRedisConfig(),
      }
    );
    
    // Handle worker events
    emailWorker.on('completed', (job) => {
      console.log(`✅ Email worker completed job: ${job.id}`);
    });
    
    emailWorker.on('failed', (job, error) => {
      console.error(`❌ Email worker failed job: ${job.id}`, error);
    });
    
    emailWorker.on('error', (error) => {
      console.error('❌ Email worker error:', error);
    });
  }
  return emailWorker;
}

/**
 * Start email worker
 */
async function startEmailWorker() {
  const worker = getEmailWorker();
  // Workers auto-start when created, no need to call run()
  console.log('📧 Email worker started');
}

/**
 * Stop email worker
 */
async function stopEmailWorker() {
  if (emailWorker) {
    await emailWorker.close();
    emailWorker = null;
    console.log('🛑 Email worker stopped');
  }
}

/**
 * Get worker status
 */
function getWorkerStatus() {
  return {
    running: emailWorker !== null,
    queue: QUEUE_NAMES.EMAIL,
  };
}

module.exports = {
  getEmailWorker,
  startEmailWorker,
  stopEmailWorker,
  getWorkerStatus,
};