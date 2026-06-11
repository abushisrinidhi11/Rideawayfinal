const express = require('express');
const router = express.Router();
const { uploadImage, uploadErrorHandler } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');
// Rate limiter disabled for development due to Redis issues
// const { RateLimiter } = require('../middleware/rateLimiter');

// Upload limiter - 20 uploads per hour per user
// const uploadLimiter = new RateLimiter({
//   windowMs: 60 * 60 * 1000, // 1 hour
//   maxRequests: 20,
//   endpoint: 'upload',
//   enableBackoff: true,
//   enableLogging: true,
//   keyPrefix: 'ratelimit',
//   identifierGenerator: (req) => {
//     const userId = req.user?.id || req.user?._id || 'anonymous';
//     return `${userId}`;
//   }
// });

router.post('/', protect, uploadImage);
router.use(uploadErrorHandler);

module.exports = router;
