const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, getConversations, markAsRead } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const { RateLimiter } = require('../middleware/rateLimiter');

// Message sending limiter - 50 messages per hour per user
const messageSendLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 50,
  endpoint: 'message-send',
  enableBackoff: true,
  enableLogging: true,
  keyPrefix: 'ratelimit',
  identifierGenerator: (req) => {
    const userId = req.user?.id || req.user?._id || 'anonymous';
    const bookingId = req.body?.bookingId || req.params?.bookingId || 'unknown';
    return `${userId}:${bookingId}`;
  }
});

router.post('/', protect, messageSendLimiter.middleware(), sendMessage);
router.get('/', protect, getMessages);
router.get('/conversations', protect, getConversations);
router.patch('/:bookingId/read', protect, markAsRead);

module.exports = router;
