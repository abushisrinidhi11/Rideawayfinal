const { getRedis } = require('../config/upstashRedis');

// Cache metrics tracking
const metrics = {
  hits: 0,
  misses: 0,
  writes: 0,
  refreshes: 0,
  invalidations: 0,
  errors: 0
};

/**
 * Get cached data by key
 * @param {string} key - Cache key
 * @returns {Promise<any|null>} - Cached data or null if not found
 */
async function get(key) {
  try {
    const redis = getRedis();
    if (!redis) {
      console.warn('Redis not available, cache get skipped');
      return null;
    }

    const data = await redis.get(key);
    if (data !== null) {
      metrics.hits++;
      console.log(`🎯 Cache HIT: ${key}`);
      return JSON.parse(data);
    }
    
    metrics.misses++;
    console.log(`❌ Cache MISS: ${key}`);
    return null;
  } catch (error) {
    metrics.errors++;
    console.error(`Cache GET error for key ${key}:`, error.message);
    return null;
  }
}

/**
 * Set cached data with TTL
 * @param {string} key - Cache key
 * @param {any} data - Data to cache (will be JSON stringified)
 * @param {number} ttl - Time to live in seconds
 * @returns {Promise<boolean>} - Success status
 */
async function set(key, data, ttl = 900) {
  try {
    const redis = getRedis();
    if (!redis) {
      console.warn('Redis not available, cache set skipped');
      return false;
    }

    const serialized = JSON.stringify(data);
    await redis.set(key, serialized, { ex: ttl });
    metrics.writes++;
    console.log(`✅ Cache SET: ${key} (TTL: ${ttl}s)`);
    return true;
  } catch (error) {
    metrics.errors++;
    console.error(`Cache SET error for key ${key}:`, error.message);
    return false;
  }
}

/**
 * Delete cached data by key
 * @param {string} key - Cache key
 * @returns {Promise<boolean>} - Success status
 */
async function deleteKey(key) {
  try {
    const redis = getRedis();
    if (!redis) {
      console.warn('Redis not available, cache delete skipped');
      return false;
    }

    await redis.del(key);
    metrics.invalidations++;
    console.log(`🗑️ Cache DELETE: ${key}`);
    return true;
  } catch (error) {
    metrics.errors++;
    console.error(`Cache DELETE error for key ${key}:`, error.message);
    return false;
  }
}

/**
 * Delete cached data by pattern (using scan)
 * @param {string} pattern - Cache key pattern (e.g., "cars:*")
 * @returns {Promise<number>} - Number of keys deleted
 */
async function deletePattern(pattern) {
  try {
    const redis = getRedis();
    if (!redis) {
      console.warn('Redis not available, cache pattern delete skipped');
      return 0;
    }

    let cursor = 0;
    let deletedCount = 0;
    
    do {
      const result = await redis.scan(cursor, { match: pattern, count: 100 });
      cursor = result[0];
      const keys = result[1];
      
      if (keys.length > 0) {
        await redis.del(...keys);
        deletedCount += keys.length;
      }
    } while (cursor !== 0);
    
    metrics.invalidations += deletedCount;
    console.log(`🗑️ Cache PATTERN DELETE: ${pattern} (${deletedCount} keys)`);
    return deletedCount;
  } catch (error) {
    metrics.errors++;
    console.error(`Cache PATTERN DELETE error for pattern ${pattern}:`, error.message);
    return 0;
  }
}

/**
 * Check if key exists in cache
 * @param {string} key - Cache key
 * @returns {Promise<boolean>} - True if key exists
 */
async function exists(key) {
  try {
    const redis = getRedis();
    if (!redis) {
      return false;
    }

    const result = await redis.exists(key);
    return result === 1;
  } catch (error) {
    metrics.errors++;
    console.error(`Cache EXISTS error for key ${key}:`, error.message);
    return false;
  }
}

/**
 * Increment a counter in cache
 * @param {string} key - Cache key
 * @param {number} amount - Amount to increment (default: 1)
 * @returns {Promise<number|null>} - New value or null on error
 */
async function increment(key, amount = 1) {
  try {
    const redis = getRedis();
    if (!redis) {
      console.warn('Redis not available, cache increment skipped');
      return null;
    }

    const result = await redis.incrby(key, amount);
    metrics.writes++;
    console.log(`📈 Cache INCREMENT: ${key} by ${amount}`);
    return result;
  } catch (error) {
    metrics.errors++;
    console.error(`Cache INCREMENT error for key ${key}:`, error.message);
    return null;
  }
}

