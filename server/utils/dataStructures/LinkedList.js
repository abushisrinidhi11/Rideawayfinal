/**
 * Doubly Linked List for Activity Feeds
 * Time Complexity: O(1) for insertion at head, O(n) for search
 * Space Complexity: O(n)
 */

class ActivityNode {
  constructor(activity) {
    this.activity = activity;
    this.timestamp = Date.now();
    this.prev = null;
    this.next = null;
  }
}

class ActivityFeed {
  constructor() {
    this.head = null;
    this.tail = null;
    this.size = 0;
    this.userActivities = new Map(); // userId -> Set of activity nodes
  }

  /**
   * Add activity to feed (at head - most recent)
   * @param {object} activity - Activity object
   */
  addActivity(activity) {
    const node = new ActivityNode(activity);

    if (this.head === null) {
      this.head = this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }

    this.size++;

    // Track user activities
    if (activity.userId) {
      if (!this.userActivities.has(activity.userId)) {
        this.userActivities.set(activity.userId, new Set());
      }
      this.userActivities.get(activity.userId).add(node);
    }
  }

  /**
   * Get recent activities
   * @param {number} limit - Number of activities to return
   * @returns {array} Recent activities
   */
  getRecent(limit = 20) {
    const activities = [];
    let current = this.head;
    let count = 0;

    while (current && count < limit) {
      activities.push({
        ...current.activity,
        timestamp: current.timestamp
      });
      current = current.next;
      count++;
    }

    return activities;
  }

  /**
   * Get user's activities
   * @param {string} userId - User ID
   * @param {number} limit - Number of activities
   * @returns {array} User's activities
   */
  getUserActivities(userId, limit = 20) {
    if (!this.userActivities.has(userId)) {
      return [];
    }

    const userNodes = Array.from(this.userActivities.get(userId));
    return userNodes
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit)
      .map(node => ({
        ...node.activity,
        timestamp: node.timestamp
      }));
  }

  /**
   * Get activities by type
   * @param {string} type - Activity type
   * @param {number} limit - Number of activities
   * @returns {array} Activities of type
   */
  getByType(type, limit = 20) {
    const activities = [];
    let current = this.head;
    let count = 0;

    while (current && count < limit) {
      if (current.activity.type === type) {
        activities.push({
          ...current.activity,
          timestamp: current.timestamp
        });
        count++;
      }
      current = current.next;
    }

    return activities;
  }

  /**
   * Get activities in time range
   * @param {number} startTime - Start timestamp
   * @param {number} endTime - End timestamp
   * @returns {array} Activities in range
   */
  getByTimeRange(startTime, endTime) {
    const activities = [];
    let current = this.head;

    while (current) {
      if (current.timestamp >= startTime && current.timestamp <= endTime) {
        activities.push({
          ...current.activity,
          timestamp: current.timestamp
        });
      }
      current = current.next;
    }

    return activities;
  }

  /**
   * Get activity statistics
   * @returns {object} Statistics
   */
  getStatistics() {
    const stats = {
      totalActivities: this.size,
      byType: {},
      byUser: {},
      recentActivity: null
    };

    let current = this.head;
    while (current) {
      // Count by type
      const type = current.activity.type || 'unknown';
      stats.byType[type] = (stats.byType[type] || 0) + 1;

      // Count by user
      const userId = current.activity.userId;
      if (userId) {
        stats.byUser[userId] = (stats.byUser[userId] || 0) + 1;
      }

      current = current.next;
    }

    if (this.head) {
      stats.recentActivity = {
        type: this.head.activity.type,
        timestamp: this.head.timestamp,
        ago: this._getTimeAgo(this.head.timestamp)
      };
    }

    return stats;
  }

  /**
   * Get activity feed for dashboard
   * @param {string} userId - User ID (optional)
   * @param {number} limit - Number of activities
   * @returns {array} Activity feed
   */
  getFeed(userId = null, limit = 20) {
    if (userId) {
      return this.getUserActivities(userId, limit);
    }
    return this.getRecent(limit);
  }

  /**
   * Remove old activities (older than days)
   * @param {number} days - Days to keep
   * @returns {number} Number of activities removed
   */
  removeOldActivities(days = 30) {
    const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
    let removed = 0;

    let current = this.tail;
    while (current && current.timestamp < cutoffTime) {
      const prev = current.prev;
      
      // Remove from user activities
      if (current.activity.userId) {
        this.userActivities.get(current.activity.userId).delete(current);
      }

      // Remove from list
      if (current.prev) {
        current.prev.next = current.next;
      } else {
        this.head = current.next;
      }

      if (current.next) {
        current.next.prev = current.prev;
      } else {
        this.tail = current.prev;
      }

      this.size--;
      removed++;
      current = prev;
    }

    return removed;
  }

  /**
   * Clear all activities
   */
  clear() {
    this.head = this.tail = null;
    this.size = 0;
    this.userActivities.clear();
  }

  /**
   * Get feed size
   * @returns {number} Number of activities
   */
  getSize() {
    return this.size;
  }

  // Private helper methods

  _getTimeAgo(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }
}

