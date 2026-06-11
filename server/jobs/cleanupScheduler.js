const cron = require('node-cron');
const {
  bookingCleanupService,
  notificationCleanupService,
  vehicleCleanupService,
  otpCleanupService,
  sessionCleanupService,
  ticketCleanupService,
  redisCleanupService,
  orphanImageCleanupService,
  analyticsArchivalService
} = require('../services/garbageCollector');
const {
  addBookingCleanupJob,
  addOTPCleanupJob,
  addNotificationCleanupJob,
  addVehicleCleanupJob,
  addSessionCleanupJob,
  addTicketCleanupJob,
  addRedisCleanupJob,
  addOrphanImageCleanupJob,
  addAnalyticsArchivalJob
} = require('../queues/cleanupQueue');

/**
 * Cleanup Scheduler
 * Manages all garbage collection cron jobs
 * 
 * Schedule:
 * - Booking Cleanup: Every 5 minutes
 * - OTP Cleanup: Every hour
 * - Session Cleanup: Every 6 hours
 * - Redis Cleanup: Every hour
 * - Notification Cleanup: Daily at 2 AM
 * - Vehicle Cleanup: Daily at 3 AM
 * - Ticket Cleanup: Weekly on Sunday at 4 AM
 * - Orphan Image Cleanup: Weekly on Sunday at 5 AM
 * - Analytics Archival: Monthly on 1st at 6 AM
 */

class CleanupScheduler {
  constructor() {
    this.tasks = [];
    this.isRunning = false;
  }

  /**
   * Start all scheduled cleanup jobs
   */
  start() {
    if (this.isRunning) {
      console.log('Cleanup scheduler already running');
      return;
    }

    console.log('🗑️  Starting Garbage Collection Scheduler...');

    // Booking Cleanup - Every 5 minutes
    this.scheduleTask(
      'Booking Cleanup',
      '*/5 * * * *',
      bookingCleanupService
    );

    // OTP Cleanup - Every hour
    this.scheduleTask(
      'OTP Cleanup',
      '0 * * * *',
      otpCleanupService
    );

    // Session Cleanup - Every 6 hours
    this.scheduleTask(
      'Session Cleanup',
      '0 */6 * * *',
      sessionCleanupService
    );

    // Redis Cleanup - Every hour
    this.scheduleTask(
      'Redis Cleanup',
      '0 * * * *',
      redisCleanupService
    );

    // Notification Cleanup - Daily at 2 AM
    this.scheduleTask(
      'Notification Cleanup',
      '0 2 * * *',
      notificationCleanupService
    );

    // Vehicle Cleanup - Daily at 3 AM
    this.scheduleTask(
      'Vehicle Cleanup',
      '0 3 * * *',
      vehicleCleanupService
    );

    // Ticket Cleanup - Weekly on Sunday at 4 AM
    this.scheduleTask(
      'Ticket Cleanup',
      '0 4 * * 0',
      ticketCleanupService
    );

    // Orphan Image Cleanup - Weekly on Sunday at 5 AM
    this.scheduleTask(
      'Orphan Image Cleanup',
      '0 5 * * 0',
      orphanImageCleanupService
    );

    // Analytics Archival - Monthly on 1st at 6 AM
    this.scheduleTask(
      'Analytics Archival',
      '0 6 1 * *',
      analyticsArchivalService
    );

    this.isRunning = true;
    console.log(`✅ Cleanup scheduler started with ${this.tasks.length} scheduled tasks`);
  }

