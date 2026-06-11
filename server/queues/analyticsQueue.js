/**
 * Analytics Queue
 * 
 * Manages analytics jobs using BullMQ
 * Revenue calculations, dashboard aggregations are queued for background processing
 */

const { Queue } = require('bullmq');
const { getRedisClient } = require('../config/bullmq');
const { QUEUE_NAMES, JOB_TYPES, queueOptions } = require('../config/bullmq');

let analyticsQueue = null;

/**
 * Get or create Analytics Queue instance
 */
function getAnalyticsQueue() {
  if (!analyticsQueue) {
    analyticsQueue = new Queue(QUEUE_NAMES.ANALYTICS, {
      ...queueOptions,
      connection: getRedisClient(),
    });
    
    // Handle queue events
    analyticsQueue.on('error', (error) => {
      console.error('❌ Analytics Queue error:', error);
    });
    
    analyticsQueue.on('waiting', (job) => {
      console.log(`📊 Analytics job waiting: ${job.id}`);
    });
    
    analyticsQueue.on('active', (job) => {
      console.log(`📊 Analytics job started: ${job.id}`);
    });
    
    analyticsQueue.on('completed', (job) => {
      console.log(`✅ Analytics job completed: ${job.id}`);
    });
    
    analyticsQueue.on('failed', (job, error) => {
      console.error(`❌ Analytics job failed: ${job.id}`, error);
    });
  }
  return analyticsQueue;
}

/**
 * Add revenue calculation job
 */
async function addRevenueCalculationJob(startDate, endDate, userId = null) {
  const queue = getAnalyticsQueue();
  return await queue.add(JOB_TYPES.ANALYTICS.REVENUE_CALCULATION, {
    startDate,
    endDate,
    userId,
    action: 'revenue-calculation',
  });
}

/**
 * Add owner analytics job
 */
async function addOwnerAnalyticsJob(ownerId) {
  const queue = getAnalyticsQueue();
  return await queue.add(JOB_TYPES.ANALYTICS.OWNER_ANALYTICS, {
    ownerId,
    action: 'owner-analytics',
  });
}

/**
 * Add admin analytics job
 */
async function addAdminAnalyticsJob(timeframe = '30d') {
  const queue = getAnalyticsQueue();
  return await queue.add(JOB_TYPES.ANALYTICS.ADMIN_ANALYTICS, {
    timeframe,
    action: 'admin-analytics',
  });
}

/**
 * Add vehicle popularity job
 */
async function addVehiclePopularityJob(carId, timeframe = '30d') {
  const queue = getAnalyticsQueue();
  return await queue.add(JOB_TYPES.ANALYTICS.VEHICLE_POPULARITY, {
    carId,
    timeframe,
    action: 'vehicle-popularity',
  });
}

/**
 * Add dashboard aggregation job
 */
async function addDashboardAggregationJob(userId = null, dashboardType = 'owner') {
  const queue = getAnalyticsQueue();
  return await queue.add(JOB_TYPES.ANALYTICS.DASHBOARD_AGGREGATION, {
    userId,
    dashboardType,
    action: 'dashboard-aggregation',
  });
}

/**
 * Get queue statistics
 */
async function getQueueStats() {
  const queue = getAnalyticsQueue();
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
  if (analyticsQueue) {
    await analyticsQueue.close();
    analyticsQueue = null;
    console.log('📊 Analytics queue closed');
  }
}

module.exports = {
  getAnalyticsQueue,
  addRevenueCalculationJob,
  addOwnerAnalyticsJob,
  addAdminAnalyticsJob,
  addVehiclePopularityJob,
  addDashboardAggregationJob,
  getQueueStats,
  closeQueue,
};