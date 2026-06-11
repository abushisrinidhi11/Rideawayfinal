const mongoose = require('mongoose');

const riskProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  riskScore: { type: Number, default: 50 },
  riskLevel: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },

  totalBookings: { type: Number, default: 0 },
  completedBookings: { type: Number, default: 0 },
  cancelledBookings: { type: Number, default: 0 },
  cancellationRate: { type: Number, default: 0 },

  accountAge: { type: Number, default: 0 }, // in days
  verificationStatus: { type: Boolean, default: false },

  paymentFailures: { type: Number, default: 0 },
  paymentSuccessRate: { type: Number, default: 100 },
  totalPayments: { type: Number, default: 0 },

  bookingFrequency: { type: Number, default: 0 }, // bookings per month
  suspiciousFlags: [{
    type: { type: String },
    description: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],

  lastCalculatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Indexes for performance optimization
riskProfileSchema.index({ riskLevel: 1, createdAt: -1 });
riskProfileSchema.index({ riskScore: -1 });
riskProfileSchema.index({ user: 1, riskLevel: 1 });

module.exports = mongoose.model('RiskProfile', riskProfileSchema);
