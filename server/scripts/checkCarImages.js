const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const Car = require('../models/Car');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function checkCarImages() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const carId = process.argv[2] || '6a219ec367b0078856f18546';
    
    const car = await Car.findById(carId).lean();
    if (!car) {
      console.log(`❌ Car ${carId} not found`);
      process.exit(1);
    }

    console.log(`\nCar: ${car.name}`);
    console.log(`Images in DB: ${car.images?.length || 0}`);
    
    if (car.images) {
      car.images.forEach((img, i) => {
        console.log(`\n  Image ${i + 1}:`);
        console.log(`    URL: ${img.url}`);
        console.log(`    Category: ${img.category}`);
        console.log(`    isCover: ${img.isCover}`);
      });
    }

    // Check if files exist
    const uploadDir = path.join(__dirname, '..', 'uploads');
    console.log(`\n📁 Uploads directory: ${uploadDir}`);
    console.log(`Exists: ${fs.existsSync(uploadDir)}`);
    
    if (fs.existsSync(uploadDir)) {
      const files = fs.readdirSync(uploadDir);
      console.log(`Files in uploads: ${files.length}`);
      
      // Check specific files for this car
      if (car.images) {
        car.images.forEach((img, i) => {
          const filename = img.url.split('/').pop();
          const filepath = path.join(uploadDir, filename);
          console.log(`\n  Checking: ${filename}`);
          console.log(`    Exists: ${fs.existsSync(filepath)}`);
          if (fs.existsSync(filepath)) {
            const stats = fs.statSync(filepath);
            console.log(`    Size: ${stats.size} bytes`);
          }
        });
      }
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkCarImages();
