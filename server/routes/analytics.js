const express = require('express');
const router = express.Router();
const { getOwnerAnalytics, getAdminAnalytics } = require('../controllers/analyticsController');
const { protect, ownerOnly, adminOnly } = require('../middleware/auth');

router.get('/owner', protect, ownerOnly, getOwnerAnalytics);
router.get('/admin', protect, adminOnly, getAdminAnalytics);

module.exports = router;
