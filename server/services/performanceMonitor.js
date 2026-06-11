/**
 * Performance Monitoring Service
 * Tracks and reports on data structure performance improvements
 */

const logger = require('../utils/logger');
const {
  userCache,
  vehicleCache,
  bookingCache,
  vehicleSearchTrie,
  bookingQueue,
  notificationQueue,
  taskQueue
} = require('../utils/dataStructures');

class PerformanceMonitor {
  constructor() {
    this.metrics = {
      cacheHits: 0,
      cacheMisses: 0,
      searchQueries: 0,
      averageSearchTime: 0,
      queueOperations: 0,
      averageQueueTime: 0
    };
    this.startTime = Date.now();
  }

  /**
   * Record cache hit
   */
  recordCacheHit() {
    this.metrics.cacheHits++;
  }

  /**
   * Record cache miss
   */
  recordCacheMiss() {
    this.metrics.cacheMisses++;
  }

  /**
   * Record search query
   * @param {number} duration - Query duration in milliseconds
   */
  recordSearchQuery(duration) {
    this.metrics.searchQueries++;
    this.metrics.averageSearchTime = 
      (this.metrics.averageSearchTime * (this.metrics.searchQueries - 1) + duration) / 
      this.metrics.searchQueries;
  }

  /**
   * Record queue operation
   * @param {number} duration - Operation duration in milliseconds
   */
  recordQueueOperation(duration) {
    this.metrics.queueOperations++;
    this.metrics.averageQueueTime = 
      (this.metrics.averageQueueTime * (this.metrics.queueOperations - 1) + duration) / 
      this.metrics.queueOperations;
  }

  /**
   * Get cache hit rate
   * @returns {number} Hit rate percentage
   */
  getCacheHitRate() {
    const total = this.metrics.cacheHits + this.metrics.cacheMisses;
    if (total === 0) return 0;
    return ((this.metrics.cacheHits / total) * 100).toFixed(2);
  }

  /**
   * Get all performance metrics
   * @returns {object} Performance metrics
   */
  getMetrics() {
    const uptime = Date.now() - this.startTime;
    const userCacheStats = userCache.getStats();
    const vehicleCacheStats = vehicleCache.getStats();
    const bookingCacheStats = bookingCache.getStats();
    const trieStats = vehicleSearchTrie.getStats();

    return {
      uptime: `${(uptime / 1000 / 60).toFixed(2)} minutes`,
      cache: {
        hitRate: `${this.getCacheHitRate()}%`,
        totalHits: this.metrics.cacheHits,
        totalMisses: this.metrics.cacheMisses,
        userCache: userCacheStats,
        vehicleCache: vehicleCacheStats,
        bookingCache: bookingCacheStats
      },
      search: {
        totalQueries: this.metrics.searchQueries,
        averageQueryTime: `${this.metrics.averageSearchTime.toFixed(2)}ms`,
        trieStats: trieStats
      },
      queues: {
        totalOperations: this.metrics.queueOperations,
        averageOperationTime: `${this.metrics.averageQueueTime.toFixed(2)}ms`,
        bookingQueueSize: bookingQueue.size(),
        notificationQueueSize: notificationQueue.size(),
        taskQueueSize: taskQueue.size()
      }
    };
  }

  /**
   * Get performance summary
   * @returns {object} Summary
   */
  getSummary() {
    const metrics = this.getMetrics();
    const hitRate = parseFloat(metrics.cache.hitRate);

    return {
      cachePerformance: {
        hitRate: metrics.cache.hitRate,
        status: hitRate > 80 ? '✅ Excellent' : hitRate > 60 ? '⚠️ Good' : '❌ Poor',
        totalRequests: metrics.cache.totalHits + metrics.cache.totalMisses
      },
      searchPerformance: {
        averageTime: metrics.search.averageQueryTime,
        totalQueries: metrics.search.totalQueries,
        status: parseFloat(metrics.search.averageQueryTime) < 10 ? '✅ Fast' : '⚠️ Slow'
      },
      queuePerformance: {
        averageTime: metrics.queues.averageOperationTime,
        totalOperations: metrics.queues.totalOperations,
        queuedItems: metrics.queues.bookingQueueSize + 
                     metrics.queues.notificationQueueSize + 
                     metrics.queues.taskQueueSize
      },
      uptime: metrics.uptime
    };
  }

  /**
   * Log performance report
   */
  logReport() {
    const summary = this.getSummary();
    
    logger.info('╔════════════════════════════════════════════════════════════╗');
    logger.info('║           PERFORMANCE MONITORING REPORT                     ║');
    logger.info('╠════════════════════════════════════════════════════════════╣');
    logger.info(`║ Uptime: ${summary.uptime.padEnd(48)}║`);
    logger.info('╠════════════════════════════════════════════════════════════╣');
    logger.info('║ CACHE PERFORMANCE                                          ║');
    logger.info(`║   Hit Rate: ${summary.cachePerformance.hitRate.padEnd(43)}║`);
    logger.info(`║   Status: ${summary.cachePerformance.status.padEnd(45)}║`);
    logger.info(`║   Total Requests: ${summary.cachePerformance.totalRequests.toString().padEnd(37)}║`);
    logger.info('╠════════════════════════════════════════════════════════════╣');
    logger.info('║ SEARCH PERFORMANCE                                         ║');
    logger.info(`║   Average Time: ${summary.searchPerformance.averageTime.padEnd(40)}║`);
    logger.info(`║   Total Queries: ${summary.searchPerformance.totalQueries.toString().padEnd(39)}║`);
    logger.info(`║   Status: ${summary.searchPerformance.status.padEnd(45)}║`);
    logger.info('╠════════════════════════════════════════════════════════════╣');
    logger.info('║ QUEUE PERFORMANCE                                          ║');
    logger.info(`║   Average Time: ${summary.queuePerformance.averageTime.padEnd(40)}║`);
    logger.info(`║   Total Operations: ${summary.queuePerformance.totalOperations.toString().padEnd(35)}║`);
    logger.info(`║   Queued Items: ${summary.queuePerformance.queuedItems.toString().padEnd(41)}║`);
    logger.info('╚════════════════════════════════════════════════════════════╝');
  }

  /**
   * Get detailed metrics
   * @returns {object} Detailed metrics
   */
  getDetailedMetrics() {
    return {
      timestamp: new Date().toISOString(),
      metrics: this.getMetrics(),
      summary: this.getSummary()
    };
  }

  /**
   * Reset metrics
   */
  reset() {
    this.metrics = {
      cacheHits: 0,
      cacheMisses: 0,
      searchQueries: 0,
      averageSearchTime: 0,
      queueOperations: 0,
      averageQueueTime: 0
    };
    this.startTime = Date.now();
  }

  /**
   * Start periodic monitoring
   * @param {number} interval - Interval in milliseconds
   */
  startMonitoring(interval = 300000) { // 5 minutes default
    this.monitoringInterval = setInterval(() => {
      this.logReport();
    }, interval);

    logger.info(`Performance monitoring started (interval: ${interval}ms)`);
  }

  /**
   * Stop periodic monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      logger.info('Performance monitoring stopped');
    }
  }
}

// Create singleton instance
const performanceMonitor = new PerformanceMonitor();

module.exports = performanceMonitor;
