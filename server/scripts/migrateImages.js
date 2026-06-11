const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Car = require('../models/Car');

dotenv.config();

async function migrateImages() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const cars = await Car.find({ images: { $exists: true, $ne: [] } });
    console.log(`Found ${cars.length} cars with images`);

    let updated = 0;
    for (const car of cars) {
      const needsUpdate = car.images.some(img => typeof img === 'string');
      
      if (needsUpdate) {
        car.images = car.images.map((img, index) => {
          if (typeof img === 'string') {
            return { url: img, category: 'Other', isCover: index === 0, order: index };
          }
          return img;
        });
        await car.save();
        updated++;
        console.log(`✅ Migrated images for car: ${car.name}`);
      }
    }

    console.log(`\n✅ Migration complete. Updated ${updated} cars.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrateImages();
