const mongoose = require('mongoose');

const userPreferenceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

  preferredVehicleTypes: [{ type: String }],
  preferredBrands: [{ type: String }],
  averageBudget: { type: Number, default: 0 },
  budgetRange: {
    min: { type: Number, default: 0 },
    max: { type: Number, default: 0 }
  },
  preferredLocations: [{ type: String }],

  viewedVehicles: [{
    car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car' },
    count: { type: Number, default: 1 },
    lastViewed: { type: Date, default: Date.now }
  }],
  wishlistVehicles: [{
    car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car' },
    addedAt: { type: Date, default: Date.now }
  }],
  bookingHistory: [{
    car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car' },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    amount: { type: Number },
    bookedAt: { type: Date, default: Date.now }
  }],
  searchFilters: [{
    brand: { type: String },
    vehicleType: { type: String },
    location: { type: String },
    minPrice: { type: Number },
    maxPrice: { type: Number },
    searchedAt: { type: Date, default: Date.now }
  }],

  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

// Indexes for performance optimization
userPreferenceSchema.index({ user: 1 });
userPreferenceSchema.index({ lastUpdated: -1 });

module.exports = mongoose.model('UserPreference', userPreferenceSchema);
