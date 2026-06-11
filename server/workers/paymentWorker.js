/**
 * Payment Worker
 * 
 * Processes payment jobs from the payment queue
 * Handles payment verification, receipt generation, analytics updates
 */

const { Worker } = require('bullmq');
const { getRedisConfig } = require('../config/bullmq');
const { QUEUE_NAMES, workerOptions } = require('../config/bullmq');
const { processPaymentJob } = require('../processors/paymentProcessor');

let paymentWorker = null;

/**
 * Get or create Payment Worker instance
 */
function getPaymentWorker() {
  if (!paymentWorker) {
    paymentWorker = new Worker(
      QUEUE_NAMES.PAYMENT,
      async (job) => {
        console.log(`💳 Processing payment job: ${job.id} - ${job.name}`);
        return await processPaymentJob(job);
      },
      {
        ...workerOptions,
        connection: getRedisConfig(),
      }
    );
    
    // Handle worker events
    paymentWorker.on('completed', (job) => {
      console.log(`✅ Payment worker completed job: ${job.id}`);
    });
    
    paymentWorker.on('failed', (job, error) => {
      console.error(`❌ Payment worker failed job: ${job.id}`, error);
    });
    
    paymentWorker.on('error', (error) => {
      console.error('❌ Payment worker error:', error);
    });
  }
  return paymentWorker;
}

/**
 * Start payment worker
 */
async function startPaymentWorker() {
  const worker = getPaymentWorker();
  // Workers auto-start when created, no need to call run()
  console.log('💳 Payment worker started');
}

/**
 * Stop payment worker
 */
async function stopPaymentWorker() {
  if (paymentWorker) {
    await paymentWorker.close();
    paymentWorker = null;
    console.log('🛑 Payment worker stopped');
  }
}

/**
 * Get worker status
 */
function getWorkerStatus() {
  return {
    running: paymentWorker !== null,
    queue: QUEUE_NAMES.PAYMENT,
  };
}

module.exports = {
  getPaymentWorker,
  startPaymentWorker,
  stopPaymentWorker,
  getWorkerStatus,
};