/**
 * Specialized Booking Activity Feed
 */
class BookingActivityFeed extends ActivityFeed {
  /**
   * Add booking activity
   * @param {string} userId - User ID
   * @param {string} vehicleId - Vehicle ID
   * @param {string} action - Action (created, confirmed, completed, cancelled)
   * @param {object} details - Additional details
   */
  addBookingActivity(userId, vehicleId, action, details = {}) {
    const activity = {
      userId,
      vehicleId,
      type: 'booking',
      action,
      details,
      description: this._getDescription(action, details)
    };

    this.addActivity(activity);
  }

  /**
   * Add review activity
   * @param {string} userId - User ID
   * @param {string} vehicleId - Vehicle ID
   * @param {number} rating - Rating
   * @param {string} comment - Review comment
   */
  addReviewActivity(userId, vehicleId, rating, comment) {
    const activity = {
      userId,
      vehicleId,
      type: 'review',
      action: 'created',
      details: { rating, comment },
      description: `Left a ${rating}⭐ review`
    };

    this.addActivity(activity);
  }

  /**
   * Add payment activity
   * @param {string} userId - User ID
   * @param {string} bookingId - Booking ID
   * @param {number} amount - Amount
   * @param {string} status - Payment status
   */
  addPaymentActivity(userId, bookingId, amount, status) {
    const activity = {
      userId,
      bookingId,
      type: 'payment',
      action: status,
      details: { amount, status },
      description: `Payment of ₹${amount} ${status}`
    };

    this.addActivity(activity);
  }

  /**
   * Get booking activities for vehicle
   * @param {string} vehicleId - Vehicle ID
   * @param {number} limit - Number of activities
   * @returns {array} Vehicle's booking activities
   */
  getVehicleActivities(vehicleId, limit = 20) {
    const activities = [];
    let current = this.head;
    let count = 0;

    while (current && count < limit) {
      if (current.activity.vehicleId === vehicleId) {
        activities.push({
          ...current.activity,
          timestamp: current.timestamp
        });
        count++;
      }
      current = current.next;
    }

    return activities;
  }

  /**
   * Get activity timeline
   * @param {number} limit - Number of activities
   * @returns {array} Activity timeline
   */
  getTimeline(limit = 50) {
    return this.getRecent(limit).map(activity => ({
      ...activity,
      timeAgo: this._getTimeAgo(activity.timestamp)
    }));
  }

  // Private helper methods

  _getDescription(action, details) {
    const descriptions = {
      'created': 'Booked a vehicle',
      'confirmed': 'Booking confirmed',
      'completed': 'Booking completed',
      'cancelled': 'Booking cancelled',
      'paid': 'Payment completed',
      'refunded': 'Refund processed'
    };

    return descriptions[action] || 'Activity';
  }
}

module.exports = {
  ActivityFeed,
  BookingActivityFeed
};
