/**
 * BullMQ Configuration
 * 
 * Redis configuration for BullMQ queues
 * Uses ioredis for BullMQ-compatible Redis connection
 */

const Redis = require('ioredis');

// Redis connection configuration
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB) || 0,
  maxRetriesPerRequest: null,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  enableOfflineQueue: true,
  keepAlive: 30000,
  connectTimeout: 10000,
  commandTimeout: 5000,
  retryStrategy: (times) => {
    const delay = Math.min(times * 100, 3000);
    return delay;
  },
  reconnectOnError: (err) => {
    return true;
  }
};

// Upstash Redis TCP endpoint configuration
// BullMQ requires standard Redis connection (ioredis), not REST API
const upstashRedisConfig = {
  host: process.env.UPSTASH_REDIS_HOST || undefined,
  port: parseInt(process.env.UPSTASH_REDIS_PORT) || undefined,
  password: process.env.UPSTASH_REDIS_PASSWORD || undefined,
  tls: process.env.UPSTASH_REDIS_TLS === 'true' || undefined,
  maxRetriesPerRequest: null,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  enableOfflineQueue: true,
  keepAlive: 30000,
  connectTimeout: 10000,
  commandTimeout: 5000,
  retryStrategy: (times) => {
    const delay = Math.min(times * 100, 3000);
    return delay;
  },
  reconnectOnError: (err) => {
    return true; // Always reconnect on error for Upstash
  }
};

// Create Redis client for BullMQ (always use ioredis for BullMQ compatibility)
let redisClient = null;

function getRedisClient() {
  if (!redisClient) {
    // Use Upstash Redis TCP endpoint if configured, otherwise use standard Redis
    if (upstashRedisConfig.host && upstashRedisConfig.port) {
      redisClient = new Redis({
        host: upstashRedisConfig.host,
        port: upstashRedisConfig.port,
        password: upstashRedisConfig.password,
        tls: upstashRedisConfig.tls,
        maxRetriesPerRequest: upstashRedisConfig.maxRetriesPerRequest,
        retryDelayOnFailover: upstashRedisConfig.retryDelayOnFailover,
        enableReadyCheck: upstashRedisConfig.enableReadyCheck,
        enableOfflineQueue: upstashRedisConfig.enableOfflineQueue,
        keepAlive: upstashRedisConfig.keepAlive,
        connectTimeout: upstashRedisConfig.connectTimeout,
        commandTimeout: upstashRedisConfig.commandTimeout,
        retryStrategy: upstashRedisConfig.retryStrategy,
        reconnectOnError: upstashRedisConfig.reconnectOnError,
      });
      console.log('🔗 Using Upstash Redis TCP connection for BullMQ');
    } else {
      // Fallback to local Redis
      redisClient = new Redis({
        host: redisConfig.host,
        port: redisConfig.port,
        password: redisConfig.password,
        db: redisConfig.db,
        maxRetriesPerRequest: redisConfig.maxRetriesPerRequest,
        retryDelayOnFailover: redisConfig.retryDelayOnFailover,
        enableReadyCheck: redisConfig.enableReadyCheck,
        enableOfflineQueue: redisConfig.enableOfflineQueue,
        keepAlive: redisConfig.keepAlive,
        connectTimeout: redisConfig.connectTimeout,
        commandTimeout: redisConfig.commandTimeout,
        retryStrategy: redisConfig.retryStrategy,
        reconnectOnError: redisConfig.reconnectOnError,
      });
      console.log('🔗 Using local Redis for BullMQ');
    }
    
    // Handle connection events
    redisClient.on('connect', () => {
      console.log('✅ BullMQ Redis client connected');
    });
    
    redisClient.on('error', (error) => {
      console.error('❌ BullMQ Redis client error:', error);
    });
  }
  return redisClient;
}

// Get Redis connection configuration (for BullMQ workers/queues)
function getRedisConfig() {
  if (upstashRedisConfig.host && upstashRedisConfig.port) {
    return {
      host: upstashRedisConfig.host,
      port: upstashRedisConfig.port,
      password: upstashRedisConfig.password,
      tls: upstashRedisConfig.tls,
      maxRetriesPerRequest: upstashRedisConfig.maxRetriesPerRequest,
      retryDelayOnFailover: upstashRedisConfig.retryDelayOnFailover,
      enableReadyCheck: upstashRedisConfig.enableReadyCheck,
      enableOfflineQueue: upstashRedisConfig.enableOfflineQueue,
      keepAlive: upstashRedisConfig.keepAlive,
      connectTimeout: upstashRedisConfig.connectTimeout,
      commandTimeout: upstashRedisConfig.commandTimeout,
      retryStrategy: upstashRedisConfig.retryStrategy,
      reconnectOnError: upstashRedisConfig.reconnectOnError,
    };
  } else {
    return {
      host: redisConfig.host,
      port: redisConfig.port,
      password: redisConfig.password,
      db: redisConfig.db,
      maxRetriesPerRequest: redisConfig.maxRetriesPerRequest,
      retryDelayOnFailover: redisConfig.retryDelayOnFailover,
      enableReadyCheck: redisConfig.enableReadyCheck,
      enableOfflineQueue: redisConfig.enableOfflineQueue,
      keepAlive: redisConfig.keepAlive,
      connectTimeout: redisConfig.connectTimeout,
      commandTimeout: redisConfig.commandTimeout,
      retryStrategy: redisConfig.retryStrategy,
      reconnectOnError: redisConfig.reconnectOnError,
    };
  }
}

