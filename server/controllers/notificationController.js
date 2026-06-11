const Notification = require('../models/Notification');
const { addOwnerNotificationJob, addRenterNotificationJob, addAdminNotificationJob, addBookingUpdateNotificationJob, addPaymentUpdateNotificationJob } = require('../queues/notificationQueue');

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(200)
      .populate('from', 'name email')
      .lean();
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: 'Not found' });
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: 'All marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({ user: req.user._id, isRead: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Utility for other controllers to create notifications via queue
exports.createNotification = async (userId, title, message, type = 'system', link = '', recipientType = 'renter') => {
  try {
    // Add notification job to queue instead of direct creation
    // Socket.IO emission will happen inside the worker
    switch (recipientType) {
      case 'owner':
        await addOwnerNotificationJob(userId, message, type, link);
        break;
      case 'renter':
        await addRenterNotificationJob(userId, message, type, link);
        break;
      case 'admin':
        await addAdminNotificationJob(userId, message, type, link);
        break;
      default:
        await addRenterNotificationJob(userId, message, type, link);
    }
  } catch (err) {
    console.error('Notification queue job error:', err);
    // Fallback to direct creation if queue fails
    await Notification.create({ user: userId, title, message, type, link });
  }
};
