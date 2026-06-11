/**
 * Notification Processor
 * 
 * Handles actual notification processing logic
 * Saves notifications to database and triggers Socket.IO events
 */

const Notification = require('../models/Notification');
const { getSocketIO } = require('../socket');

/**
 * Process notification job
 */
async function processNotification(job) {
  try {
    const { userId, message, type, link, recipientType, bookingId, status, amount } = job.data;
    
    console.log(`🔔 Processing notification for ${recipientType} ${userId}`);
    
    // Save notification to database
    const notification = await Notification.create({
      user: userId,
      title: getTitle(type, message),
      message: message,
      type: type,
      link: link,
      isRead: false,
    });
    
    // Trigger Socket.IO event for real-time notification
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
      console.log(`🔔 Socket.IO event sent to user ${userId}`);
    }
    
    console.log(`✅ Notification processed successfully: ${notification._id}`);
    
    return {
      success: true,
      notificationId: notification._id,
      userId: userId,
      type: type,
    };
  } catch (error) {
    console.error('❌ Notification processing failed:', error);
    throw error;
  }
}

/**
 * Get notification title based on type
 */
function getTitle(type, message) {
  const titles = {
    'booking': 'Booking Update',
    'payment': 'Payment Update',
    'system': 'System Notification',
    'verification': 'Verification Update',
    'welcome': 'Welcome',
    'review': 'Review Notification',
  };
  
  return titles[type] || 'Notification';
}

module.exports = {
  processNotification,
};