const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  timestamp: { type: Date, default: Date.now }
});

const chatSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: String, required: true, unique: true },
  messages: [chatMessageSchema],
  context: {
    page: { type: String, default: '' },
    carId: { type: String, default: '' },
    userRole: { type: String, default: 'renter' }
  },
  lastActivity: { type: Date, default: Date.now }
}, { timestamps: true });

// Index for cleanup operations
chatSessionSchema.index({ lastActivity: 1 });
chatSessionSchema.index({ user: 1, lastActivity: -1 });

module.exports = mongoose.model('ChatSession', chatSessionSchema);
