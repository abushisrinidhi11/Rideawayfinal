const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  pickupLocation: { type: String, required: true },
  pickupDate: { type: Date, required: true },
  returnDate: { type: Date, required: true },
  days: { type: Number, required: true },
  rentalAmount: { type: Number, required: true },
  deposit: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  platformFee: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'paid', 'active', 'completed', 'cancelled', 'expired'], default: 'pending' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
  paymentMethod: { type: String, enum: ['upi', 'card', 'wallet', ''], default: '' },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  expiresAt: { type: Date },
  // Cancellation & Refund fields
  cancelledAt: { type: Date },
  cancellationReason: { type: String, enum: ['change_of_plans', 'found_another', 'price_issue', 'emergency', 'vehicle_issue', 'other'] },
  cancellationComment: { type: String },
  refundAmount: { type: Number, default: 0 },
  refundStatus: { type: String, enum: ['none', 'pending', 'processed', 'rejected'], default: 'none' }
}, { timestamps: true });

// Index for cleanup operations
bookingSchema.index({ status: 1, expiresAt: 1 });
bookingSchema.index({ paymentStatus: 1, createdAt: 1 });

// Single-field indexes for performance
bookingSchema.index({ renter: 1 });
bookingSchema.index({ owner: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ car: 1 });

// Compound indexes for common query patterns
bookingSchema.index({ renter: 1, status: 1, createdAt: -1 });
bookingSchema.index({ owner: 1, status: 1, createdAt: -1 });
bookingSchema.index({ car: 1, status: 1, pickupDate: 1, returnDate: 1 });
bookingSchema.index({ car: 1, status: 1, pickupDate: -1, returnDate: -1 });
bookingSchema.index({ paymentStatus: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
