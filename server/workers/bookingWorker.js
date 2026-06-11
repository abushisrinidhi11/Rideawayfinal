/**
 * Booking Worker
 * 
 * Processes booking jobs from the booking queue
 * Handles heavy booking workflows asynchronously
 */

const { Worker } = require('bullmq');
const { getRedisConfig } = require('../config/bullmq');
const { QUEUE_NAMES, workerOptions } = require('../config/bullmq');
const { processBookingJob } = require('../processors/bookingProcessor');

let bookingWorker = null;

/**
 * Get or create Booking Worker instance
 */
function getBookingWorker() {
  if (!bookingWorker) {
    bookingWorker = new Worker(
      QUEUE_NAMES.BOOKING,
      async (job) => {
        console.log(`🚗 Processing booking job: ${job.id} - ${job.name}`);
        return await processBookingJob(job);
      },
      {
        ...workerOptions,
        connection: getRedisConfig(),
      }
    );
    
    // Handle worker events
    bookingWorker.on('completed', (job) => {
      console.log(`✅ Booking worker completed job: ${job.id}`);
    });
    
    bookingWorker.on('failed', (job, error) => {
      console.error(`❌ Booking worker failed job: ${job.id}`, error);
    });
    
    bookingWorker.on('error', (error) => {
      console.error('❌ Booking worker error:', error);
    });
  }
  return bookingWorker;
}

/**
 * Start booking worker
 */
async function startBookingWorker() {
  const worker = getBookingWorker();
  // Workers auto-start when created, no need to call run()
  console.log('🚗 Booking worker started');
}

/**
 * Stop booking worker
 */
async function stopBookingWorker() {
  if (bookingWorker) {
    await bookingWorker.close();
    bookingWorker = null;
    console.log('🛑 Booking worker stopped');
  }
}

/**
 * Get worker status
 */
function getWorkerStatus() {
  return {
    running: bookingWorker !== null,
    queue: QUEUE_NAMES.BOOKING,
  };
}

module.exports = {
  getBookingWorker,
  startBookingWorker,
  stopBookingWorker,
  getWorkerStatus,
};