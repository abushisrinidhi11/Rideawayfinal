const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Car = require('../models/Car');

dotenv.config();

async function checkStringImages() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const cars = await Car.find({}).lean();
    console.log(`Total cars: ${cars.length}`);

    let stringImageCars = [];
    for (const car of cars) {
      if (car.images && car.images.length > 0) {
        const hasString = car.images.some(img => typeof img === 'string');
        if (hasString) {
          stringImageCars.push({ name: car.name, images: car.images });
        }
      }
    }

    console.log(`\nCars with string images: ${stringImageCars.length}`);
    if (stringImageCars.length > 0) {
      stringImageCars.forEach(car => {
        console.log(`- ${car.name}:`, car.images);
      });
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Check failed:', error);
    process.exit(1);
  }
}

checkStringImages();
