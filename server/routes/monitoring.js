/**
 * Monitoring Routes
 * Endpoints for monitoring performance and queue status
 */

const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const performanceMonitor = require('../services/performanceMonitor');
const queueProcessor = require('../services/queueProcessor');
const {
  userCache,
  vehicleCache,
  bookingCache,
  vehicleSearchTrie,
  bookingQueue,
  notificationQueue,
  taskQueue
} = require('../utils/dataStructures');

/**
 * GET /api/monitoring/performance
 * Get performance metrics (admin only)
 */
router.get('/performance', protect, adminOnly, asyncHandler(async (req, res) => {
  const metrics = performanceMonitor.getMetrics();

  res.json({
    success: true,
    data: metrics,
    timestamp: new Date().toISOString()
  });
}));

/**
 * GET /api/monitoring/summary
 * Get performance summary (admin only)
 */
router.get('/summary', protect, adminOnly, asyncHandler(async (req, res) => {
  const summary = performanceMonitor.getSummary();

  res.json({
    success: true,
    data: summary,
    timestamp: new Date().toISOString()
  });
}));

/**
 * GET /api/monitoring/cache
 * Get cache statistics (admin only)
 */
router.get('/cache', protect, adminOnly, asyncHandler(async (req, res) => {
  const cacheStats = {
    userCache: userCache.getStats(),
    vehicleCache: vehicleCache.getStats(),
    bookingCache: bookingCache.getStats(),
    hitRate: performanceMonitor.getCacheHitRate(),
    totalHits: performanceMonitor.metrics.cacheHits,
    totalMisses: performanceMonitor.metrics.cacheMisses
  };

  res.json({
    success: true,
    data: cacheStats,
    timestamp: new Date().toISOString()
  });
}));

/**
 * GET /api/monitoring/search
 * Get search Trie statistics (admin only)
 */
router.get('/search', protect, adminOnly, asyncHandler(async (req, res) => {
  const searchStats = {
    trieStats: vehicleSearchTrie.getStats(),
    totalQueries: performanceMonitor.metrics.searchQueries,
    averageQueryTime: `${performanceMonitor.metrics.averageSearchTime.toFixed(2)}ms`
  };

  res.json({
    success: true,
    data: searchStats,
    timestamp: new Date().toISOString()
  });
}));

/**
 * GET /api/monitoring/queues
 * Get queue statistics (admin only)
 */
router.get('/queues', protect, adminOnly, asyncHandler(async (req, res) => {
  const queueStats = {
    bookingQueue: {
      size: bookingQueue.size(),
      urgentCount: bookingQueue.getAllUrgent().length,
      allItems: bookingQueue.getAll().length
    },
    notificationQueue: {
      size: notificationQueue.size(),
      criticalCount: notificationQueue.heap.filter(n => n.priority === 0).length
    },
    taskQueue: {
      size: taskQueue.size(),
      allItems: taskQueue.getAll().length
    },
    totalQueued: bookingQueue.size() + notificationQueue.size() + taskQueue.size(),
    averageQueueTime: `${performanceMonitor.metrics.averageQueueTime.toFixed(2)}ms`,
    totalOperations: performanceMonitor.metrics.queueOperations
  };

  res.json({
    success: true,
    data: queueStats,
    timestamp: new Date().toISOString()
  });
}));

/**
 * GET /api/monitoring/processor
 * Get queue processor status (admin only)
 */
router.get('/processor', protect, adminOnly, asyncHandler(async (req, res) => {
  const processorStats = queueProcessor.getStats();

  res.json({
    success: true,
    data: processorStats,
    timestamp: new Date().toISOString()
  });
}));

/**
 * POST /api/monitoring/processor/start
 * Start queue processor (admin only)
 */
router.post('/processor/start', protect, adminOnly, asyncHandler(async (req, res) => {
  queueProcessor.start();

  res.json({
    success: true,
    message: 'Queue processor started',
    data: queueProcessor.getStats()
  });
}));

/**
 * POST /api/monitoring/processor/stop
 * Stop queue processor (admin only)
 */
router.post('/processor/stop', protect, adminOnly, asyncHandler(async (req, res) => {
  queueProcessor.stop();

  res.json({
    success: true,
    message: 'Queue processor stopped',
    data: queueProcessor.getStats()
  });
}));

/**
 * POST /api/monitoring/cache/clear
 * Clear all caches (admin only)
 */
router.post('/cache/clear', protect, adminOnly, asyncHandler(async (req, res) => {
  userCache.clear();
  vehicleCache.clear();
  bookingCache.clear();

  res.json({
    success: true,
    message: 'All caches cleared'
  });
}));

/**
 * POST /api/monitoring/cache/clean-expired
 * Clean expired cache entries (admin only)
 */
router.post('/cache/clean-expired', protect, adminOnly, asyncHandler(async (req, res) => {
  const userRemoved = userCache.cleanExpired();
  const vehicleRemoved = vehicleCache.cleanExpired();
  const bookingRemoved = bookingCache.cleanExpired();

  res.json({
    success: true,
    message: 'Expired entries cleaned',
    data: {
      userCacheRemoved: userRemoved,
      vehicleCacheRemoved: vehicleRemoved,
      bookingCacheRemoved: bookingRemoved,
      totalRemoved: userRemoved + vehicleRemoved + bookingRemoved
    }
  });
}));

/**
 * GET /api/monitoring/report
 * Get comprehensive performance report (admin only)
 */
router.get('/report', protect, adminOnly, asyncHandler(async (req, res) => {
  const report = {
    timestamp: new Date().toISOString(),
    performance: performanceMonitor.getMetrics(),
    summary: performanceMonitor.getSummary(),
    processor: queueProcessor.getStats(),
    caches: {
      userCache: userCache.getStats(),
      vehicleCache: vehicleCache.getStats(),
      bookingCache: bookingCache.getStats()
    },
    search: vehicleSearchTrie.getStats(),
    queues: {
      booking: bookingQueue.size(),
      notification: notificationQueue.size(),
      task: taskQueue.size()
    }
  };

  res.json({
    success: true,
    data: report
  });
}));

module.exports = router;
