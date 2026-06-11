const mongoose = require('mongoose');

const systemCleanupLogSchema = new mongoose.Schema({
  serviceName: { type: String, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date },
  recordsProcessed: { type: Number, default: 0 },
  recordsDeleted: { type: Number, default: 0 },
  recordsArchived: { type: Number, default: 0 },
  cacheEntriesRemoved: { type: Number, default: 0 },
  status: { type: String, enum: ['running', 'completed', 'failed'], default: 'running' },
  error: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

// Index for querying cleanup logs
systemCleanupLogSchema.index({ serviceName: 1, createdAt: -1 });
systemCleanupLogSchema.index({ status: 1, createdAt: -1 });
systemCleanupLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('SystemCleanupLog', systemCleanupLogSchema);
