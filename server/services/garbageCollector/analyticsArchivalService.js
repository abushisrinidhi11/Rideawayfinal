const BaseCleanupService = require('./baseCleanupService');
const LocationAnalytics = require('../../models/LocationAnalytics');
const mongoose = require('mongoose');

/**
 * Analytics data archival
 * - Moves records older than 1 year to analytics_archive collection
 * - Removes from primary collection
 * - Runs monthly
 */
class AnalyticsArchivalService extends BaseCleanupService {
  constructor() {
    super('AnalyticsArchivalService');
    this.retentionDays = 365;
  }

  async cleanup() {
    const stats = {
      processed: 0,
      deleted: 0,
      archived: 0,
      metadata: {}
    };

    try {
      // Calculate retention threshold
      const retentionThreshold = new Date(Date.now() - this.retentionDays * 24 * 60 * 60 * 1000);
      
      // Find old analytics records
      const oldRecords = await LocationAnalytics.find({
        createdAt: { $lt: retentionThreshold }
      }).lean();

      stats.processed = oldRecords.length;
      stats.metadata.retentionThreshold = retentionThreshold.toISOString();

      if (oldRecords.length === 0) {
        console.log(`[${this.serviceName}] No analytics records ready for archival`);
        return stats;
      }

      // Get or create archive collection
      const ArchiveModel = mongoose.model('LocationAnalyticsArchive', 
        LocationAnalytics.schema, 'location_analytics_archive');

      // Archive records in batches
      const batchSize = 100;
      for (let i = 0; i < oldRecords.length; i += batchSize) {
        const batch = oldRecords.slice(i, i + batchSize);
        
        // Insert into archive collection
        await ArchiveModel.insertMany(batch);
        
        // Delete from primary collection
        const recordIds = batch.map(r => r._id);
        const deleteResult = await LocationAnalytics.deleteMany({
          _id: { $in: recordIds }
        });

        stats.archived += batch.length;
        stats.deleted += deleteResult.deletedCount;
        
        console.log(`[${this.serviceName}] Archived batch ${Math.floor(i / batchSize) + 1}: ${batch.length} records`);
      }

      stats.metadata.successRate = ((stats.archived / stats.processed) * 100).toFixed(2);
    } catch (error) {
      console.error(`[${this.serviceName}] Error during cleanup:`, error);
      throw error;
    }

    return stats;
  }
}

module.exports = new AnalyticsArchivalService();
