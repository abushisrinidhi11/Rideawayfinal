const express = require('express');
const router = express.Router();
const {
  createBooking, getMyBookings, getOwnerBookings, getBookingById,
  getAllBookings, approveBooking, rejectBooking, updateBookingStatus, cancelBooking, refundBooking,
  getRefunds, getCancellationAnalytics, getTripHistory
} = require('../controllers/bookingController');
const { protect, ownerOnly, adminOnly } = require('../middleware/auth');
const { bookingLimiter } = require('../middleware/rateLimiter');

// Catch-all GET /api/bookings - redirect based on user role
router.get('/', protect, (req, res) => {
  const role = req.user.role || 'renter';
  if (role === 'admin') {
    return getAllBookings(req, res);
  } else if (role === 'owner') {
    return getOwnerBookings(req, res);
  } else {
    return getMyBookings(req, res);
  }
});

router.post('/', protect, process.env.NODE_ENV === 'production' ? bookingLimiter.middleware() : (req, res, next) => next(), createBooking);
router.get('/my', protect, getMyBookings);
router.get('/trip-history', protect, getTripHistory);
router.get('/owner', protect, ownerOnly, getOwnerBookings);
router.get('/all', protect, adminOnly, getAllBookings);
router.get('/admin/refunds', protect, adminOnly, getRefunds);
router.get('/admin/cancellation-analytics', protect, adminOnly, getCancellationAnalytics);
router.get('/:id', protect, getBookingById);
router.patch('/:id/approve', protect, ownerOnly, approveBooking);
router.patch('/:id/reject', protect, ownerOnly, rejectBooking);
router.put('/:id/status', protect, adminOnly, updateBookingStatus);
router.put('/:id/cancel', protect, cancelBooking);
router.post('/:id/refund', protect, ownerOnly, refundBooking);

module.exports = router;
