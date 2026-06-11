const express = require('express');
const router = express.Router();
const { createReview, getCarReviews, getRecentReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { RateLimiter, publicLimiter } = require('../middleware/rateLimiter');

// Review creation limiter - 10 reviews per hour per user
const reviewCreateLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 10,
  endpoint: 'review-create',
  enableBackoff: true,
  enableLogging: true,
  keyPrefix: 'ratelimit',
  identifierGenerator: (req) => {
    const userId = req.user?.id || req.user?._id || 'anonymous';
    const carId = req.body?.carId || req.params?.carId || 'unknown';
    return `${userId}:${carId}`;
  }
});

router.post('/', protect, reviewCreateLimiter.middleware(), createReview);
router.get('/car/:carId', publicLimiter.middleware(), getCarReviews);
router.get('/recent', publicLimiter.middleware(), getRecentReviews);

module.exports = router;
