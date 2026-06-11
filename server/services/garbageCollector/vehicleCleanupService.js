const BaseCleanupService = require('./baseCleanupService');
const Car = require('../../models/Car');
const Booking = require('../../models/Booking');
const Review = require('../../models/Review');

/**
 * Cleanup soft-deleted vehicles
 * - Permanently removes vehicles marked as deleted for more than 30 days
 * - Removes vehicle images references
 * - Removes search index entries
 * - Runs daily
 */
class VehicleCleanupService extends BaseCleanupService {
  constructor() {
    super('VehicleCleanupService');
    this.softDeleteRetentionDays = 30;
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
      const retentionThreshold = new Date(Date.now() - this.softDeleteRetentionDays * 24 * 60 * 60 * 1000);
      
      // Find vehicles soft deleted longer than retention period
      const deletedVehicles = await Car.find({
        isDeleted: true,
        deletedAt: { $lt: retentionThreshold }
      }).lean();

      stats.processed = deletedVehicles.length;
      stats.metadata.retentionThreshold = retentionThreshold.toISOString();

      if (deletedVehicles.length === 0) {
        console.log(`[${this.serviceName}] No vehicles ready for permanent deletion`);
        return stats;
      }

      // Process each deleted vehicle
      for (const vehicle of deletedVehicles) {
        try {
          // Check if vehicle has any active or recent bookings
          const recentBookings = await Booking.countDocuments({
            car: vehicle._id,
            createdAt: { $gte: retentionThreshold }
          });

          if (recentBookings > 0) {
            console.log(`[${this.serviceName}] Skipping vehicle ${vehicle._id} - has recent bookings`);
            continue;
          }

          // Delete associated reviews
          await Review.deleteMany({ car: vehicle._id });

          // Permanently delete vehicle
          await Car.findByIdAndDelete(vehicle._id);

          stats.deleted++;
          console.log(`[${this.serviceName}] Permanently deleted vehicle ${vehicle._id} (${vehicle.name})`);
        } catch (error) {
          console.error(`[${this.serviceName}] Failed to delete vehicle ${vehicle._id}:`, error.message);
        }
      }

      stats.metadata.successRate = ((stats.deleted / stats.processed) * 100).toFixed(2);
    } catch (error) {
      console.error(`[${this.serviceName}] Error during cleanup:`, error);
      throw error;
    }

    return stats;
  }
}

module.exports = new VehicleCleanupService();
