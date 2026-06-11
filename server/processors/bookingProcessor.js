/**
 * Booking Processor
 * 
 * Handles heavy booking workflow logic
 * Processes booking confirmation, availability updates, status changes
 */

const Booking = require('../models/Booking');
const Car = require('../models/Car');
const Notification = require('../models/Notification');
const { getSocketIO } = require('../socket');
const { getNotificationQueue } = require('../queues/notificationQueue');

/**
 * Process booking job
 */
async function processBookingJob(job) {
  try {
    const { bookingId, renterId, ownerId, carId, available, status, previousStatus, userId, message, type, action } = job.data;
    
    console.log(`🚗 Processing booking ${action}: ${bookingId}`);
    
    let result;
    
    switch (action) {
      case 'confirmation':
        result = await processBookingConfirmation(bookingId, renterId, ownerId, carId);
        break;
      case 'availability-update':
        result = await processAvailabilityUpdate(bookingId, carId, available);
        break;
      case 'status-update':
        result = await processStatusUpdate(bookingId, status, previousStatus);
        break;
      case 'notification-creation':
        result = await processNotificationCreation(bookingId, userId, message, type);
        break;
      default:
        throw new Error(`Unknown booking action: ${action}`);
    }
    
    console.log(`✅ Booking ${action} processed successfully`);
    
    return result;
  } catch (error) {
    console.error('❌ Booking processing failed:', error);
    throw error;
  }
}

/**
 * Process booking confirmation
 */
async function processBookingConfirmation(bookingId, renterId, ownerId, carId) {
  // Get booking details
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new Error(`Booking not found: ${bookingId}`);
  }
  
  // Notify owner about new booking request
  const notificationQueue = getNotificationQueue();
  await notificationQueue.addOwnerNotificationJob(
    ownerId,
    `New booking request received`,
    'booking',
    `/bookings/${bookingId}`
  );
  
  return {
    success: true,
    bookingId,
    action: 'confirmation',
    notifiedOwner: ownerId,
  };
}

/**
 * Process availability update
 */
async function processAvailabilityUpdate(bookingId, carId, available) {
  // Update car availability
  const car = await Car.findByIdAndUpdate(
    carId,
    { available: available },
    { new: true }
  );
  
  if (!car) {
    throw new Error(`Car not found: ${carId}`);
  }
  
  // Notify relevant users about availability change
  const notificationQueue = getNotificationQueue();
  await notificationQueue.addBookingUpdateNotificationJob(
    car.owner,
    bookingId,
    available ? 'available' : 'unavailable',
    `Vehicle is now ${available ? 'available' : 'unavailable'}`
  );
  
  return {
    success: true,
    bookingId,
    carId,
    available,
    action: 'availability-update',
  };
}

/**
 * Process status update
 */
async function processStatusUpdate(bookingId, status, previousStatus) {
  // Update booking status
  const booking = await Booking.findByIdAndUpdate(
    bookingId,
    { status },
    { new: true }
  );
  
  if (!booking) {
    throw new Error(`Booking not found: ${bookingId}`);
  }
  
  // Create notifications for both parties
  const notificationQueue = getNotificationQueue();
  
  // Notify renter
  await notificationQueue.addBookingUpdateNotificationJob(
    booking.renter,
    bookingId,
    status,
    `Your booking status changed from ${previousStatus} to ${status}`
  );
  
  // Notify owner
  await notificationQueue.addBookingUpdateNotificationJob(
    booking.owner,
    bookingId,
    status,
    `Booking status changed from ${previousStatus} to ${status}`
  );
  
  // Trigger Socket.IO event for real-time updates
  const io = getSocketIO();
  if (io) {
    io.emit(`booking-${bookingId}-status`, {
      bookingId,
      status,
      previousStatus,
    });
  }
  
  return {
    success: true,
    bookingId,
    status,
    previousStatus,
    action: 'status-update',
  };
}

/**
 * Process notification creation
 */
async function processNotificationCreation(bookingId, userId, message, type) {
  // Create notification
  const notification = await Notification.create({
    user: userId,
    title: getBookingNotificationTitle(type),
    message: message,
    type: type,
    link: `/bookings/${bookingId}`,
    isRead: false,
  });
  
  // Trigger Socket.IO event
  const io = getSocketIO();
  if (io) {
    io.to(userId.toString()).emit('new-notification', {
      notification: {
        id: notification._id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        link: notification.link,
        isRead: notification.isRead,
        createdAt: notification.createdAt,
      }
    });
  }
  
  return {
    success: true,
    bookingId,
    userId,
    notificationId: notification._id,
    action: 'notification-creation',
  };
}

/**
 * Get notification title for booking events
 */
function getBookingNotificationTitle(type) {
  const titles = {
    'booking': 'Booking Update',
    'booking-approved': 'Booking Approved',
    'booking-rejected': 'Booking Rejected',
    'booking-cancelled': 'Booking Cancelled',
  };
  
  return titles[type] || 'Booking Update';
}

module.exports = {
  processBookingJob,
};