  /**
   * Schedule a cleanup task
   */
  scheduleTask(name, schedule, service) {
    try {
      const task = cron.schedule(schedule, async () => {
        console.log(`🔄 Enqueueing ${name} job to BullMQ...`);
        try {
          // Add job to cleanup queue instead of direct execution
          const jobMap = {
            'Booking Cleanup': addBookingCleanupJob,
            'OTP Cleanup': addOTPCleanupJob,
            'Session Cleanup': addSessionCleanupJob,
            'Redis Cleanup': addRedisCleanupJob,
            'Notification Cleanup': addNotificationCleanupJob,
            'Vehicle Cleanup': addVehicleCleanupJob,
            'Ticket Cleanup': addTicketCleanupJob,
            'Orphan Image Cleanup': addOrphanImageCleanupJob,
            'Analytics Archival': addAnalyticsArchivalJob
          };

          const addJob = jobMap[name];
          if (addJob) {
            await addJob();
            console.log(`✅ ${name} job enqueued successfully`);
          } else {
            // Fallback to direct execution for unknown tasks
            console.warn(`⚠️  Unknown task ${name}, falling back to direct execution`);
            await service.execute();
          }
        } catch (error) {
          console.error(`❌ ${name} job enqueue failed:`, error);
          // Fallback to direct execution if queue fails
          try {
            await service.execute();
            console.log(`✅ ${name} completed via fallback`);
          } catch (fallbackError) {
            console.error(`❌ ${name} fallback also failed:`, fallbackError);
          }
        }
      }, {
        scheduled: false
      });

      this.tasks.push({ name, schedule, task, service });
      console.log(`📅 Scheduled ${name}: ${schedule}`);
    } catch (error) {
      console.error(`❌ Failed to schedule ${name}:`, error);
    }
  }

  /**
   * Stop all scheduled tasks
   */
  stop() {
    console.log('🛑 Stopping Cleanup Scheduler...');
    
    this.tasks.forEach(({ name, task }) => {
      task.stop();
      console.log(`🛑 Stopped ${name}`);
    });

    this.tasks = [];
    this.isRunning = false;
    console.log('✅ Cleanup scheduler stopped');
  }

  /**
   * Run a specific cleanup service manually
   */
  async runService(serviceName) {
    const serviceMap = {
      'booking': bookingCleanupService,
      'notification': notificationCleanupService,
      'vehicle': vehicleCleanupService,
      'otp': otpCleanupService,
      'session': sessionCleanupService,
      'ticket': ticketCleanupService,
      'redis': redisCleanupService,
      'orphan-image': orphanImageCleanupService,
      'analytics': analyticsArchivalService
    };

    const jobMap = {
      'booking': addBookingCleanupJob,
      'notification': addNotificationCleanupJob,
      'vehicle': addVehicleCleanupJob,
      'otp': addOTPCleanupJob,
      'session': addSessionCleanupJob,
      'ticket': addTicketCleanupJob,
      'redis': addRedisCleanupJob,
      'orphan-image': addOrphanImageCleanupJob,
      'analytics': addAnalyticsArchivalJob
    };

    const service = serviceMap[serviceName];
    const addJob = jobMap[serviceName];
    
    if (!service || !addJob) {
      throw new Error(`Unknown service: ${serviceName}`);
    }

    console.log(`🔄 Enqueueing ${serviceName} cleanup job...`);
    await addJob();
    console.log(`✅ ${serviceName} cleanup job enqueued`);
  }

  /**
   * Run all cleanup services manually
   */
  async runAll() {
    console.log('🔄 Enqueueing all cleanup jobs to BullMQ...');
    const results = {};

    try {
      await addBookingCleanupJob();
      results.booking = { status: 'enqueued' };
      
      await addOTPCleanupJob();
      results.otp = { status: 'enqueued' };
      
      await addNotificationCleanupJob();
      results.notification = { status: 'enqueued' };
      
      await addVehicleCleanupJob();
      results.vehicle = { status: 'enqueued' };
      
      await addSessionCleanupJob();
      results.session = { status: 'enqueued' };
      
      await addTicketCleanupJob();
      results.ticket = { status: 'enqueued' };
      
      await addRedisCleanupJob();
      results.redis = { status: 'enqueued' };
      
      await addOrphanImageCleanupJob();
      results.orphanImage = { status: 'enqueued' };
      
      await addAnalyticsArchivalJob();
      results.analytics = { status: 'enqueued' };

      console.log('✅ All cleanup jobs enqueued successfully');
    } catch (error) {
      console.error('❌ Error enqueuing cleanup jobs:', error);
      throw error;
    }

    return results;
  }

  /**
   * Get scheduler status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      tasks: this.tasks.map(({ name, schedule }) => ({
        name,
        schedule
      }))
    };
  }
}

module.exports = new CleanupScheduler();
