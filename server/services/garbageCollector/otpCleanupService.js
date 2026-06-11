const BaseCleanupService = require('./baseCleanupService');
const OTP = require('../../models/OTP');

/**
 * Cleanup expired and used OTPs
 * - Deletes expired OTPs
 * - Deletes used OTPs
 * - Runs every hour
 */
class OTpCleanupService extends BaseCleanupService {
  constructor() {
    super('OTpCleanupService');
  }

  async cleanup() {
    const stats = {
      processed: 0,
      deleted: 0,
      archived: 0,
      metadata: {}
    };

    try {
      const now = new Date();
      
      // Find expired OTPs
      const expiredOTPs = await OTP.find({
        expiresAt: { $lt: now }
      }).lean();

      // Find used OTPs
      const usedOTPs = await OTP.find({
        isUsed: true
      }).lean();

      stats.processed = expiredOTPs.length + usedOTPs.length;
      stats.metadata.expiredCount = expiredOTPs.length;
      stats.metadata.usedCount = usedOTPs.length;

      if (stats.processed === 0) {
        console.log(`[${this.serviceName}] No expired or used OTPs found`);
        return stats;
      }

      // Delete expired OTPs
      if (expiredOTPs.length > 0) {
        const expiredIds = expiredOTPs.map(o => o._id);
        const expiredDeleteResult = await OTP.deleteMany({
          _id: { $in: expiredIds }
        });
        stats.deleted += expiredDeleteResult.deletedCount;
        console.log(`[${this.serviceName}] Deleted ${expiredDeleteResult.deletedCount} expired OTPs`);
      }

      // Delete used OTPs (excluding those already counted as expired)
      if (usedOTPs.length > 0) {
        const usedIds = usedOTPs.map(o => o._id);
        const usedDeleteResult = await OTP.deleteMany({
          _id: { $in: usedIds },
          expiresAt: { $gte: now } // Only delete used but not expired
        });
        stats.deleted += usedDeleteResult.deletedCount;
        console.log(`[${this.serviceName}] Deleted ${usedDeleteResult.deletedCount} used OTPs`);
      }

      stats.metadata.successRate = '100.00';
    } catch (error) {
      console.error(`[${this.serviceName}] Error during cleanup:`, error);
      throw error;
    }

    return stats;
  }
}

module.exports = new OTpCleanupService();