// BullMQ queue options
const queueOptions = {
  connection: getRedisClient,
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      age: 3600, // Remove completed jobs after 1 hour
      count: 1000, // Keep only 1000 completed jobs
    },
    removeOnFail: {
      age: 86400, // Remove failed jobs after 24 hours
      count: 5000, // Keep only 5000 failed jobs
    },
  },
};

// Worker options
const workerOptions = {
  connection: getRedisClient,
  concurrency: 5, // Process 5 jobs concurrently
  limiter: {
    max: 100, // Max 100 jobs per minute
    duration: 60000,
  },
};

// Queue names
const QUEUE_NAMES = {
  EMAIL: 'email',
  NOTIFICATION: 'notification',
  BOOKING: 'booking',
  PAYMENT: 'payment',
  ANALYTICS: 'analytics',
  CLEANUP: 'cleanup',
  DEAD_LETTER: 'dead-letter',
  SAGA: 'saga',
};

// Job types
const JOB_TYPES = {
  EMAIL: {
    WELCOME: 'welcome',
    BOOKING_APPROVED: 'booking-approved',
    BOOKING_REJECTED: 'booking-rejected',
    BOOKING_COMPLETED: 'booking-completed',
    PASSWORD_RESET: 'password-reset',
    PAYMENT_SUCCESS: 'payment-success',
  },
  NOTIFICATION: {
    OWNER_NOTIFICATION: 'owner-notification',
    RENTER_NOTIFICATION: 'renter-notification',
    ADMIN_NOTIFICATION: 'admin-notification',
    BOOKING_UPDATE: 'booking-update',
    PAYMENT_UPDATE: 'payment-update',
  },
  BOOKING: {
    CONFIRMATION: 'confirmation',
    AVAILABILITY_UPDATE: 'availability-update',
    STATUS_UPDATE: 'status-update',
    NOTIFICATION_CREATION: 'notification-creation',
  },
  PAYMENT: {
    VERIFICATION: 'verification',
    RECEIPT_GENERATION: 'receipt-generation',
    TRANSACTION_LOGGING: 'transaction-logging',
    ANALYTICS_UPDATE: 'analytics-update',
    NOTIFICATION_GENERATION: 'notification-generation',
  },
  ANALYTICS: {
    REVENUE_CALCULATION: 'revenue-calculation',
    OWNER_ANALYTICS: 'owner-analytics',
    ADMIN_ANALYTICS: 'admin-analytics',
    VEHICLE_POPULARITY: 'vehicle-popularity',
    DASHBOARD_AGGREGATION: 'dashboard-aggregation',
  },
  CLEANUP: {
    BOOKING_CLEANUP: 'booking-cleanup',
    OTP_CLEANUP: 'otp-cleanup',
    NOTIFICATION_CLEANUP: 'notification-cleanup',
    VEHICLE_CLEANUP: 'vehicle-cleanup',
    SESSION_CLEANUP: 'session-cleanup',
    TICKET_CLEANUP: 'ticket-cleanup',
    REDIS_CLEANUP: 'redis-cleanup',
    ORPHAN_IMAGE_CLEANUP: 'orphan-image-cleanup',
    ANALYTICS_ARCHIVAL: 'analytics-archival',
  },
  SAGA: {
    BOOKING: 'booking-saga',
    PAYMENT: 'payment-saga',
    RETRY: 'saga-retry',
  },
};

// Retry strategy
const RETRY_STRATEGY = {
  attempts: 5,
  backoff: {
    type: 'exponential',
    delay: 2000, // Initial delay 2 seconds
  },
};

// Calculate exponential backoff delay
function calculateRetryDelay(attemptNumber) {
  const baseDelay = 2000; // 2 seconds
  return Math.min(baseDelay * Math.pow(2, attemptNumber - 1), 32000); // Max 32 seconds
}

// Dead Letter Queue configuration
const deadLetterQueueOptions = {
  connection: getRedisClient,
  defaultJobOptions: {
    removeOnComplete: {
      age: 604800, // Keep for 7 days
      count: 1000,
    },
    removeOnFail: {
      age: 604800, // Keep for 7 days
      count: 1000,
    },
  },
};

module.exports = {
  redisConfig,
  getRedisClient,
  getRedisConfig,
  queueOptions,
  workerOptions,
  QUEUE_NAMES,
  JOB_TYPES,
  RETRY_STRATEGY,
  calculateRetryDelay,
  deadLetterQueueOptions,
};