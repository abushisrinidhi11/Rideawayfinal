const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true }
}, { timestamps: true });

// Indexes for performance optimization
reviewSchema.index({ car: 1, createdAt: -1 });
reviewSchema.index({ user: 1, car: 1 }, { unique: true }); // Prevent duplicate reviews
reviewSchema.index({ car: 1, rating: -1 }); // For top-rated cars queries

module.exports = mongoose.model('Review', reviewSchema);
