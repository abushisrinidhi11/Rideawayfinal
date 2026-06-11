// server/models/UserBehavior.js
const mongoose = require('mongoose');

const userBehaviorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  actionType: { type: String, enum: ['view', 'wishlist', 'booking_created', 'booking_completed', 'search_click', 'search_query', 'review_submitted'], required: true },
  timestamp: { type: Date, default: Date.now },
  metadata: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

// Indexes for fast lookups
userBehaviorSchema.index({ userId: 1 });
userBehaviorSchema.index({ vehicleId: 1 });
userBehaviorSchema.index({ actionType: 1 });
userBehaviorSchema.index({ timestamp: -1 });

module.exports = mongoose.model('UserBehavior', userBehaviorSchema);
