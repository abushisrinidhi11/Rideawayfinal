const mongoose = require('mongoose');

const fraudAlertSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
  type: { type: String, required: true },
  description: { type: String, required: true },
  severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status: { type: String, enum: ['open', 'reviewed', 'resolved', 'false_positive'], default: 'open' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

fraudAlertSchema.index({ status: 1, severity: 1 });
fraudAlertSchema.index({ user: 1 });

// Additional indexes for fraud monitoring
fraudAlertSchema.index({ severity: 1, createdAt: -1 });
fraudAlertSchema.index({ status: 1, severity: 1, createdAt: -1 });
fraudAlertSchema.index({ user: 1, status: 1, createdAt: -1 });
fraudAlertSchema.index({ type: 1, status: 1 });

module.exports = mongoose.model('FraudAlert', fraudAlertSchema);
