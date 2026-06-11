const express = require('express');
const router = express.Router();
const { getDashboardStats, getImageKitAuth, getCleanupDashboard, runCleanupNow, getCleanupLogs, getCleanupSchedulerStatus, getDatabasePerformance, getRedisHealth, getCachePerformance, getRateLimitStats, getQueueStats, getFailedJobs, deleteFailedJob } = require('../controllers/adminController');
const { getAllSagas, getSagaById, retrySaga, getSagaStats, getSagasByType, deleteOldSagas } = require('../controllers/sagaAdminController');
const { protect, adminOnly } = require('../middleware/auth');
const { adminLimiter } = require('../middleware/rateLimiter');

router.get('/stats', protect, adminOnly, adminLimiter.middleware(), getDashboardStats);
router.get('/imagekit-auth', protect, adminOnly, adminLimiter.middleware(), getImageKitAuth);

// Garbage Collection Routes
router.get('/cleanup/dashboard', protect, adminOnly, adminLimiter.middleware(), getCleanupDashboard);
router.post('/cleanup/run', protect, adminOnly, adminLimiter.middleware(), runCleanupNow);
router.get('/cleanup/logs', protect, adminOnly, adminLimiter.middleware(), getCleanupLogs);
router.get('/cleanup/scheduler-status', protect, adminOnly, adminLimiter.middleware(), getCleanupSchedulerStatus);

// Database Performance Routes
router.get('/database-performance', protect, adminOnly, adminLimiter.middleware(), getDatabasePerformance);

// Redis Health Check Route
router.get('/redis-health', protect, adminOnly, adminLimiter.middleware(), getRedisHealth);

// Cache Performance Monitoring Route
router.get('/cache-performance', protect, adminOnly, adminLimiter.middleware(), getCachePerformance);

// Rate Limiting Statistics Dashboard
router.get('/rate-limit-stats', protect, adminOnly, adminLimiter.middleware(), getRateLimitStats);

// BullMQ Queue Statistics Routes
router.get('/queue-stats', protect, adminOnly, adminLimiter.middleware(), getQueueStats);
router.get('/failed-jobs', protect, adminOnly, adminLimiter.middleware(), getFailedJobs);
router.delete('/failed-jobs/:jobId', protect, adminOnly, adminLimiter.middleware(), deleteFailedJob);

// Saga Monitoring Routes
router.get('/sagas', protect, adminOnly, adminLimiter.middleware(), getAllSagas);
router.get('/sagas/stats', protect, adminOnly, adminLimiter.middleware(), getSagaStats);
router.get('/sagas/:id', protect, adminOnly, adminLimiter.middleware(), getSagaById);
router.post('/sagas/:id/retry', protect, adminOnly, adminLimiter.middleware(), retrySaga);
router.get('/sagas/type/:sagaType', protect, adminOnly, adminLimiter.middleware(), getSagasByType);
router.delete('/sagas/cleanup', protect, adminOnly, adminLimiter.middleware(), deleteOldSagas);

module.exports = router;
