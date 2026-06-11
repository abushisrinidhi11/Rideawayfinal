const BaseCleanupService = require('./baseCleanupService');
const Booking = require('../../models/Booking');
const Car = require('../../models/Car');

/**
 * Cleanup expired booking requests
 * - Cancels bookings with PENDING_PAYMENT status older than 30 minutes
 * - Releases vehicle availability
 * - Updates booking status to EXPIRED
 * - Runs every 5 minutes
 */
class BookingCleanupService extends BaseCleanupService {
  constructor() {
    super('BookingCleanupService');
    this.expirationMinutes = 30;
  }

  async cleanup() {
    const stats = {
      processed: 0,
      deleted: 0,
      archived: 0,
      metadata: {}
    };

    try {
      // Find pending payment bookings that have expired
      const expirationThreshold = new Date(Date.now() - this.expirationMinutes * 60 * 1000);
      
      const expiredBookings = await Booking.find({
        status: 'pending',
        paymentStatus: 'unpaid',
        createdAt: { $lt: expirationThreshold }
      }).lean();

      stats.processed = expiredBookings.length;
      stats.metadata.expirationThreshold = expirationThreshold.toISOString();

      if (expiredBookings.length === 0) {
        console.log(`[${this.serviceName}] No expired bookings found`);
        return stats;
      }

      // Process each expired booking
      for (const booking of expiredBookings) {
        try {
          // Update booking status to expired
          await Booking.findByIdAndUpdate(booking._id, {
            status: 'expired'
          });

          // Release vehicle availability
          await Car.findByIdAndUpdate(booking.car, {
            available: true
          });

          stats.deleted++;
          console.log(`[${this.serviceName}] Expired booking ${booking._id} for vehicle ${booking.car}`);
        } catch (error) {
          console.error(`[${this.serviceName}] Failed to process booking ${booking._id}:`, error.message);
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

module.exports = new BookingCleanupService();
