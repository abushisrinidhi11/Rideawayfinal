const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Car = require('../models/Car');
const fs = require('fs');
const path = require('path');

dotenv.config();

async function updateCarImages() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Get uploaded image files
    const uploadDir = path.join(__dirname, '..', 'uploads');
    const uploadedFiles = fs.readdirSync(uploadDir).filter(f => f.startsWith('image-'));
    console.log(`Found ${uploadedFiles.length} uploaded image files`);

    // Get cars with placeholder images
    const cars = await Car.find({ 'images.url': { $regex: 'via.placeholder.com' } });
    console.log(`Found ${cars.length} cars with placeholder images`);

    if (cars.length === 0) {
      console.log('No cars with placeholder images found.');
      process.exit(0);
    }

    let updated = 0;
    for (const car of cars) {
      if (uploadedFiles.length > 0) {
        // Assign first available uploaded image
        const imageFile = uploadedFiles[updated % uploadedFiles.length];
        const imageUrl = `http://localhost:5000/uploads/${imageFile}`;
        
        car.images = [{
          url: imageUrl,
          category: 'Other',
          isCover: true,
          order: 0
        }];
        
        await car.save();
        updated++;
        console.log(`✅ Updated ${car.name} with image: ${imageFile}`);
      }
    }

    console.log(`\n✅ Updated ${updated} cars with real images.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Update failed:', error);
    process.exit(1);
  }
}

updateCarImages();
