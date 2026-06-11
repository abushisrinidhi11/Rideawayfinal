const Booking = require('../models/Booking');
const Car = require('../models/Car');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { deletePattern } = require('../services/cacheService');
const { addAvailabilityUpdateJob, addStatusUpdateJob, addNotificationCreationJob } = require('../queues/bookingQueue');

const PLATFORM_FEE_PERCENT = 5;
const TAX_PERCENT = 8;

function calculateAmounts(carDoc, days) {
  const rentalAmount = days * carDoc.pricePerDay;
  const deposit = carDoc.deposit || 0;
  const platformFee = Math.round(rentalAmount * (PLATFORM_FEE_PERCENT / 100));
  const tax = Math.round(rentalAmount * (TAX_PERCENT / 100));
  const totalAmount = rentalAmount + platformFee + tax + deposit;
  return { rentalAmount, deposit, platformFee, tax, totalAmount };
}

exports.createBooking = async (req, res) => {
  try {
    const { car: carId, pickupLocation, pickupDate, returnDate } = req.body;
    const carDoc = await Car.findById(carId);
    if (!carDoc) return res.status(404).json({ message: 'Car not found' });
    if (!carDoc.isActive) return res.status(400).json({ message: 'Vehicle is not active' });

    const pDate = new Date(pickupDate);
    const rDate = new Date(returnDate);
    const days = Math.max(1, Math.ceil((rDate - pDate) / (1000 * 60 * 60 * 24)));

    // Overlap check
    const overlap = await Booking.findOne({
      car: carId,
      status: { $nin: ['cancelled', 'rejected'] },
      pickupDate: { $lte: rDate },
      returnDate: { $gte: pDate }
    });
    if (overlap) return res.status(400).json({ message: 'Vehicle is not available for selected dates' });

    const amounts = calculateAmounts(carDoc, days);

    // Create booking directly
    const booking = new Booking({
      car: carId,
      renter: req.user._id,
      owner: carDoc.owner,
      pickupLocation,
      pickupDate: pDate,
      returnDate: rDate,
      days,
      rentalAmount: amounts.rentalAmount,
      deposit: amounts.deposit,
      platformFee: amounts.platformFee,
      tax: amounts.tax,
      totalAmount: amounts.totalAmount,
      status: 'pending'
    });
    await booking.save();

    // Create notification for owner about new booking request
    try {
      const notification = new Notification({
        user: carDoc.owner,
        from: req.user._id,
        title: 'New Booking Request',
        message: `You have a new booking request for ${carDoc.name} from ${req.user.name}`,
        type: 'booking',
        link: `/owner/bookings`,
        isRead: false
      });
      await notification.save();
    } catch (notifErr) {
      console.error('Failed to create notification:', notifErr.message);
    }

    // Invalidate booking-related caches
    await deletePattern('owner-dashboard:*');
    await deletePattern('admin-dashboard');
    await deletePattern('admin-analytics');
    await deletePattern('platform-stats:*');

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ renter: req.user._id })
      .populate('car', 'name brand images pricePerDay')
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOwnerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ owner: req.user._id })
      .populate('car', 'name brand images')
      .populate('renter', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('car')
      .populate('renter', 'name email phone')
      .populate('owner', 'name email phone');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.renter._id.toString() !== req.user._id.toString() &&
        booking.owner._id.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.approveBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, owner: req.user._id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'pending') return res.status(400).json({ message: 'Booking cannot be approved' });

    const previousStatus = booking.status;
    booking.status = 'approved';
    await booking.save();

    // Create notification for renter about approval (direct, since queue workers are disabled)
    try {
      const notification = new Notification({
        user: booking.renter,
        from: req.user._id,
        title: 'Booking Approved',
        message: `Your booking request has been approved by the owner`,
        type: 'booking',
        link: `/bookings/${booking._id}`,
        isRead: false
      });
      await notification.save();
    } catch (notifErr) {
      console.error('Failed to create notification:', notifErr.message);
    }

    // Add booking jobs to queue (background processing)
    addStatusUpdateJob(booking._id, 'approved', previousStatus).catch(err => console.error('Status update job error:', err));
    addAvailabilityUpdateJob(booking._id, booking.car, false).catch(err => console.error('Availability update job error:', err));
    addNotificationCreationJob(booking._id, booking.renter, 'Your booking has been approved', 'booking_approved').catch(err => console.error('Notification job error:', err));

    // Invalidate booking-related caches
    await deletePattern('owner-dashboard:*');
    await deletePattern('admin-dashboard');
    await deletePattern('platform-stats:*');

    res.json({ message: 'Booking approved', booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.rejectBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, owner: req.user._id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'pending') return res.status(400).json({ message: 'Booking cannot be rejected' });

    const previousStatus = booking.status;
    booking.status = 'rejected';
    await booking.save();

    // Create notification for renter about rejection (direct, since queue workers are disabled)
    try {
      const notification = new Notification({
        user: booking.renter,
        from: req.user._id,
        title: 'Booking Rejected',
        message: `Your booking request has been rejected by the owner`,
        type: 'booking',
        link: `/bookings/${booking._id}`,
        isRead: false
      });
      await notification.save();
    } catch (notifErr) {
      console.error('Failed to create notification:', notifErr.message);
    }

    // Add booking jobs to queue (background processing)
    addStatusUpdateJob(booking._id, 'rejected', previousStatus).catch(err => console.error('Status update job error:', err));
    addAvailabilityUpdateJob(booking._id, booking.car, true).catch(err => console.error('Availability update job error:', err));
    addNotificationCreationJob(booking._id, booking.renter, 'Your booking has been rejected', 'booking_rejected').catch(err => console.error('Notification job error:', err));

    // Invalidate booking-related caches
    await deletePattern('owner-dashboard:*');
    await deletePattern('admin-dashboard');
    await deletePattern('platform-stats:*');

    res.json({ message: 'Booking rejected', booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('renter', 'name email')
      .populate('car', 'name brand images')
      .sort({ createdAt: -1 })
      .lean();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    const previousStatus = booking.status;
    const updatedBooking = await Booking.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!updatedBooking) return res.status(404).json({ message: 'Booking not found' });

    // Add booking jobs to queue (background processing)
    addStatusUpdateJob(booking._id, req.body.status, previousStatus).catch(err => console.error('Status update job error:', err));
    addNotificationCreationJob(booking._id, booking.renter, `Your booking status changed to ${req.body.status}`, 'booking_status_update').catch(err => console.error('Notification job error:', err));

    // Invalidate booking-related caches
    await deletePattern('owner-dashboard:*');
    await deletePattern('admin-dashboard');
    await deletePattern('platform-stats:*');

    res.json(updatedBooking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const { reason, comment } = req.body;
    const booking = await Booking.findOne({ _id: req.params.id, renter: req.user._id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (['cancelled', 'rejected', 'completed'].includes(booking.status)) {
      return res.status(400).json({ message: 'Booking cannot be cancelled' });
    }

    const now = new Date();
    const pickup = new Date(booking.pickupDate);
    const hoursUntilPickup = (pickup - now) / (1000 * 60 * 60);
    const tripStarted = booking.status === 'active' || now >= pickup;

    // Refund calculation rules
    let refundAmount = 0;
    let refundPct = 0;
    if (tripStarted) {
      refundPct = 0; // No refund if trip started
    } else if (hoursUntilPickup > 24) {
      refundPct = 100; // Full refund if > 24h before pickup
    } else {
      refundPct = 50; // 50% refund if within 24h
    }
    refundAmount = Math.round((booking.totalAmount * refundPct) / 100);

    const previousStatus = booking.status;
    booking.status = 'cancelled';
    booking.cancelledAt = now;
    booking.cancellationReason = reason || 'other';
    booking.cancellationComment = comment || '';
    booking.refundAmount = refundAmount;

    // Process refund status
    if (booking.paymentStatus === 'paid') {
      if (refundAmount > 0) {
        booking.refundStatus = 'processed';
        booking.paymentStatus = 'refunded';
      } else {
        booking.refundStatus = 'rejected';
      }
    } else {
      booking.refundStatus = 'none';
    }

    await booking.save();

    // Create direct notifications for cancellation
    try {
      const renterMsg = refundAmount > 0
        ? `Your booking has been cancelled. Refund of ₹${refundAmount} (${refundPct}%) has been initiated.`
        : 'Your booking has been cancelled. No refund applicable as per cancellation policy.';
      const renterNotification = new Notification({
        user: booking.renter,
        from: req.user._id,
        title: 'Booking Cancelled',
        message: renterMsg,
        type: 'booking',
        link: `/bookings/${booking._id}`,
        isRead: false
      });
      await renterNotification.save();

      const ownerNotification = new Notification({
        user: booking.owner,
        from: req.user._id,
        title: 'Booking Cancelled',
        message: `A booking has been cancelled by the renter. Reason: ${reason || 'Not specified'}`,
        type: 'booking',
        link: `/owner/bookings`,
        isRead: false
      });
      await ownerNotification.save();

      // Notify admin about refund if applicable
      if (refundAmount > 0) {
        const adminUsers = await User.find({ role: 'admin' }).select('_id');
        for (const admin of adminUsers) {
          await new Notification({
            user: admin._id,
            from: req.user._id,
            title: 'New Refund Request',
            message: `Refund of ₹${refundAmount} for booking #${booking._id.toString().slice(-6)}`,
            type: 'payment',
            link: `/admin`,
            isRead: false
          }).save();
        }
      }
    } catch (notifErr) {
      console.error('Failed to create cancellation notification:', notifErr.message);
    }

    // Add booking jobs to queue (background processing)
    addStatusUpdateJob(booking._id, 'cancelled', previousStatus).catch(err => console.error('Status update job error:', err));
    addAvailabilityUpdateJob(booking._id, booking.car, true).catch(err => console.error('Availability update job error:', err));

    // Invalidate booking-related caches
    await deletePattern('owner-dashboard:*');
    await deletePattern('admin-dashboard');
    await deletePattern('platform-stats:*');

    res.json({
      message: 'Booking cancelled successfully',
      booking,
      refundAmount,
      refundPercentage: refundPct,
      refundStatus: booking.refundStatus
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.refundBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    // Only owner or admin can initiate refund
    if (booking.owner._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to refund' });
    }
    
    if (booking.paymentStatus !== 'paid') {
      return res.status(400).json({ message: 'Booking must be paid to refund' });
    }
    
    if (booking.paymentStatus === 'refunded') {
      return res.status(400).json({ message: 'Booking already refunded' });
    }
    
    // Mark as refunded
    booking.paymentStatus = 'refunded';
    booking.status = 'cancelled';
    await booking.save();

    // Create direct notification for refund (queue workers are disabled)
    try {
      const renterNotification = new Notification({
        user: booking.renter,
        from: req.user._id,
        title: 'Refund Processed',
        message: `Your booking has been cancelled and ₹${booking.totalAmount} has been refunded`,
        type: 'payment',
        link: `/bookings/${booking._id}`,
        isRead: false
      });
      await renterNotification.save();
    } catch (notifErr) {
      console.error('Failed to create refund notification:', notifErr.message);
    }
    
    // Notify renter about refund
    addNotificationCreationJob(booking._id, booking.renter, `Your booking has been cancelled and ₹${booking.totalAmount} has been refunded`, 'refund_processed').catch(err => console.error('Notification job error:', err));

    // Invalidate booking-related caches
    await deletePattern('owner-dashboard:*');
    await deletePattern('admin-dashboard');
    await deletePattern('platform-stats:*');

    res.json({ message: 'Refund processed successfully', booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin: Get all refunds with pagination/filtering
exports.getRefunds = async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 20 } = req.query;
    const filter = { status: 'cancelled' };
    if (status !== 'all') filter.refundStatus = status;

    const refunds = await Booking.find(filter)
      .populate('renter', 'name email phone')
      .populate('owner', 'name email')
      .populate('car', 'name brand')
      .sort({ cancelledAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Booking.countDocuments(filter);
    const totalRefundAmount = await Booking.aggregate([
      { $match: filter },
      { $group: { _id: null, total: { $sum: '$refundAmount' } } }
    ]);

    res.json({
      refunds,
      total,
      totalRefundAmount: totalRefundAmount[0]?.total || 0,
      page: Number(page),
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Renter: Get trip history with statistics
exports.getTripHistory = async (req, res) => {
  try {
    const bookings = await Booking.find({ renter: req.user._id, status: { $in: ['completed', 'cancelled', 'active'] } })
      .populate('car', 'name brand images vehicleType pricePerDay')
      .populate('owner', 'name email')
      .sort({ pickupDate: -1 })
      .lean();

    // Calculate statistics
    const completed = bookings.filter(b => b.status === 'completed');
    const cancelled = bookings.filter(b => b.status === 'cancelled');
    const totalSpent = completed.reduce((s, b) => s + (b.totalAmount || 0), 0);
    const totalTrips = completed.length;

    // Vehicle type frequency
    const vehicleTypeCounts = {};
    completed.forEach(b => {
      const type = b.car?.vehicleType || 'Unknown';
      vehicleTypeCounts[type] = (vehicleTypeCounts[type] || 0) + 1;
    });
    const favoriteVehicleType = Object.entries(vehicleTypeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    // Monthly spending
    const monthlySpending = {};
    completed.forEach(b => {
      const month = new Date(b.pickupDate).toLocaleString('en-US', { month: 'short', year: 'numeric' });
      monthlySpending[month] = (monthlySpending[month] || 0) + (b.totalAmount || 0);
    });

    // Booking trend (trips per month)
    const bookingTrend = {};
    completed.forEach(b => {
      const month = new Date(b.pickupDate).toLocaleString('en-US', { month: 'short', year: 'numeric' });
      bookingTrend[month] = (bookingTrend[month] || 0) + 1;
    });

    res.json({
      trips: bookings,
      stats: {
        totalTrips,
        totalSpent,
        cancelledTrips: cancelled.length,
        favoriteVehicleType,
        totalDistanceKm: totalTrips * 150, // estimated average per trip
      },
      monthlySpending: Object.entries(monthlySpending).map(([month, amount]) => ({ month, amount })),
      bookingTrend: Object.entries(bookingTrend).map(([month, trips]) => ({ month, trips })),
      vehicleTypeDistribution: Object.entries(vehicleTypeCounts).map(([type, count]) => ({ type, count })),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin: Get cancellation analytics
exports.getCancellationAnalytics = async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const totalCancellations = await Booking.countDocuments({ status: 'cancelled' });
    const recentCancellations = await Booking.countDocuments({ status: 'cancelled', cancelledAt: { $gte: thirtyDaysAgo } });
    const totalRefundAmount = await Booking.aggregate([
      { $match: { status: 'cancelled' } },
      { $group: { _id: null, total: { $sum: '$refundAmount' } } }
    ]);

    // Cancellation reasons breakdown
    const reasonBreakdown = await Booking.aggregate([
      { $match: { status: 'cancelled', cancellationReason: { $exists: true } } },
      { $group: { _id: '$cancellationReason', count: { $sum: 1 } } }
    ]);

    // Refund status breakdown
    const refundStatusBreakdown = await Booking.aggregate([
      { $match: { status: 'cancelled' } },
      { $group: { _id: '$refundStatus', count: { $sum: 1 }, amount: { $sum: '$refundAmount' } } }
    ]);

    res.json({
      totalCancellations,
      recentCancellations,
      totalRefundAmount: totalRefundAmount[0]?.total || 0,
      reasonBreakdown: reasonBreakdown.reduce((acc, r) => { acc[r._id] = r.count; return acc; }, {}),
      refundStatusBreakdown: refundStatusBreakdown.reduce((acc, r) => { acc[r._id] = { count: r.count, amount: r.amount }; return acc; }, {})
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
