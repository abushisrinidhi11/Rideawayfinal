/**
 * Queue Processing Service
 * Handles background processing of bookings, notifications, and tasks
 */

const { bookingQueue, notificationQueue, taskQueue } = require('../utils/dataStructures');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const logger = require('../utils/logger');

class QueueProcessor {
  constructor() {
    this.isRunning = false;
    this.processInterval = 5000; // Process every 5 seconds
    this.stats = {
      bookingsProcessed: 0,
      notificationsProcessed: 0,
      tasksProcessed: 0,
      errors: 0
    };
  }

  /**
   * Start the queue processor
   */
  start() {
    if (this.isRunning) {
      logger.warn('Queue processor is already running');
      return;
    }

    this.isRunning = true;
    logger.info('Queue processor started');

    // Process queues at regular intervals
    this.bookingInterval = setInterval(() => this.processBookings(), this.processInterval);
    this.notificationInterval = setInterval(() => this.processNotifications(), this.processInterval);
    this.taskInterval = setInterval(() => this.processTasks(), this.processInterval);

    // Log statistics every minute
    this.statsInterval = setInterval(() => this.logStats(), 60000);
  }

  /**
   * Stop the queue processor
   */
  stop() {
    if (!this.isRunning) {
      logger.warn('Queue processor is not running');
      return;
    }

    this.isRunning = false;
    clearInterval(this.bookingInterval);
    clearInterval(this.notificationInterval);
    clearInterval(this.taskInterval);
    clearInterval(this.statsInterval);

    logger.info('Queue processor stopped');
  }

  /**
   * Process urgent bookings
   */
  async processBookings() {
    try {
      let urgent;
      while ((urgent = bookingQueue.getNextUrgent())) {
        await this.handleUrgentBooking(urgent);
        this.stats.bookingsProcessed++;
      }
    } catch (error) {
      logger.error('Error processing bookings:', error);
      this.stats.errors++;
    }
  }

  /**
   * Handle urgent booking
   * @param {object} booking - Booking object
   */
  async handleUrgentBooking(booking) {
    try {
      // Update booking status in database
      const updated = await Booking.findByIdAndUpdate(
        booking._id,
        { status: 'urgent_processing' },
        { new: true }
      );

      if (!updated) {
        logger.warn(`Booking ${booking._id} not found in database`);
        return;
      }

      // Handle based on reason
      if (booking.paymentStatus === 'pending') {
        await this.handlePendingPayment(updated);
      } else if (booking.status === 'cancelled') {
        await this.handleCancellation(updated);
      }

      logger.info(`Processed urgent booking: ${booking._id}`);
    } catch (error) {
      logger.error(`Error handling urgent booking ${booking._id}:`, error);
      this.stats.errors++;
    }
  }

  /**
   * Handle pending payment
   * @param {object} booking - Booking object
   */
  async handlePendingPayment(booking) {
    try {
      // Send payment reminder notification
      const notification = {
        userId: booking.renter,
        type: 'payment',
        title: 'Payment Pending',
        message: `Your booking for ${booking.car} requires payment`,
        bookingId: booking._id,
        priority: 'high'
      };

      // Queue notification
      notificationQueue.addNotification(notification);

      logger.info(`Payment reminder queued for booking: ${booking._id}`);
    } catch (error) {
      logger.error(`Error handling pending payment for ${booking._id}:`, error);
      this.stats.errors++;
    }
  }

  /**
   * Handle cancellation
   * @param {object} booking - Booking object
   */
  async handleCancellation(booking) {
    try {
      // Process refund
      const refundAmount = booking.totalAmount * 0.8; // 80% refund

      // Update booking with refund info
      await Booking.findByIdAndUpdate(booking._id, {
        refundAmount,
        refundStatus: 'processed',
        status: 'cancelled'
      });

      // Queue notification
      const notification = {
        userId: booking.renter,
        type: 'payment',
        title: 'Refund Processed',
        message: `Refund of ₹${refundAmount} has been processed`,
        bookingId: booking._id,
        priority: 'high'
      };

      notificationQueue.addNotification(notification);

      logger.info(`Cancellation processed for booking: ${booking._id}`);
    } catch (error) {
      logger.error(`Error handling cancellation for ${booking._id}:`, error);
      this.stats.errors++;
    }
  }

  /**
   * Process notifications
   */
  async processNotifications() {
    try {
      let notification;
      let count = 0;
      const maxPerCycle = 10; // Process max 10 notifications per cycle

      while ((notification = notificationQueue.dequeue()) && count < maxPerCycle) {
        await this.handleNotification(notification);
        this.stats.notificationsProcessed++;
        count++;
      }
    } catch (error) {
      logger.error('Error processing notifications:', error);
      this.stats.errors++;
    }
  }

