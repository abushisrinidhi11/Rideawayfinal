const BaseCleanupService = require('./baseCleanupService');
const RefreshToken = require('../../models/RefreshToken');
const ChatSession = require('../../models/ChatSession');

/**
 * Cleanup expired sessions and refresh tokens
 * - Deletes expired refresh tokens
 * - Deletes revoked refresh tokens
 * - Deletes inactive chat sessions (older than 7 days)
 * - Runs every 6 hours
 */
class SessionCleanupService extends BaseCleanupService {
  constructor() {
    super('SessionCleanupService');
    this.chatSessionRetentionDays = 7;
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
      const chatSessionThreshold = new Date(Date.now() - this.chatSessionRetentionDays * 24 * 60 * 60 * 1000);

      // Cleanup expired refresh tokens
      const expiredTokens = await RefreshToken.find({
        expiresAt: { $lt: now }
      }).lean();

      // Cleanup revoked refresh tokens
      const revokedTokens = await RefreshToken.find({
        revoked: true
      }).lean();

      // Cleanup inactive chat sessions
      const inactiveSessions = await ChatSession.find({
        lastActivity: { $lt: chatSessionThreshold }
      }).lean();

      stats.processed = expiredTokens.length + revokedTokens.length + inactiveSessions.length;
      stats.metadata.expiredTokens = expiredTokens.length;
      stats.metadata.revokedTokens = revokedTokens.length;
      stats.metadata.inactiveSessions = inactiveSessions.length;

      if (stats.processed === 0) {
        console.log(`[${this.serviceName}] No expired sessions or tokens found`);
        return stats;
      }

      // Delete expired refresh tokens
      if (expiredTokens.length > 0) {
        const expiredIds = expiredTokens.map(t => t._id);
        const expiredDeleteResult = await RefreshToken.deleteMany({
          _id: { $in: expiredIds }
        });
        stats.deleted += expiredDeleteResult.deletedCount;
        console.log(`[${this.serviceName}] Deleted ${expiredDeleteResult.deletedCount} expired refresh tokens`);
      }

      // Delete revoked refresh tokens
      if (revokedTokens.length > 0) {
        const revokedIds = revokedTokens.map(t => t._id);
        const revokedDeleteResult = await RefreshToken.deleteMany({
          _id: { $in: revokedIds },
          expiresAt: { $gte: now } // Only delete revoked but not expired
        });
        stats.deleted += revokedDeleteResult.deletedCount;
        console.log(`[${this.serviceName}] Deleted ${revokedDeleteResult.deletedCount} revoked refresh tokens`);
      }

      // Delete inactive chat sessions
      if (inactiveSessions.length > 0) {
        const sessionIds = inactiveSessions.map(s => s._id);
        const sessionDeleteResult = await ChatSession.deleteMany({
          _id: { $in: sessionIds }
        });
        stats.deleted += sessionDeleteResult.deletedCount;
        console.log(`[${this.serviceName}] Deleted ${sessionDeleteResult.deletedCount} inactive chat sessions`);
      }

      stats.metadata.successRate = '100.00';
    } catch (error) {
      console.error(`[${this.serviceName}] Error during cleanup:`, error);
      throw error;
    }

    return stats;
  }
}

module.exports = new SessionCleanupService();
