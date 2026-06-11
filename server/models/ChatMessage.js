const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  chat: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

chatMessageSchema.index({ chat: 1, createdAt: 1 });
chatMessageSchema.index({ chat: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
