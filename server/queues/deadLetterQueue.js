/**
 * Dead Letter Queue
 * 
 * Manages failed jobs that have exceeded max retry attempts
 * Stores failed job information for inspection and reprocessing
 */

const { Queue } = require('bullmq');
const { getRedisClient } = require('../config/bullmq');
const { QUEUE_NAMES, deadLetterQueueOptions } = require('../config/bullmq');

let deadLetterQueue = null;

/**
 * Get or create Dead Letter Queue instance
 */
function getDeadLetterQueue() {
  if (!deadLetterQueue) {
    deadLetterQueue = new Queue(QUEUE_NAMES.DEAD_LETTER, {
      ...deadLetterQueueOptions,
      connection: getRedisClient(),
    });
    
    // Handle queue events
    deadLetterQueue.on('error', (error) => {
      console.error('❌ Dead Letter Queue error:', error);
    });
    
    deadLetterQueue.on('waiting', (job) => {
      console.log(`💀 DLQ job waiting: ${job.id}`);
    });
    
    deadLetterQueue.on('active', (job) => {
      console.log(`💀 DLQ job started: ${job.id}`);
    });
    
    deadLetterQueue.on('completed', (job) => {
      console.log(`✅ DLQ job completed: ${job.id}`);
    });
    
    deadLetterQueue.on('failed', (job, error) => {
      console.error(`❌ DLQ job failed: ${job.id}`, error);
    });
  }
  return deadLetterQueue;
}

/**
 * Add failed job to DLQ
 */
async function addToDLQ(queueName, jobId, error, payload) {
  const queue = getDeadLetterQueue();
  
  return await queue.add(
    `failed:${queueName}:${jobId}`,
    {
      queueName,
      jobId,
      error: error.message || String(error),
      errorStack: error.stack,
      payload,
      timestamp: new Date(),
    }
  );
}

/**
 * Get failed jobs from DLQ
 */
async function getFailedJobs(limit = 100, offset = 0) {
  const queue = getDeadLetterQueue();
  const jobs = await queue.getFailed(limit, offset);
  
  return jobs.map(job => ({
    id: job.id,
    name: job.name,
    data: job.data,
    failedReason: job.failedReason,
    attemptsMade: job.attemptsMade,
    timestamp: job.timestamp,
  }));
}

/**
 * Retry failed job from DLQ
 */
async function retryJob(jobId) {
  const queue = getDeadLetterQueue();
  const job = await queue.getJob(jobId);
  
  if (!job) {
    throw new Error(`Job not found in DLQ: ${jobId}`);
  }
  
  // Remove from DLQ
  await job.remove();
  
  // Return job data for reprocessing
  return job.data;
}

/**
 * Delete failed job from DLQ
 */
async function deleteFailedJob(jobId) {
  const queue = getDeadLetterQueue();
  const job = await queue.getJob(jobId);
  
  if (!job) {
    throw new Error(`Job not found in DLQ: ${jobId}`);
  }
  
  await job.remove();
  
  return { success: true, jobId };
}

/**
 * Get queue statistics
 */
async function getQueueStats() {
  const queue = getDeadLetterQueue();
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
  if (deadLetterQueue) {
    await deadLetterQueue.close();
    deadLetterQueue = null;
    console.log('💀 Dead Letter queue closed');
  }
}

module.exports = {
  getDeadLetterQueue,
  addToDLQ,
  getFailedJobs,
  retryJob,
  deleteFailedJob,
  getQueueStats,
  closeQueue,
};