/**
 * Queues Index
 * 
 * Exports all queue getter functions for BullMQ integration
 */

const { getEmailQueue } = require('./emailQueue');
const { getNotificationQueue } = require('./notificationQueue');
const { getBookingQueue } = require('./bookingQueue');
const { getPaymentQueue } = require('./paymentQueue');
const { getAnalyticsQueue } = require('./analyticsQueue');
const { getCleanupQueue } = require('./cleanupQueue');
const { getSagaQueue } = require('./sagaQueue');

module.exports = {
  getEmailQueue,
  getNotificationQueue,
  getBookingQueue,
  getPaymentQueue,
  getAnalyticsQueue,
  getCleanupQueue,
  getSagaQueue,
};
