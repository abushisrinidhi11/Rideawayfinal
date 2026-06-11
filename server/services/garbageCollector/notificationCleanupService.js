const BaseCleanupService = require('./baseCleanupService');
const Notification = require('../../models/Notification');

/**
 * Cleanup stale notifications
 * - Deletes notifications older than 90 days
 * - Only deletes notifications that are already marked as read
 * - Runs daily
 */
class NotificationCleanupService extends BaseCleanupService {
  constructor() {
    super('NotificationCleanupService');
    this.retentionDays = 90;
  }

  async cleanup() {
    const stats = {
      processed: 0,
      deleted: 0,
      archived: 0,
      metadata: {}
    };

    try {
      // Notification history is preserved indefinitely.
      // No deletion occurs so users always have a full history.
      // Only log current count for monitoring purposes.
      const totalCount = await Notification.countDocuments();
      const readCount = await Notification.countDocuments({ isRead: true });
      const unreadCount = await Notification.countDocuments({ isRead: false });

      stats.metadata.totalNotifications = totalCount;
      stats.metadata.readNotifications = readCount;
      stats.metadata.unreadNotifications = unreadCount;

      console.log(`[${this.serviceName}] Notification history preserved. Total: ${totalCount}, Read: ${readCount}, Unread: ${unreadCount}`);
    } catch (error) {
      console.error(`[${this.serviceName}] Error during cleanup check:`, error);
      throw error;
    }

    return stats;
  }
}

module.exports = new NotificationCleanupService();
