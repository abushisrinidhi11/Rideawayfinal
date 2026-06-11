const User = require('../models/User');
const Car = require('../models/Car');
const Booking = require('../models/Booking');
const SystemCleanupLog = require('../models/SystemCleanupLog');
const cleanupScheduler = require('../jobs/cleanupScheduler');
const { testConnection, getRedis } = require('../config/upstashRedis');
const { getOrSet, deletePattern, getCacheStats } = require('../services/cacheService');

// BullMQ Queue imports
const {
  getQueueStats: getEmailQueueStats,
  closeQueue: closeEmailQueue,
} = require('../queues/emailQueue');
const {
  getQueueStats: getNotificationQueueStats,
  closeQueue: closeNotificationQueue,
} = require('../queues/notificationQueue');
const {
  getQueueStats: getBookingQueueStats,
  closeQueue: closeBookingQueue,
} = require('../queues/bookingQueue');
const {
  getQueueStats: getPaymentQueueStats,
  closeQueue: closePaymentQueue,
} = require('../queues/paymentQueue');
const {
  getQueueStats: getAnalyticsQueueStats,
  closeQueue: closeAnalyticsQueue,
} = require('../queues/analyticsQueue');
const {
  getQueueStats: getCleanupQueueStats,
  closeQueue: closeCleanupQueue,
} = require('../queues/cleanupQueue');
const {
  getQueueStats: getDLQStats,
  getFailedJobs,
  deleteFailedJob,
  closeQueue: closeDLQ,
} = require('../queues/deadLetterQueue');

