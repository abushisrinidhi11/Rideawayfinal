const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, simulatePayment, getPaymentHistory } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { paymentLimiter } = require('../middleware/rateLimiter');

router.post('/create-order', protect, paymentLimiter.middleware(), createOrder);
router.post('/verify', protect, paymentLimiter.middleware(), verifyPayment);
router.post('/simulate', protect, simulatePayment);
router.get('/history', protect, getPaymentHistory);

module.exports = router;
