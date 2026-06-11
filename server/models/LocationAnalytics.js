const mongoose = require('mongoose');

const locationAnalyticsSchema = new mongoose.Schema({
  locationName: { type: String, required: true, index: true },
  city: { type: String, required: true, index: true },
  latitude: { type: Number, default: null },
  longitude: { type: Number, default: null },

  // Activity counters
  searchCount: { type: Number, default: 0 },
  vehicleViews: { type: Number, default: 0 },
  wishlistCount: { type: Number, default: 0 },
  bookingRequests: { type: Number, default: 0 },
  completedBookings: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  cancellationCount: { type: Number, default: 0 },

  // Vehicle availability in this area
  totalVehicles: { type: Number, default: 0 },
  availableVehicles: { type: Number, default: 0 },

  // Computed scores
  demandScore: { type: Number, default: 0 },
  popularityScore: { type: Number, default: 0 },
  revenueScore: { type: Number, default: 0 },
  occupancyScore: { type: Number, default: 0 },

  // Category breakdown
  categoryDemand: {
    SUV: { type: Number, default: 0 },
    Sedan: { type: Number, default: 0 },
    Hatchback: { type: Number, default: 0 },
    Luxury: { type: Number, default: 0 },
    Electric: { type: Number, default: 0 },
    Sports: { type: Number, default: 0 },
    Convertible: { type: Number, default: 0 },
    Bike: { type: Number, default: 0 }
  },

  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

// Unique index on locationName + city
locationAnalyticsSchema.index({ locationName: 1, city: 1 }, { unique: true });

module.exports = mongoose.model('LocationAnalytics', locationAnalyticsSchema);
