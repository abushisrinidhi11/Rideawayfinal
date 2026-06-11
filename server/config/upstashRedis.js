const { Redis } = require('@upstash/redis');

let redis = null;
let isConnected = false;

/**
 * Initialize Upstash Redis connection
 */
function initRedis() {
  try {
    const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!redisUrl || !redisToken) {
      console.error('❌ Upstash Redis credentials not found in environment variables');
      console.error('Required: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN');
      return false;
    }

    redis = new Redis({
      url: redisUrl,
      token: redisToken,
    });

    isConnected = true;
    console.log('✅ Upstash Redis client initialized');
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize Upstash Redis:', error.message);
    isConnected = false;
    return false;
  }
}

/**
 * Get Redis client instance
 */
function getRedis() {
  if (!redis) {
    initRedis();
  }
  return redis;
}

/**
 * Test Redis connection
 */
async function testConnection() {
  try {
    if (!redis) {
      initRedis();
    }

    const startTime = Date.now();
    
    // Test SET
    await redis.set('rideaway:test', 'connected');
    
    // Test GET
    const value = await redis.get('rideaway:test');
    
    const latency = Date.now() - startTime;
    
    if (value === 'connected') {
      console.log(`✅ Upstash Redis Connected Successfully (latency: ${latency}ms)`);
      return { success: true, latency, status: 'healthy' };
    } else {
      console.error('❌ Upstash Redis Connection Failed - unexpected value');
      return { success: false, latency, status: 'unhealthy', error: 'Unexpected value' };
    }
  } catch (error) {
    console.error('❌ Upstash Redis Connection Failed:', error.message);
    return { success: false, latency: 0, status: 'unhealthy', error: error.message };
  }
}

/**
 * Check if Redis is connected
 */
function isRedisConnected() {
  return isConnected && redis !== null;
}

module.exports = {
  initRedis,
  getRedis,
  testConnection,
  isRedisConnected
};
