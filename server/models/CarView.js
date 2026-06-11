const mongoose = require('mongoose');

const carViewSchema = new mongoose.Schema({
  car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ip: { type: String },
  viewedAt: { type: Date, default: Date.now }
}, { timestamps: true });

carViewSchema.index({ car: 1, viewedAt: -1 });

module.exports = mongoose.model('CarView', carViewSchema);
