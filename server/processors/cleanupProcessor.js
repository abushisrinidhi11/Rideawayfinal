/**
 * Cleanup Processor
 * 
 * Handles cleanup operation logic
 * Integrates with existing garbage collection services
 * Executes cleanup operations asynchronously
 */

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

/**
 * Process cleanup job
 */
async function processCleanupJob(job) {
  try {
    const { action } = job.data;
    
    console.log(`🧹 Processing cleanup ${action}`);
    
    let result;
    
    switch (action) {
      case 'booking-cleanup':
        result = await bookingCleanupService.execute();
        break;
      case 'otp-cleanup':
        result = await otpCleanupService.execute();
        break;
      case 'notification-cleanup':
        result = await notificationCleanupService.execute();
        break;
      case 'vehicle-cleanup':
        result = await vehicleCleanupService.execute();
        break;
      case 'session-cleanup':
        result = await sessionCleanupService.execute();
        break;
      case 'ticket-cleanup':
        result = await ticketCleanupService.execute();
        break;
      case 'redis-cleanup':
        result = await redisCleanupService.execute();
        break;
      case 'orphan-image-cleanup':
        result = await orphanImageCleanupService.execute();
        break;
      case 'analytics-archival':
        result = await analyticsArchivalService.execute();
        break;
      default:
        throw new Error(`Unknown cleanup action: ${action}`);
    }
    
    console.log(`✅ Cleanup ${action} processed successfully`);
    
    return result;
  } catch (error) {
    console.error('❌ Cleanup processing failed:', error);
    throw error;
  }
}

module.exports = {
  processCleanupJob,
};