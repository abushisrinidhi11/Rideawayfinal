const BaseCleanupService = require('./baseCleanupService');
const SupportTicket = require('../../models/SupportTicket');

/**
 * Cleanup resolved support tickets
 * - Deletes CLOSED tickets older than 180 days
 * - Runs weekly
 */
class TicketCleanupService extends BaseCleanupService {
  constructor() {
    super('TicketCleanupService');
    this.retentionDays = 180;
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
      
      // Find closed tickets older than retention threshold
      const oldTickets = await SupportTicket.find({
        status: 'closed',
        resolvedAt: { $lt: retentionThreshold }
      }).lean();

      stats.processed = oldTickets.length;
      stats.metadata.retentionThreshold = retentionThreshold.toISOString();

      if (oldTickets.length === 0) {
        console.log(`[${this.serviceName}] No old closed tickets found`);
        return stats;
      }

      // Delete old tickets in batches
      const batchSize = 500;
      for (let i = 0; i < oldTickets.length; i += batchSize) {
        const batch = oldTickets.slice(i, i + batchSize);
        const ticketIds = batch.map(t => t._id);
        
        const deleteResult = await SupportTicket.deleteMany({
          _id: { $in: ticketIds }
        });

        stats.deleted += deleteResult.deletedCount;
        console.log(`[${this.serviceName}] Deleted batch ${Math.floor(i / batchSize) + 1}: ${deleteResult.deletedCount} tickets`);
      }

      stats.metadata.successRate = ((stats.deleted / stats.processed) * 100).toFixed(2);
    } catch (error) {
      console.error(`[${this.serviceName}] Error during cleanup:`, error);
      throw error;
    }

    return stats;
  }
}

module.exports = new TicketCleanupService();