exports.getDashboardStats = async (req, res) => {
  try {
    const cacheKey = 'admin-dashboard';

    const stats = await getOrSet(cacheKey, async () => {
      const totalUsers = await User.countDocuments();
      const totalCars = await Car.countDocuments();
      const totalBookings = await Booking.countDocuments();
      const pendingBookings = await Booking.countDocuments({ status: 'pending' });
      const confirmedBookings = await Booking.countDocuments({ status: 'confirmed' });
      const completedBookings = await Booking.countDocuments({ status: 'completed' });
      const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });

      const revenueAgg = await Booking.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } }
      ]);
      const totalRevenue = revenueAgg[0]?.total || 0;

      const monthlyBookings = await Booking.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            count: { $sum: 1 },
            revenue: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalPrice', 0] } }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      return { totalUsers, totalCars, totalBookings, pendingBookings, confirmedBookings, completedBookings, cancelledBookings, totalRevenue, monthlyBookings };
    }, 300); // 5 minutes TTL

    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getImageKitAuth = async (req, res) => {
  try {
    const ImageKit = require('imagekit');
    const imagekit = new ImageKit({
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
    });
    const authenticationParameters = imagekit.getAuthenticationParameters();
    res.json(authenticationParameters);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Garbage Collection Dashboard Methods

exports.getCleanupDashboard = async (req, res) => {
  try {
    // Get recent cleanup logs
    const recentLogs = await SystemCleanupLog.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    // Calculate aggregate statistics
    const stats = await SystemCleanupLog.aggregate([
      {
        $group: {
          _id: null,
          totalRuns: { $sum: 1 },
          totalRecordsDeleted: { $sum: '$recordsDeleted' },
          totalRecordsArchived: { $sum: '$recordsArchived' },
          totalCacheRemoved: { $sum: '$cacheEntriesRemoved' },
          lastCleanupTime: { $max: '$endTime' },
          failedRuns: {
            $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
          }
        }
      }
    ]);

    const lastCleanupLog = await SystemCleanupLog.findOne()
      .sort({ createdAt: -1 })
      .lean();

    // Get scheduler status
    const schedulerStatus = cleanupScheduler.getStatus();

    // Service-specific statistics
    const serviceStats = await SystemCleanupLog.aggregate([
      {
        $group: {
          _id: '$serviceName',
          totalRuns: { $sum: 1 },
          totalDeleted: { $sum: '$recordsDeleted' },
          lastRun: { $max: '$endTime' },
          lastStatus: { $last: '$status' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      schedulerStatus,
      aggregateStats: stats[0] || {
        totalRuns: 0,
        totalRecordsDeleted: 0,
        totalRecordsArchived: 0,
        totalCacheRemoved: 0,
        lastCleanupTime: null,
        failedRuns: 0
      },
      serviceStats,
      recentLogs,
      lastCleanupLog
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.runCleanupNow = async (req, res) => {
  try {
    const { service } = req.query;

    if (service) {
      // Run specific service
      const result = await cleanupScheduler.runService(service);
      res.json({ success: true, service, result });
    } else {
      // Run all services
      const results = await cleanupScheduler.runAll();
      res.json({ success: true, results });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCleanupLogs = async (req, res) => {
  try {
    const { serviceName, status, limit = 100, skip = 0 } = req.query;

    const filter = {};
    if (serviceName) filter.serviceName = serviceName;
    if (status) filter.status = status;

    const logs = await SystemCleanupLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean();

    const total = await SystemCleanupLog.countDocuments(filter);

    res.json({ logs, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCleanupSchedulerStatus = async (req, res) => {
  try {
    const status = cleanupScheduler.getStatus();
    res.json(status);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDatabasePerformance = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const db = mongoose.connection.db;

    // Get all collection names
    const collections = await db.listCollections().toArray();

    const performanceData = [];

    for (const collection of collections) {
      const collectionName = collection.name;
      const coll = db.collection(collectionName);

      // Get collection stats
      const stats = await coll.stats();

      // Get indexes
      const indexes = await coll.indexes();

      // Get index usage statistics (if available)
      let indexStats = [];
      try {
        indexStats = await coll.aggregate([{ $indexStats: {} }]).toArray();
      } catch (err) {
        // indexStats might not be available in all MongoDB versions
      }

      performanceData.push({
        collection: collectionName,
        dataSize: stats.size,
        indexSize: stats.totalIndexSize,
        documentCount: stats.count,
        avgObjSize: stats.avgObjSize,
        storageSize: stats.storageSize,
        indexes: indexes.map(idx => ({
          name: idx.name,
          keys: idx.key,
          unique: !!idx.unique,
          sparse: !!idx.sparse,
          ttl: idx.expireAfterSeconds ? `${idx.expireAfterSeconds}s` : null
        })),
        indexStats: indexStats.map(stat => ({
          name: stat.name,
          accesses: stat.accesses?.ops || 0,
          usage: stat.usage ? {
            since: stat.usage.since,
            count: stat.usage.count
          } : null
        }))
      });
    }

    // Get database stats
    const dbStats = await db.stats();

    res.json({
      database: {
        name: db.databaseName,
        collections: dbStats.collections,
        dataSize: dbStats.dataSize,
        indexSize: dbStats.indexSize,
        totalSize: dbStats.storageSize,
        avgObjSize: dbStats.avgObjSize
      },
      collections: performanceData,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Database performance error:', err);
    res.status(500).json({ message: err.message });
  }
};

/**
 * Redis Health Check Endpoint
 * GET /api/admin/redis-health
 */
exports.getRedisHealth = async (req, res) => {
  try {
    const result = await testConnection();
    res.json(result);
  } catch (err) {
    res.status(500).json({ 
      connected: false, 
      status: 'unhealthy', 
      error: err.message 
    });
  }
};

/**
 * Cache Performance Monitoring Endpoint
 * GET /api/admin/cache-performance
 */
exports.getCachePerformance = async (req, res) => {
  try {
    const stats = await getCacheStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
};

/**
 * Rate Limiting Statistics Dashboard
 * GET /api/admin/rate-limit-stats
 */
exports.getRateLimitStats = async (req, res) => {
  try {
    const redis = getRedis();
    
    // Get all rate limit statistics keys
    const statsKeys = await redis.keys('stats:*');
    
    const endpointStats = {};
    let totalBlocked = 0;
    let totalAllowed = 0;
    const blockedRequests = [];
    const activeBackoffs = [];
    const violatingIPs = [];
    
    // Process statistics keys
    for (const key of statsKeys) {
      const endpoint = key.replace('stats:', '');
      const blockedCount = await redis.get(`${key}:blocked`);
      const allowedCount = await redis.get(`${key}:allowed`);
      
      if (blockedCount || allowedCount) {
        const blocked = parseInt(blockedCount || '0');
        const allowed = parseInt(allowedCount || '0');
        
        endpointStats[endpoint] = {
          blocked,
          allowed,
          total: blocked + allowed,
          blockRate: allowed > 0 ? ((blocked / (blocked + allowed)) * 100).toFixed(2) : '0'
        };
        
        totalBlocked += blocked;
        totalAllowed += allowed;
        
        if (blocked > 0) {
          blockedRequests.push({
            endpoint,
            count: blocked,
            timestamp: new Date().toISOString()
          });
        }
      }
    }
    
    // Get active backoff locks
    const backoffKeys = await redis.keys('backoff:*');
    for (const key of backoffKeys) {
      const ttl = await redis.ttl(key);
      if (ttl > 0) {
        const identifier = key.replace('backoff:', '');
        activeBackoffs.push({
          identifier,
          remainingTime: ttl,
          expiresAt: new Date(Date.now() + ttl * 1000).toISOString()
        });
      }
    }
    
    // Get violation counters
    const violationKeys = await redis.keys('violation:*');
    for (const key of violationKeys) {
      const count = await redis.get(key);
      if (count && parseInt(count) > 0) {
        const identifier = key.replace('violation:', '');
        violatingIPs.push({
          identifier,
          violationCount: parseInt(count)
        });
      }
    }
    
    // Sort by most violated
    violatingIPs.sort((a, b) => b.violationCount - a.violationCount);
    
    // Sort blocked requests by count
    blockedRequests.sort((a, b) => b.count - a.count);
    
    // Get total Redis keys related to rate limiting
    const rateLimitKeys = await redis.keys('ratelimit:*');
    const totalRateLimitKeys = rateLimitKeys.length;
    
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      summary: {
        totalBlocked,
        totalAllowed,
        totalRequests: totalBlocked + totalAllowed,
        overallBlockRate: totalAllowed > 0 ? ((totalBlocked / (totalBlocked + totalAllowed)) * 100).toFixed(2) : '0',
        activeBackoffs: activeBackoffs.length,
        topViolatingIPs: violatingIPs.length,
        totalRateLimitKeys
      },
      endpointStats,
      blockedRequests: blockedRequests.slice(0, 20), // Top 20
      activeBackoffs: activeBackoffs.slice(0, 50), // Top 50
      violatingIPs: violatingIPs.slice(0, 20) // Top 20
    });
  } catch (err) {
    console.error('Rate limit stats error:', err);
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
};

/**
 * BullMQ Queue Statistics API
 * GET /api/admin/queue-stats
 * Returns statistics for all BullMQ queues
 */
exports.getQueueStats = async (req, res) => {
  try {
    const emailStats = await getEmailQueueStats();
    const notificationStats = await getNotificationQueueStats();
    const bookingStats = await getBookingQueueStats();
    const paymentStats = await getPaymentQueueStats();
    const analyticsStats = await getAnalyticsQueueStats();
    const cleanupStats = await getCleanupQueueStats();
    const dlqStats = await getDLQStats();

    const totalStats = {
      waiting: emailStats.waiting + notificationStats.waiting + bookingStats.waiting + 
                paymentStats.waiting + analyticsStats.waiting + cleanupStats.waiting + dlqStats.waiting,
      active: emailStats.active + notificationStats.active + bookingStats.active + 
              paymentStats.active + analyticsStats.active + cleanupStats.active + dlqStats.active,
      completed: emailStats.completed + notificationStats.completed + bookingStats.completed + 
                 paymentStats.completed + analyticsStats.completed + cleanupStats.completed + dlqStats.completed,
      failed: emailStats.failed + notificationStats.failed + bookingStats.failed + 
              paymentStats.failed + analyticsStats.failed + cleanupStats.failed + dlqStats.failed,
      delayed: emailStats.delayed + notificationStats.delayed + bookingStats.delayed + 
               paymentStats.delayed + analyticsStats.delayed + cleanupStats.delayed + dlqStats.delayed,
    };

    const queueHealth = totalStats.failed / (totalStats.completed + totalStats.failed + 1) * 100;

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      queues: {
        email: emailStats,
        notification: notificationStats,
        booking: bookingStats,
        payment: paymentStats,
        analytics: analyticsStats,
        cleanup: cleanupStats,
        deadLetter: dlqStats,
      },
      summary: totalStats,
      queueHealth: {
        score: queueHealth.toFixed(2),
        status: queueHealth < 5 ? 'healthy' : queueHealth < 10 ? 'warning' : 'critical'
      }
    });
  } catch (err) {
    console.error('Queue stats error:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

/**
 * Get Failed Jobs from Dead Letter Queue
 * GET /api/admin/failed-jobs
 */
exports.getFailedJobs = async (req, res) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    const failedJobs = await getFailedJobs(parseInt(limit), parseInt(offset));
    
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      jobs: failedJobs,
      count: failedJobs.length
    });
  } catch (err) {
    console.error('Failed jobs error:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

/**
 * Delete Failed Job from Dead Letter Queue
 * DELETE /api/admin/failed-jobs/:jobId
 */
exports.deleteFailedJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const result = await deleteFailedJob(jobId);
    
    res.json({
      success: true,
      message: 'Failed job deleted successfully',
      jobId
    });
  } catch (err) {
    console.error('Delete failed job error:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
