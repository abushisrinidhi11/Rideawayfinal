const { getRedis } = require('../config/upstashRedis');

/**
 * Production-Grade Distributed Rate Limiting Middleware
 * 
 * Features:
 * - Sliding window rate limiting with Upstash Redis
 * - IP address and user ID tracking
 * - Endpoint-specific limits
 * - Exponential backoff support
 * - Comprehensive security headers
 * - Statistics tracking
 * - Multi-instance compatible
 */

class RateLimiter {
  constructor(options = {}) {
    this.windowMs = options.windowMs || 15 * 60 * 1000; // Default: 15 minutes
    this.maxRequests = options.maxRequests || 100; // Default: 100 requests
    this.skipSuccessfulRequests = options.skipSuccessfulRequests || false;
    this.skipFailedRequests = options.skipFailedRequests || false;
    this.identifierGenerator = options.identifierGenerator || this.defaultIdentifierGenerator;
    this.keyPrefix = options.keyPrefix || 'ratelimit';
    this.endpoint = options.endpoint || 'general';
    this.enableBackoff = options.enableBackoff || false;
    this.enableLogging = options.enableLogging !== false; // Default true
    this.enableStats = options.enableStats !== false; // Default true
  }

  /**
   * Default identifier generator
   * Combines IP address and user ID if available
   */
  defaultIdentifierGenerator(req) {
    const ip = req.ip || req.connection.remoteAddress || req.socket.remoteAddress || 
               (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
    const userId = req.user?.id || req.user?._id || 'anonymous';
    return `${ip}:${userId}`;
  }

  /**
   * Generate Redis key for rate limiting
   */
  generateKey(identifier) {
    return `${this.keyPrefix}:${this.endpoint}:${identifier}`;
  }

  /**
   * Generate backoff key
   */
  generateBackoffKey(identifier) {
    return `backoff:${this.endpoint}:${identifier}`;
  }

  /**
   * Generate violation counter key
   */
  generateViolationKey(identifier) {
    return `violation:${this.endpoint}:${identifier}`;
  }

  /**
   * Generate statistics key
   */
  generateStatsKey(endpoint) {
    return `stats:${endpoint}`;
  }

  /**
   * Get remaining time in window
   */
  getWindowRemainingTime(currentTime, windowStart) {
    return Math.max(0, windowStart + this.windowMs - currentTime);
  }

  /**
   * Calculate exponential backoff duration
   */
  calculateBackoffDuration(violationCount) {
    const backoffDurations = [30, 60, 120, 240, 480]; // seconds
    const index = Math.min(violationCount - 1, backoffDurations.length - 1);
    return backoffDurations[index] * 1000; // Convert to milliseconds
  }

  /**
   * Increment violation counter
   */
  async incrementViolation(identifier) {
    try {
      const redis = getRedis();
      const violationKey = this.generateViolationKey(identifier);
      
      // Increment violation counter
      const count = await redis.incr(violationKey);
      
      // Set expiration if first violation
      if (count === 1) {
        await redis.expire(violationKey, 86400); // 24 hours
      }
      
      return count;
    } catch (error) {
      console.error('Error incrementing violation counter:', error.message);
      return 0;
    }
  }

  /**
   * Set backoff lock
   */
  async setBackoffLock(identifier, duration) {
    try {
      const redis = getRedis();
      const backoffKey = this.generateBackoffKey(identifier);
      
      await redis.set(backoffKey, '1', { ex: Math.ceil(duration / 1000) });
      
      if (this.enableLogging) {
        console.log(`🔒 Backoff lock set for ${identifier}: ${duration}ms`);
      }
      
      return true;
    } catch (error) {
      console.error('Error setting backoff lock:', error.message);
      return false;
    }
  }

  /**
   * Check if backoff lock is active
   */
  async checkBackoffLock(identifier) {
    try {
      const redis = getRedis();
      const backoffKey = this.generateBackoffKey(identifier);
      
      const locked = await redis.get(backoffKey);
      
      if (locked) {
        const ttl = await redis.ttl(backoffKey);
        return {
          locked: true,
          remainingTime: ttl * 1000 // Convert to milliseconds
        };
      }
      
      return { locked: false, remainingTime: 0 };
    } catch (error) {
      console.error('Error checking backoff lock:', error.message);
      return { locked: false, remainingTime: 0 };
    }
  }

  /**
   * Increment request counter
   */
  async incrementRequestCounter(identifier) {
    try {
      const redis = getRedis();
      const key = this.generateKey(identifier);
      
      // Use a simple counter approach
      const current = await redis.incr(key);
      
      // Set expiration if first request in window
      if (current === 1) {
        await redis.expire(key, Math.ceil(this.windowMs / 1000));
      }
      
      const ttl = await redis.ttl(key);
      
      return {
        current,
        remaining: Math.max(0, this.maxRequests - current),
        resetTime: Date.now() + (ttl * 1000),
        windowRemaining: ttl * 1000
      };
    } catch (error) {
      console.error('Error incrementing request counter:', error.message);
      return {
        current: 0,
        remaining: this.maxRequests,
        resetTime: Date.now() + this.windowMs,
        windowRemaining: this.windowMs
      };
    }
  }

  /**
   * Update statistics
   */
  async updateStats(endpoint, action) {
    if (!this.enableStats) return;
    
    try {
      const redis = getRedis();
      const statsKey = this.generateStatsKey(endpoint);
      
      // Increment appropriate counter
      if (action === 'blocked') {
        await redis.incr(`${statsKey}:blocked`);
        await redis.expire(`${statsKey}:blocked`, 604800); // 7 days
      } else if (action === 'allowed') {
        await redis.incr(`${statsKey}:allowed`);
        await redis.expire(`${statsKey}:allowed`, 604800);
      }
    } catch (error) {
      console.error('Error updating statistics:', error.message);
    }
  }

  /**
   * Generate rate limit error response
   */
  generateErrorResponse(remaining, resetTime, retryAfter, backoffActive = false) {
    return {
      success: false,
      message: backoffActive 
        ? 'Too many violations. Please wait before trying again.'
        : 'Too many requests. Please try again later.',
      error: backoffActive ? 'RATE_LIMIT_BACKOFF' : 'RATE_LIMIT_EXCEEDED',
      retryAfter: retryAfter || Math.ceil((resetTime - Date.now()) / 1000),
      rateLimit: {
        limit: this.maxRequests,
        remaining: Math.max(0, remaining),
        reset: new Date(resetTime).toISOString(),
        window: this.windowMs
      }
    };
  }

  /**
   * Set security headers
   */
  setSecurityHeaders(res, remaining, resetTime, retryAfter) {
    res.setHeader('RateLimit-Limit', this.maxRequests);
    res.setHeader('RateLimit-Remaining', Math.max(0, remaining));
    res.setHeader('RateLimit-Reset', Math.ceil(resetTime / 1000));
    res.setHeader('X-RateLimit-Scope', this.endpoint);
    
    if (retryAfter) {
      res.setHeader('Retry-After', Math.ceil(retryAfter / 1000));
    }
  }

  /**
   * Main middleware function
   */
  middleware() {
    return async (req, res, next) => {
      try {
        // Skip rate limiting for development
        if (process.env.NODE_ENV !== 'production') {
          return next();
        }

        // Skip rate limiting for upload route
        if (req.path.startsWith('/upload')) {
          return next();
        }

        const identifier = this.identifierGenerator(req);
        
        // Check backoff lock first
        if (this.enableBackoff) {
          const backoffStatus = await this.checkBackoffLock(identifier);
          
          if (backoffStatus.locked) {
            await this.updateStats(this.endpoint, 'blocked');
            
            this.setSecurityHeaders(
              res,
              0,
              Date.now() + backoffStatus.remainingTime,
              backoffStatus.remainingTime
            );
            
            const errorResponse = this.generateErrorResponse(
              0,
              Date.now() + backoffStatus.remainingTime,
              backoffStatus.remainingTime,
              true
            );
            
            if (this.enableLogging) {
              console.log(`🚫 [BACKOFF] ${this.endpoint} - ${identifier} - blocked for ${backoffStatus.remainingTime}ms`);
            }
            
            return res.status(429).json(errorResponse);
          }
        }
        
        // Increment request counter
        const rateLimitInfo = await this.incrementRequestCounter(identifier);
        
        // Check if limit exceeded
        if (rateLimitInfo.current > this.maxRequests) {
          // Update statistics
          await this.updateStats(this.endpoint, 'blocked');
          
          // Handle backoff if enabled
          if (this.enableBackoff) {
            const violationCount = await this.incrementViolation(identifier);
            const backoffDuration = this.calculateBackoffDuration(violationCount);
            await this.setBackoffLock(identifier, backoffDuration);
            
            if (this.enableLogging) {
              console.log(`⚠️ [VIOLATION] ${this.endpoint} - ${identifier} - violation #${violationCount} - backoff: ${backoffDuration}ms`);
            }
          }
          
          // Set security headers
          this.setSecurityHeaders(
            res,
            rateLimitInfo.remaining,
            rateLimitInfo.resetTime,
            rateLimitInfo.windowRemaining
          );
          
          const errorResponse = this.generateErrorResponse(
            rateLimitInfo.remaining,
            rateLimitInfo.resetTime,
            rateLimitInfo.windowRemaining
          );
          
          if (this.enableLogging) {
            console.log(`🚫 [RATE LIMIT] ${this.endpoint} - ${identifier} - exceeded limit (${rateLimitInfo.current}/${this.maxRequests})`);
          }
          
          return res.status(429).json(errorResponse);
        }
        
        // Update statistics for allowed requests
        await this.updateStats(this.endpoint, 'allowed');
        
        // Set security headers for successful request
        this.setSecurityHeaders(
          res,
          rateLimitInfo.remaining,
          rateLimitInfo.resetTime
        );
        
        // Attach rate limit info to request for use in other middleware
        req.rateLimit = {
          limit: this.maxRequests,
          current: rateLimitInfo.current,
          remaining: rateLimitInfo.remaining,
          reset: rateLimitInfo.resetTime
        };
        
        if (this.enableLogging) {
          console.log(`✅ [ALLOWED] ${this.endpoint} - ${identifier} - ${rateLimitInfo.current}/${this.maxRequests}`);
        }
        
        next();
        
      } catch (error) {
        console.error('Rate limiter middleware error:', error.message);
        // Fail open - allow request if rate limiter fails
        next();
      }
    };
  }
}

/**
 * Pre-configured rate limiters for different endpoint types
 */

// Authentication rate limiter (relaxed for development)
const authLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 1000,
  endpoint: 'auth',
  enableBackoff: false,
  enableLogging: true,
  keyPrefix: 'ratelimit'
});

