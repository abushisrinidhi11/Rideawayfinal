const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  revoked: { type: Boolean, default: false },
  revokedAt: { type: Date },
  deviceInfo: {
    userAgent: { type: String },
    ipAddress: { type: String }
  }
}, { timestamps: true });

// Index for cleanup operations
refreshTokenSchema.index({ expiresAt: 1 });
refreshTokenSchema.index({ revoked: 1, revokedAt: 1 });
refreshTokenSchema.index({ user: 1, expiresAt: 1 });

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);
