const express = require('express');
const router = express.Router();
const { register, login, getMe, updateProfile, forgotPassword, submitVerification, updateVerificationStatus, getPendingVerifications } = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');
// Rate limiter disabled for development due to Redis issues
// const { authLimiter, registerLimiter } = require('../middleware/rateLimiter');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/forgot-password', forgotPassword);
router.post('/verify', protect, submitVerification);
router.get('/verifications/pending', protect, adminOnly, getPendingVerifications);
router.patch('/verifications/:userId', protect, adminOnly, updateVerificationStatus);

module.exports = router;
