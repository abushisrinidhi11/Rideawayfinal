const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  brand: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  registrationNumber: { type: String, default: '' },
  vehicleType: { type: String, enum: ['Sedan', 'SUV', 'Hatchback', 'Truck', 'Van', 'Luxury', 'Sports', 'Convertible', 'Pickup Truck', 'EV', 'Hybrid', 'Motorcycle'], default: 'Sedan' },
  pricePerDay: { type: Number, required: true },
  deposit: { type: Number, default: 0 },
  fuelType: { type: String, enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'Gasoline'], required: true },
  seats: { type: Number, required: true },
  transmission: { type: String, enum: ['Manual', 'Automatic'], required: true },
  
  // New Pricing & Specifications
  mileage: { type: Number }, // in km/l or km/kWh
  engineCapacity: { type: Number }, // in CC
  color: { type: String },
  
  // Location
  location: { type: String, required: true },
  pickupLocation: { type: String }, // Specific pickup address
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  
  // Vehicle Description
  description: { 
    type: String, 
    minlength: 20,
    maxlength: 1000 
  },
  
  // Features & Amenities
  features: [{ 
    type: String,
    enum: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats', 'Child Seat', 'Fast Charging', 'Dash Camera', 'Tyre Pressure Monitor', 'Hill Assist', 'Keyless Entry', 'Ventilated Seats', 'ADAS', 'Wireless Charging']
  }],
  customFeatures: [{ type: String }], // For custom features added by owner
  
  // Document Management - RC
  rcBookNumber: { type: String },
  rcUpload: { type: String },
  rcExpiryDate: { type: Date },
  
  // Document Management - Insurance
  insuranceStatus: { type: String, enum: ['Valid', 'Expired', 'Pending'], default: 'Pending' },
  insuranceNumber: { type: String },
  insuranceExpiryDate: { type: Date },
  insuranceUpload: { type: String },
  
  // Document Management - PUC
  pucStatus: { type: String, enum: ['Valid', 'Expired', 'Pending'], default: 'Pending' },
  pucExpiryDate: { type: Date },
  pucUpload: { type: String },
  
  // Additional Documents
  additionalDocuments: [{
    type: { type: String, enum: ['Driving Authorization', 'Fitness Certificate', 'Road Tax Receipt', 'Other'] },
    upload: { type: String },
    name: { type: String }
  }],
  
  // Availability Settings
  available: { type: Boolean, default: true },
  minRentalDuration: { type: Number, default: 1 }, // in days
  maxRentalDuration: { type: Number, default: 30 }, // in days
  advanceBookingWindow: { type: Number, default: 90 }, // in days
  instantBooking: { type: Boolean, default: false },
  ownerApprovalRequired: { type: Boolean, default: true },
  blackoutDates: [{ type: Date }], // Dates when vehicle is unavailable
  
  // Image Management
  images: [{
    url: { type: String, required: true },
    category: { 
      type: String, 
      enum: ['Front View', 'Rear View', 'Left Side View', 'Right Side View', 'Interior Dashboard', 'Seats', 'Engine', 'Trunk', 'Sunroof', 'Charging Port', 'Other'],
      default: 'Other'
    },
    isCover: { type: Boolean, default: false },
    order: { type: Number, default: 0 }
  }],
  
  // Status
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date }
}, { timestamps: true });

// Index for cleanup operations
carSchema.index({ isDeleted: 1, deletedAt: 1 });
carSchema.index({ owner: 1, isDeleted: 1 });

// Single-field indexes for performance
carSchema.index({ location: 1 });
carSchema.index({ brand: 1 });
carSchema.index({ vehicleType: 1 });
carSchema.index({ available: 1 });
carSchema.index({ owner: 1 });
carSchema.index({ pricePerDay: 1 });
carSchema.index({ createdAt: -1 });
carSchema.index({ fuelType: 1 });
carSchema.index({ transmission: 1 });
carSchema.index({ seats: 1 });
carSchema.index({ mileage: 1 });
carSchema.index({ color: 1 });
carSchema.index({ year: 1 });

// Compound indexes for common query patterns
carSchema.index({ location: 1, brand: 1, available: 1 });
carSchema.index({ location: 1, vehicleType: 1, available: 1 });
carSchema.index({ owner: 1, createdAt: -1 });
carSchema.index({ isActive: 1, available: 1, createdAt: -1 });
carSchema.index({ location: 1, pricePerDay: 1, available: 1 });
carSchema.index({ location: 1, fuelType: 1, available: 1 });
carSchema.index({ location: 1, transmission: 1, available: 1 });
carSchema.index({ location: 1, vehicleType: 1, fuelType: 1, available: 1 });

// Text search index for full-text search
carSchema.index({
  name: 'text',
  description: 'text',
  location: 'text',
  brand: 'text',
  model: 'text'
}, {
  weights: { name: 10, brand: 8, model: 6, description: 5, location: 3 },
  name: 'car_text_search'
});

// Geospatial index for radius searches
carSchema.index({ coordinates: '2dsphere' });

// Document expiry indexes for verification
carSchema.index({ rcExpiryDate: 1 });
carSchema.index({ insuranceExpiryDate: 1 });
carSchema.index({ pucExpiryDate: 1 });

module.exports = mongoose.model('Car', carSchema);