  /**
   * Handle individual notification
   * @param {object} notification - Notification object
   */
  async handleNotification(notification) {
    try {
      // Save notification to database
      const saved = await Notification.create({
        user: notification.userId,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        bookingId: notification.bookingId,
        read: false
      });

      // TODO: Send email/SMS based on notification type
      // await sendEmailNotification(notification);
      // await sendSMSNotification(notification);

      logger.info(`Notification processed: ${saved._id}`);
    } catch (error) {
      logger.error('Error handling notification:', error);
      this.stats.errors++;
    }
  }

  /**
   * Process background tasks
   */
  async processTasks() {
    try {
      let task;
      let count = 0;
      const maxPerCycle = 5; // Process max 5 tasks per cycle

      while ((task = taskQueue.getNextTask()) && count < maxPerCycle) {
        await this.handleTask(task);
        this.stats.tasksProcessed++;
        count++;
      }
    } catch (error) {
      logger.error('Error processing tasks:', error);
      this.stats.errors++;
    }
  }

  /**
   * Handle individual task
   * @param {object} task - Task object
   */
  async handleTask(task) {
    try {
      switch (task.type) {
        case 'payment_processing':
          await this.processPayment(task);
          break;
        case 'booking_confirmation':
          await this.sendBookingConfirmation(task);
          break;
        case 'email_notification':
          await this.sendEmail(task);
          break;
        case 'analytics':
          await this.updateAnalytics(task);
          break;
        case 'cleanup':
          await this.cleanup(task);
          break;
        default:
          logger.warn(`Unknown task type: ${task.type}`);
      }

      logger.info(`Task processed: ${task.type}`);
    } catch (error) {
      logger.error(`Error handling task ${task.type}:`, error);
      this.stats.errors++;
    }
  }

  /**
   * Process payment task
   * @param {object} task - Task object
   */
  async processPayment(task) {
    // TODO: Implement payment processing
    logger.info(`Processing payment for booking: ${task.data.bookingId}`);
  }

  /**
   * Send booking confirmation
   * @param {object} task - Task object
   */
  async sendBookingConfirmation(task) {
    // TODO: Implement booking confirmation email
    logger.info(`Sending booking confirmation for: ${task.data.bookingId}`);
  }

  /**
   * Send email
   * @param {object} task - Task object
   */
  async sendEmail(task) {
    // TODO: Implement email sending
    logger.info(`Sending email to: ${task.data.email}`);
  }

  /**
   * Update analytics
   * @param {object} task - Task object
   */
  async updateAnalytics(task) {
    // TODO: Implement analytics update
    logger.info('Updating analytics');
  }

  /**
   * Cleanup task
   * @param {object} task - Task object
   */
  async cleanup(task) {
    // TODO: Implement cleanup logic
    logger.info('Running cleanup task');
  }

  /**
   * Log queue statistics
   */
  logStats() {
    const cacheStats = require('../utils/dataStructures').userCache.getStats();
    
    logger.info('=== Queue Processor Statistics ===');
    logger.info(`Bookings processed: ${this.stats.bookingsProcessed}`);
    logger.info(`Notifications processed: ${this.stats.notificationsProcessed}`);
    logger.info(`Tasks processed: ${this.stats.tasksProcessed}`);
    logger.info(`Errors: ${this.stats.errors}`);
    logger.info(`Booking queue size: ${bookingQueue.size()}`);
    logger.info(`Notification queue size: ${notificationQueue.size()}`);
    logger.info(`Task queue size: ${taskQueue.size()}`);
    logger.info(`Cache utilization: ${cacheStats.utilizationPercent}%`);
    logger.info(`Cache hit rate: ${cacheStats.hitRate}%`);
    logger.info('==================================');
  }

  /**
   * Get current statistics
   * @returns {object} Statistics
   */
  getStats() {
    return {
      ...this.stats,
      bookingQueueSize: bookingQueue.size(),
      notificationQueueSize: notificationQueue.size(),
      taskQueueSize: taskQueue.size(),
      isRunning: this.isRunning
    };
  }

  /**
   * Reset statistics
   */
  resetStats() {
    this.stats = {
      bookingsProcessed: 0,
      notificationsProcessed: 0,
      tasksProcessed: 0,
      errors: 0
    };
  }
}

// Create singleton instance
const queueProcessor = new QueueProcessor();

module.exports = queueProcessor;
