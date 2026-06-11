const BaseCleanupService = require('./baseCleanupService');
const Car = require('../../models/Car');
const User = require('../../models/User');

/**
 * Cleanup orphan image references
 * - Finds images without associated vehicles
 * - Finds images without associated users
 * - Deletes orphan references from cloud storage
 * - Runs weekly
 */
class OrphanImageCleanupService extends BaseCleanupService {
  constructor() {
    super('OrphanImageCleanupService');
  }

  async cleanup() {
    const stats = {
      processed: 0,
      deleted: 0,
      archived: 0,
      metadata: {}
    };

    try {
      // Get all vehicle images
      const vehicles = await Car.find({}).select('images').lean();
      const vehicleImages = new Set();
      vehicles.forEach(v => {
        v.images.forEach(img => vehicleImages.add(img));
      });

      // Get all user avatars
      const users = await User.find({}).select('avatar').lean();
      const userAvatars = new Set();
      users.forEach(u => {
        if (u.avatar) userAvatars.add(u.avatar);
      });

      stats.metadata.vehicleImageCount = vehicleImages.size;
      stats.metadata.userAvatarCount = userAvatars.size;
      stats.processed = vehicleImages.size + userAvatars.size;

      // Note: This is a placeholder for orphan image cleanup
      // In production, you would:
      // 1. List all images from cloud storage (ImageKit, S3, etc.)
      // 2. Compare with database references
      // 3. Delete orphan images from cloud storage
      
      console.log(`[${this.serviceName}] Found ${vehicleImages.size} vehicle images in database`);
      console.log(`[${this.serviceName}] Found ${userAvatars.size} user avatars in database`);
      console.log(`[${this.serviceName}] Orphan image cleanup would require cloud storage integration`);
      
      stats.metadata.note = 'Cloud storage integration required for full implementation';
      
      // In production with ImageKit/S3:
      // const imageKit = require('../imageKitClient');
      // const allImages = await imageKit.listFiles();
      // const orphanImages = allImages.filter(img => 
      //   !vehicleImages.has(img.url) && !userAvatars.has(img.url)
      // );
      // for (const image of orphanImages) {
      //   await imageKit.deleteFile(image.fileId);
      //   stats.deleted++;
      // }
      
      console.log(`[${this.serviceName}] Orphan image cleanup completed (placeholder)`);
    } catch (error) {
      console.error(`[${this.serviceName}] Error during cleanup:`, error);
      throw error;
    }

    return stats;
  }
}

module.exports = new OrphanImageCleanupService();
