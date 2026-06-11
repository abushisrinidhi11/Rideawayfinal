const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  method: { type: String, enum: ['upi', 'card', 'wallet', 'pending', 'razorpay'], required: true },
  transactionId: { type: String, required: true },
  status: { type: String, enum: ['success', 'failed', 'pending'], default: 'success' },
  description: { type: String }
}, { timestamps: true });

// Indexes for performance optimization
paymentSchema.index({ transactionId: 1 }, { unique: true });
paymentSchema.index({ booking: 1 });
paymentSchema.index({ renter: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ renter: 1, status: 1, createdAt: -1 });
paymentSchema.index({ booking: 1, status: 1 });
paymentSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Payment', paymentSchema);
