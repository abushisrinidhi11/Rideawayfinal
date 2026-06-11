/**
 * Email Queue
 * 
 * Manages email sending jobs using BullMQ
 * All email operations are queued for background processing
 */

const { Queue } = require('bullmq');
const { getRedisClient } = require('../config/bullmq');
const { QUEUE_NAMES, JOB_TYPES, queueOptions } = require('../config/bullmq');

let emailQueue = null;

/**
 * Get or create Email Queue instance
 */
function getEmailQueue() {
  if (!emailQueue) {
    try {
      emailQueue = new Queue(QUEUE_NAMES.EMAIL, {
        ...queueOptions,
        connection: getRedisClient(),
      });
      
      // Handle queue events
      emailQueue.on('error', (error) => {
        console.error('❌ Email Queue error:', error);
      });
      
      emailQueue.on('waiting', (job) => {
        console.log(`📧 Email job waiting: ${job.id}`);
      });
      
      emailQueue.on('active', (job) => {
        console.log(`📧 Email job started: ${job.id}`);
      });
      
      emailQueue.on('completed', (job) => {
        console.log(`✅ Email job completed: ${job.id}`);
      });
      
      emailQueue.on('failed', (job, error) => {
        console.error(`❌ Email job failed: ${job.id}`, error);
      });
    } catch (error) {
      console.error('❌ Failed to create email queue:', error);
      return null;
    }
  }
  return emailQueue;
}

/**
 * Add welcome email job
 */
async function addWelcomeEmailJob(to, userName) {
  const queue = getEmailQueue();
  if (!queue) {
    console.warn('⚠️ Email queue not available, skipping welcome email');
    return;
  }
  return await queue.add(JOB_TYPES.EMAIL.WELCOME, {
    to,
    userName,
    subject: 'Welcome to RideAway',
    template: 'welcome',
  });
}

/**
 * Add booking approved email job
 */
async function addBookingApprovedJob(to, userName, bookingId, carName) {
  const queue = getEmailQueue();
  return await queue.add(JOB_TYPES.EMAIL.BOOKING_APPROVED, {
    to,
    userName,
    bookingId,
    carName,
    subject: 'Your booking has been approved',
    template: 'booking-approved',
  });
}

/**
 * Add booking rejected email job
 */
async function addBookingRejectedJob(to, userName, bookingId, carName, reason) {
  const queue = getEmailQueue();
  return await queue.add(JOB_TYPES.EMAIL.BOOKING_REJECTED, {
    to,
    userName,
    bookingId,
    carName,
    reason,
    subject: 'Your booking has been rejected',
    template: 'booking-rejected',
  });
}

/**
 * Add booking completed email job
 */
async function addBookingCompletedJob(to, userName, bookingId, carName) {
  const queue = getEmailQueue();
  return await queue.add(JOB_TYPES.EMAIL.BOOKING_COMPLETED, {
    to,
    userName,
    bookingId,
    carName,
    subject: 'Your booking has been completed',
    template: 'booking-completed',
  });
}

/**
 * Add password reset email job
 */
async function addPasswordResetJob(to, resetLink, userName) {
  const queue = getEmailQueue();
  if (!queue) {
    console.warn('⚠️ Email queue not available, skipping password reset email');
    return;
  }
  return await queue.add(JOB_TYPES.EMAIL.PASSWORD_RESET, {
    to,
    resetLink,
    userName,
    subject: 'Password Reset Request',
    template: 'password-reset',
  });
}

/**
 * Add payment success email job
 */
async function addPaymentSuccessJob(to, userName, bookingId, amount, carName) {
  const queue = getEmailQueue();
  return await queue.add(JOB_TYPES.EMAIL.PAYMENT_SUCCESS, {
    to,
    userName,
    bookingId,
    amount,
    carName,
    subject: 'Payment Successful',
    template: 'payment-success',
  });
}

/**
 * Get queue statistics
 */
async function getQueueStats() {
  const queue = getEmailQueue();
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
  if (emailQueue) {
    await emailQueue.close();
    emailQueue = null;
    console.log('📧 Email queue closed');
  }
}

module.exports = {
  getEmailQueue,
  addWelcomeEmailJob,
  addBookingApprovedJob,
  addBookingRejectedJob,
  addBookingCompletedJob,
  addPasswordResetJob,
  addPaymentSuccessJob,
  getQueueStats,
  closeQueue,
};