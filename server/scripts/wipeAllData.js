const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Load .env from parent directory (server folder)
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Import all models
const User = require('../models/User');
const Car = require('../models/Car');
const Booking = require('../models/Booking');
const Wishlist = require('../models/Wishlist');
const Notification = require('../models/Notification');
const Review = require('../models/Review');
const Message = require('../models/Message');

async function wipeAllData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    console.log('\n🧹 Starting data wipe...\n');

    // 1. Delete all messages
    const messagesResult = await Message.deleteMany({});
    console.log(`✅ Deleted ${messagesResult.deletedCount} messages`);

    // 2. Delete all notifications
    const notificationsResult = await Notification.deleteMany({});
    console.log(`✅ Deleted ${notificationsResult.deletedCount} notifications`);

    // 3. Delete all reviews
    const reviewsResult = await Review.deleteMany({});
    console.log(`✅ Deleted ${reviewsResult.deletedCount} reviews`);

    // 4. Delete all wishlists
    const wishlistsResult = await Wishlist.deleteMany({});
    console.log(`✅ Deleted ${wishlistsResult.deletedCount} wishlists`);

    // 5. Delete all bookings
    const bookingsResult = await Booking.deleteMany({});
    console.log(`✅ Deleted ${bookingsResult.deletedCount} bookings`);

    // 6. Delete all cars
    const carsResult = await Car.deleteMany({});
    console.log(`✅ Deleted ${carsResult.deletedCount} cars/vehicles`);

    // 7. Delete all owner and renter accounts (keep admin)
    const usersResult = await User.deleteMany({ role: { $in: ['owner', 'renter'] } });
    console.log(`✅ Deleted ${usersResult.deletedCount} owner and renter accounts`);

    // 8. Check remaining users (should only be admin)
    const remainingUsers = await User.find({}).select('email name role').lean();
    console.log(`\n📊 Remaining users in system: ${remainingUsers.length}`);
    remainingUsers.forEach(u => {
      console.log(`   - ${u.name} (${u.email}) - ${u.role}`);
    });

    // 9. Clear uploaded images folder
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (fs.existsSync(uploadDir)) {
      const files = fs.readdirSync(uploadDir);
      let deletedFiles = 0;
      files.forEach(file => {
        if (file.startsWith('image-')) {
          fs.unlinkSync(path.join(uploadDir, file));
          deletedFiles++;
        }
      });
      console.log(`\n✅ Deleted ${deletedFiles} uploaded image files`);
    }

    // 10. Clear Redis cache if available
    try {
      const { deletePattern } = require('../services/cacheService');
      await deletePattern('*');
      console.log('✅ Cleared Redis cache');
    } catch (e) {
      console.log('⚠️ Redis cache not available or already cleared');
    }

    console.log('\n🎉 Data wipe complete!');
    console.log('System is now clean. Only admin account remains.');
    console.log('Ready for new account creation.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Wipe failed:', error);
    process.exit(1);
  }
}

wipeAllData();
