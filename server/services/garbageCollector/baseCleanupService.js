const SystemCleanupLog = require('../../models/SystemCleanupLog');

/**
 * Base class for all cleanup services
 * Provides common logging and error handling functionality
 */
class BaseCleanupService {
  constructor(serviceName) {
    this.serviceName = serviceName;
  }

  /**
   * Log the start of a cleanup operation
   */
  async logStart() {
    try {
      const log = await SystemCleanupLog.create({
        serviceName: this.serviceName,
        startTime: new Date(),
        status: 'running'
      });
      return log._id;
    } catch (error) {
      console.error(`[${this.serviceName}] Failed to log start:`, error.message);
      return null;
    }
  }

  /**
   * Log the completion of a cleanup operation
   */
  async logEnd(logId, stats) {
    try {
      await SystemCleanupLog.findByIdAndUpdate(logId, {
        endTime: new Date(),
        recordsProcessed: stats.processed || 0,
        recordsDeleted: stats.deleted || 0,
        recordsArchived: stats.archived || 0,
        cacheEntriesRemoved: stats.cacheRemoved || 0,
        status: 'completed',
        metadata: stats.metadata || {}
      });
    } catch (error) {
      console.error(`[${this.serviceName}] Failed to log end:`, error.message);
    }
  }

  /**
   * Log an error during cleanup operation
   */
  async logError(logId, error) {
    try {
      await SystemCleanupLog.findByIdAndUpdate(logId, {
        endTime: new Date(),
        status: 'failed',
        error: error.message
      });
    } catch (logError) {
      console.error(`[${this.serviceName}] Failed to log error:`, logError.message);
    }
  }

  /**
   * Execute cleanup with logging
   */
  async execute() {
    const logId = await this.logStart();
    console.log(`[${this.serviceName}] Starting cleanup at ${new Date().toISOString()}`);

    try {
      const stats = await this.cleanup();
      await this.logEnd(logId, stats);
      
      console.log(`[${this.serviceName}] Cleanup completed:`, stats);
      return stats;
    } catch (error) {
      console.error(`[${this.serviceName}] Cleanup failed:`, error);
      await this.logError(logId, error);
      throw error;
    }
  }

  /**
   * Abstract method - must be implemented by subclasses
   */
  async cleanup() {
    throw new Error('cleanup() method must be implemented by subclass');
  }
}

module.exports = BaseCleanupService;
