const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Car = require('../models/Car');

dotenv.config();

async function checkImages() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const cars = await Car.find({ images: { $exists: true, $ne: [] } }).limit(5);
    console.log(`\nSample cars with images:\n`);

    for (const car of cars) {
      console.log(`Car: ${car.name}`);
      console.log(`Images count: ${car.images.length}`);
      console.log(`First image:`, JSON.stringify(car.images[0], null, 2));
      console.log('---');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Check failed:', error);
    process.exit(1);
  }
}

checkImages();
