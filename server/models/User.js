const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, default: '' },
  password: { type: String, required: true },
  role: { type: String, enum: ['renter', 'owner', 'admin'], default: 'renter' },
  avatar: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  verificationStatus: { type: String, enum: ['pending', 'approved', 'rejected', ''], default: '' },
  verificationDocuments: {
    license: { type: String, default: '' },
    aadhaar: { type: String, default: '' },
    rc: { type: String, default: '' }
  }
}, { timestamps: true });

// Indexes for performance optimization
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ role: 1, verificationStatus: 1 });

module.exports = mongoose.model('User', userSchema);