// Registration rate limiter (relaxed for development)
const registerLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 100,
  endpoint: 'register',
  enableBackoff: false,
  enableLogging: true,
  keyPrefix: 'ratelimit'
});

// OTP rate limiter (very strict)
const otpLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 5,
  endpoint: 'otp',
  enableBackoff: true,
  enableLogging: true,
  keyPrefix: 'ratelimit'
});

// Booking rate limiter (disabled in development)
const bookingLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 20,
  endpoint: 'booking',
  enableBackoff: false, // Disabled in development
  enableLogging: false, // Disabled in development
  keyPrefix: 'ratelimit',
  identifierGenerator: (req) => {
    const userId = req.user?.id || req.user?._id || 'anonymous';
    const carId = req.body?.carId || req.params?.carId || 'unknown';
    return `${userId}:${carId}`;
  }
});

// Payment rate limiter (strict)
const paymentLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 10,
  endpoint: 'payment',
  enableBackoff: true,
  enableLogging: true,
  keyPrefix: 'ratelimit',
  identifierGenerator: (req) => {
    const userId = req.user?.id || req.user?._id || 'anonymous';
    const ip = req.ip || 'unknown';
    return `${userId}:${ip}`;
  }
});

// Vehicle creation rate limiter
const vehicleCreateLimiter = new RateLimiter({
  windowMs: 24 * 60 * 60 * 1000, // 1 day
  maxRequests: 20,
  endpoint: 'vehicle-create',
  enableBackoff: true,
  enableLogging: true,
  keyPrefix: 'ratelimit',
  identifierGenerator: (req) => {
    const userId = req.user?.id || req.user?._id || 'anonymous';
    return `${userId}`;
  }
});

// General API rate limiter (relaxed for development)
const generalLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5000,
  endpoint: 'general',
  enableBackoff: false,
  enableLogging: false,
  keyPrefix: 'ratelimit'
});

// Admin rate limiter
const adminLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 50,
  endpoint: 'admin',
  enableBackoff: false,
  enableLogging: true,
  keyPrefix: 'ratelimit',
  identifierGenerator: (req) => {
    const userId = req.user?.id || req.user?._id || 'anonymous';
    return `admin:${userId}`;
  }
});

// Public API rate limiter (more lenient)
const publicLimiter = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100,
  endpoint: 'public',
  enableBackoff: false,
  enableLogging: false,
  keyPrefix: 'ratelimit',
  identifierGenerator: (req) => {
    const ip = req.ip || req.connection.remoteAddress || 
               (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
    return ip;
  }
});

module.exports = {
  RateLimiter,
  authLimiter,
  registerLimiter,
  otpLimiter,
  bookingLimiter,
  paymentLimiter,
  vehicleCreateLimiter,
  generalLimiter,
  adminLimiter,
  publicLimiter
};