/**
 * Get or set pattern - get from cache, if miss then fetch and set
 * @param {string} key - Cache key
 * @param {Function} fetchFn - Function to fetch data on cache miss
 * @param {number} ttl - Time to live in seconds
 * @returns {Promise<any>} - Cached or fetched data
 */
async function getOrSet(key, fetchFn, ttl = 900) {
  try {
    // Try to get from cache
    const cached = await get(key);
    if (cached !== null) {
      return cached;
    }

    // Cache miss - fetch data
    console.log(`🔄 Cache REFRESH: ${key}`);
    const data = await fetchFn();
    
    // Set in cache
    if (data !== null && data !== undefined) {
      await set(key, data, ttl);
      metrics.refreshes++;
    }
    
    return data;
  } catch (error) {
    console.error(`Cache getOrSet error for key ${key}:`, error.message);
    // On error, try to fetch directly
    return await fetchFn();
  }
}

/**
 * Get cache metrics
 * @returns {Object} - Current metrics
 */
function getMetrics() {
  const total = metrics.hits + metrics.misses;
  const hitRatio = total > 0 ? ((metrics.hits / total) * 100).toFixed(2) : 0;
  
  return {
    ...metrics,
    total,
    hitRatio: parseFloat(hitRatio)
  };
}

/**
 * Reset cache metrics
 */
function resetMetrics() {
  metrics.hits = 0;
  metrics.misses = 0;
  metrics.writes = 0;
  metrics.refreshes = 0;
  metrics.invalidations = 0;
  metrics.errors = 0;
  console.log('📊 Cache metrics reset');
}

/**
 * Get total number of keys in Redis
 * @returns {Promise<number>} - Total keys count
 */
async function getTotalKeys() {
  try {
    const redis = getRedis();
    if (!redis) {
      return 0;
    }

    const result = await redis.dbsize();
    return result;
  } catch (error) {
    console.error('Error getting total keys:', error.message);
    return 0;
  }
}

/**
 * Get cache statistics for monitoring endpoint
 * @returns {Promise<Object>} - Cache statistics
 */
async function getCacheStats() {
  try {
    const redis = getRedis();
    const totalKeys = await getTotalKeys();
    const metricsData = getMetrics();
    
    let connectionStatus = 'disconnected';
    let latency = 0;
    
    if (redis) {
      const start = Date.now();
      await redis.ping();
      latency = Date.now() - start;
      connectionStatus = 'connected';
    }
    
    return {
      connectionStatus,
      latency,
      totalKeys,
      metrics: metricsData,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error getting cache stats:', error.message);
    return {
      connectionStatus: 'error',
      latency: 0,
      totalKeys: 0,
      metrics: getMetrics(),
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Generate cache key from parameters
 * @param {string} prefix - Key prefix
 * @param {Object} params - Parameters to hash
 * @returns {string} - Cache key
 */
function generateKey(prefix, params = {}) {
  const paramString = Object.keys(params)
    .sort()
    .map(key => `${key}:${params[key]}`)
    .join(':');
  
  return paramString ? `${prefix}:${paramString}` : prefix;
}

/**
 * Cache wrapper for controller functions
 * @param {string} keyPrefix - Cache key prefix
 * @param {Function} controllerFn - Original controller function
 * @param {number} ttl - Time to live in seconds
 * @param {Function} keyGenerator - Optional custom key generator
 * @returns {Function} - Wrapped controller function
 */
function cacheMiddleware(keyPrefix, controllerFn, ttl = 900, keyGenerator = null) {
  return async (req, res, next) => {
    try {
      // Skip cache for write operations
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
        return controllerFn(req, res, next);
      }

      // Generate cache key
      const key = keyGenerator 
        ? keyGenerator(req)
        : generateKey(keyPrefix, req.query);

      // Try to get from cache
      const cached = await get(key);
      if (cached !== null) {
        return res.json({
          ...cached,
          _cached: true,
          _cacheKey: key
        });
      }

      // Cache miss - call original controller
      const originalJson = res.json.bind(res);
      res.json = function(data) {
        // Cache successful responses
        if (data && res.statusCode < 400) {
          set(key, data, ttl).catch(err => 
            console.error('Error caching response:', err.message)
          );
        }
        return originalJson(data);
      };

      return controllerFn(req, res, next);
    } catch (error) {
      console.error('Cache middleware error:', error.message);
      return controllerFn(req, res, next);
    }
  };
}

module.exports = {
  get,
  set,
  delete: deleteKey,
  deletePattern,
  exists,
  increment,
  getOrSet,
  getMetrics,
  resetMetrics,
  getTotalKeys,
  getCacheStats,
  generateKey,
  cacheMiddleware
};
