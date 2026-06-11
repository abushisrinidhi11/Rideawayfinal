const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  renter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastMessage: {
    type: String,
    default: ''
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  },
  ownerUnreadCount: {
    type: Number,
    default: 0
  },
  renterUnreadCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Prevent duplicate chats between same owner and renter for same vehicle
chatSchema.index({ vehicle: 1, owner: 1, renter: 1 }, { unique: true });

module.exports = mongoose.model('Chat', chatSchema);
