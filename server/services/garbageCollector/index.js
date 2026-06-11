const bookingCleanupService = require('./bookingCleanupService');
const notificationCleanupService = require('./notificationCleanupService');
const vehicleCleanupService = require('./vehicleCleanupService');
const otpCleanupService = require('./otpCleanupService');
const sessionCleanupService = require('./sessionCleanupService');
const ticketCleanupService = require('./ticketCleanupService');
const redisCleanupService = require('./redisCleanupService');
const orphanImageCleanupService = require('./orphanImageCleanupService');
const analyticsArchivalService = require('./analyticsArchivalService');

module.exports = {
  bookingCleanupService,
  notificationCleanupService,
  vehicleCleanupService,
  otpCleanupService,
  sessionCleanupService,
  ticketCleanupService,
  redisCleanupService,
  orphanImageCleanupService,
  analyticsArchivalService
};
