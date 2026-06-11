const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const { deletePattern } = require('../services/cacheService');
const { addPaymentVerificationJob, addReceiptGenerationJob, addAnalyticsUpdateJob, addNotificationGenerationJob } = require('../queues/paymentQueue');
const { addPaymentSagaJob } = require('../queues/sagaQueue');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

exports.createOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId).populate('car');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.renter.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Unauthorized' });

    const options = {
      amount: booking.totalAmount * 100,
      currency: 'INR',
      receipt: `receipt_${bookingId}`
    };

    const order = await razorpay.orders.create(options);
    booking.razorpayOrderId = order.id;
    await booking.save();

    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');

    if (expectedSignature === razorpay_signature) {
      const booking = await Booking.findById(bookingId).populate('car');
      if (!booking) return res.status(404).json({ message: 'Booking not found' });

      // Create initial payment record
      const payment = await Payment.create({
        booking: bookingId,
        renter: req.user._id,
        amount: booking.totalAmount,
        transactionId: razorpay_payment_id,
        method: 'razorpay',
        status: 'pending',
        description: `Payment for booking ${bookingId}`
      });

      // Start Payment Saga instead of direct payment processing
      const sagaJob = await addPaymentSagaJob({
        bookingId,
        paymentId: payment._id,
        renterId: req.user._id,
        ownerId: booking.owner,
        vehicleId: booking.car,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature,
        amount: booking.totalAmount,
        pickupLocation: booking.pickupLocation
      });

      // Invalidate payment-related caches
      await deletePattern('admin-dashboard');
      await deletePattern('owner-dashboard:*');
      await deletePattern('admin-analytics');
      await deletePattern('platform-stats:*');

      res.status(202).json({ 
        message: 'Payment verification initiated via Saga',
        sagaJobId: sagaJob.id,
        status: 'processing'
      });
    } else {
      res.status(400).json({ message: 'Invalid signature' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Simulated Payment Endpoints
exports.simulatePayment = async (req, res) => {
  try {
    const { bookingId, method } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.renter.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Unauthorized' });
    if (booking.status !== 'approved') return res.status(400).json({ message: 'Booking must be approved before payment' });
    if (booking.paymentStatus === 'paid') return res.status(400).json({ message: 'Already paid' });

    const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const payment = await Payment.create({
      booking: bookingId,
      renter: req.user._id,
      amount: booking.totalAmount,
      method,
      transactionId,
      status: 'success',
      description: `Payment for booking ${bookingId}`
    });

    booking.paymentStatus = 'paid';
    booking.status = 'paid';
    booking.paymentMethod = method;
    await booking.save();

    // Add payment jobs to queue (background processing)
    addReceiptGenerationJob(booking._id, payment._id, req.user._id, booking.totalAmount).catch(err => console.error('Receipt generation job error:', err));
    addAnalyticsUpdateJob(booking._id, payment._id, req.user._id, booking.totalAmount, 'success').catch(err => console.error('Analytics update job error:', err));
    addNotificationGenerationJob(booking._id, req.user._id, 'success', booking.totalAmount).catch(err => console.error('Notification job error:', err));

    // Invalidate payment-related caches
    await deletePattern('admin-dashboard');
    await deletePattern('owner-dashboard:*');
    await deletePattern('admin-analytics');
    await deletePattern('platform-stats:*');

    res.json({ message: 'Payment successful', payment, booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ renter: req.user._id })
      .populate('booking', 'car status pickupDate returnDate')
      .sort({ createdAt: -1 })
      .lean();
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
