/**
 * Analytics Processor
 * 
 * Handles analytics calculation logic
 * Processes revenue calculations, owner analytics, admin analytics, dashboard aggregations
 */

const Booking = require('../models/Booking');
const Car = require('../models/Car');
const User = require('../models/User');
const { getOrSet, deletePattern } = require('../services/cacheService');

/**
 * Process analytics job
 */
async function processAnalyticsJob(job) {
  try {
    const { startDate, endDate, userId, ownerId, timeframe, carId, dashboardType, action } = job.data;
    
    console.log(`📊 Processing analytics ${action}`);
    
    let result;
    
    switch (action) {
      case 'revenue-calculation':
        result = await processRevenueCalculation(startDate, endDate, userId);
        break;
      case 'owner-analytics':
        result = await processOwnerAnalytics(ownerId);
        break;
      case 'admin-analytics':
        result = await processAdminAnalytics(timeframe);
        break;
      case 'vehicle-popularity':
        result = await processVehiclePopularity(carId, timeframe);
        break;
      case 'dashboard-aggregation':
        result = await processDashboardAggregation(userId, dashboardType);
        break;
      default:
        throw new Error(`Unknown analytics action: ${action}`);
    }
    
    console.log(`✅ Analytics ${action} processed successfully`);
    
    return result;
  } catch (error) {
    console.error('❌ Analytics processing failed:', error);
    throw error;
  }
}

/**
 * Process revenue calculation
 */
async function processRevenueCalculation(startDate, endDate, userId = null) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const matchStage = { paymentStatus: 'paid' };
  if (userId) {
    matchStage.owner = userId;
  }
  
  const revenueAgg = await Booking.aggregate([
    {
      $match: {
        paymentStatus: 'paid',
        createdAt: { $gte: start, $lte: end },
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        },
        totalRevenue: { $sum: '$totalAmount' },
        bookingCount: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);
  
  // Cache the results
  const cacheKey = `analytics:revenue:${userId || 'all'}:${startDate}:${endDate}`;
  await set(cacheKey, revenueAgg, 3600); // 1 hour cache
  
  return {
    success: true,
    revenue: revenueAgg,
    startDate,
    endDate,
    action: 'revenue-calculation',
  };
}

/**
 * Process owner analytics
 */
async function processOwnerAnalytics(ownerId) {
  const cacheKey = `owner-analytics:${ownerId}`;
  
  const analytics = await getOrSet(cacheKey, async () => {
    const [revenue, bookingsByMonth, topVehicles] = await Promise.all([
      Booking.aggregate([
        { $match: { owner: ownerId, paymentStatus: 'paid' } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      
      Booking.aggregate([
        { $match: { owner: ownerId } },
        {
          $group: {
            _id: '$car',
            bookingCount: { $sum: 1 },
            revenue: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0] } }
          }
        },
        { $sort: { bookingCount: -1 } },
        { $limit: 5 }
      ]).then(results => Car.populate(results, '_id', 'name brand model')),
      
      Booking.aggregate([
        { $match: { owner: ownerId } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ])
    ]);
    
    return { revenue, bookingsByMonth, topVehicles };
  }, 900); // 15 minute cache
  
  // Invalidate cache after calculation
  await deletePattern(`owner-dashboard:${ownerId}`);
  
  return {
    success: true,
    ownerId,
    analytics,
    action: 'owner-analytics',
  };
}

/**
 * Process admin analytics
 */
async function processAdminAnalytics(timeframe = '30d') {
  const cacheKey = `admin-analytics:${timeframe}`;
  
  const analytics = await getOrSet(cacheKey, async () => {
    const endDate = new Date();
    const startDate = new Date();
    
    // Calculate start date based on timeframe
    if (timeframe === '7d') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (timeframe === '30d') {
      startDate.setDate(startDate.getDate() - 30);
    } else if (timeframe === '90d') {
      startDate.setDate(startDate.getDate() - 90);
    }
    
    const [usersGrowth, revenueGrowth, bookingGrowth, platformStats] = await Promise.all([
      User.aggregate([
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ]),
      
      Booking.aggregate([
        { $match: { paymentStatus: 'paid', createdAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ]),
      
      Booking.aggregate([
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ]),
      
      Promise.all([
        User.countDocuments(),
        Car.countDocuments(),
        Booking.countDocuments({ paymentStatus: 'paid' }),
        Booking.countDocuments({ status: 'active' }),
      ])
    ]);
    
    return { usersGrowth, revenueGrowth, bookingGrowth, platformStats };
  }, 900); // 15 minute cache
  
  return {
    success: true,
    timeframe,
    analytics,
    action: 'admin-analytics',
  };
}

/**
 * Process vehicle popularity
 */
async function processVehiclePopularity(carId, timeframe = '30d') {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30); // Default to 30 days
  
  const popularity = await Booking.aggregate([
    {
      $match: {
        car: carId,
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$car',
        bookingCount: { $sum: 1 },
        revenue: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0] } }
      }
    }
  ]);
  
  // Cache the results
  const cacheKey = `analytics:vehicle-popularity:${carId}:${timeframe}`;
  await set(cacheKey, popularity, 3600);
  
  return {
    success: true,
    carId,
    popularity,
    timeframe,
    action: 'vehicle-popularity',
  };
}

/**
 * Process dashboard aggregation
 */
async function processDashboardAggregation(userId = null, dashboardType = 'owner') {
  if (dashboardType === 'owner' && userId) {
    return await processOwnerAnalytics(userId);
  } else if (dashboardType === 'admin') {
    return await processAdminAnalytics('30d');
  } else {
    return await processRevenueCalculation(
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      new Date().toISOString(),
      userId
    );
  }
}

/**
 * Set cache value
 */
async function set(key, value, ttl) {
  const { getOrSet } = require('../services/cacheService');
  // Simple set - cache service will handle TTL
  await getOrSet(key, async () => value, ttl);
}

module.exports = {
  processAnalyticsJob,
};