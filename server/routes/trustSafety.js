const express = require('express');
const router = express.Router();
const { protect, adminOnly, ownerOnly } = require('../middleware/auth');
const {
  evaluateRenter,
  getBookingRisk,
  getAdminTrustDashboard,
  resolveAlert,
  recalcAllRisk
} = require('../controllers/trustSafetyController');

router.get('/evaluate/:renterId', protect, ownerOnly, evaluateRenter);
router.get('/booking/:bookingId', protect, ownerOnly, getBookingRisk);
router.get('/admin/dashboard', protect, adminOnly, getAdminTrustDashboard);
router.patch('/admin/alert/:alertId', protect, adminOnly, resolveAlert);
router.post('/admin/recalc', protect, adminOnly, recalcAllRisk);

module.exports = router;
