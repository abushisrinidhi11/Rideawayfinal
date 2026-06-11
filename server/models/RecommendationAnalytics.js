const mongoose = require('mongoose');

const recommendationAnalyticsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recommendationType: { type: String, enum: ['personalized', 'similar', 'trending', 'recently_viewed'], required: true },
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Car' },
  position: { type: Number }, // position in returned list (1-indexed)
  clicked: { type: Boolean, default: false },
  booked: { type: Boolean, default: false },
  latencyMs: { type: Number }, // time from request start to response
  createdAt: { type: Date, default: Date.now }
});

// Indexes for fast aggregation
recommendationAnalyticsSchema.index({ userId: 1 });
recommendationAnalyticsSchema.index({ recommendationType: 1 });
recommendationAnalyticsSchema.index({ vehicleId: 1 });
recommendationAnalyticsSchema.index({ createdAt: -1 });

module.exports = mongoose.model('RecommendationAnalytics', recommendationAnalyticsSchema);
