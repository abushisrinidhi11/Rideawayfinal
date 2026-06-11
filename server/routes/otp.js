const express = require('express');
const router = express.Router();
const { sendOTP, verifyOTP } = require('../controllers/otpController');
const { otpLimiter } = require('../middleware/rateLimiter');

router.post('/send', otpLimiter.middleware(), sendOTP);
router.post('/verify', otpLimiter.middleware(), verifyOTP);

module.exports = router;
