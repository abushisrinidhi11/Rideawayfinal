const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const https = require('https');
const Car = require('../models/Car');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const uploadDir = path.join(__dirname, '..', 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        const fileStream = fs.createWriteStream(filepath);
        response.pipe(fileStream);
        fileStream.on('finish', () => {
          fileStream.close();
          resolve(filepath);
        });
      } else if (response.statusCode === 301 || response.statusCode === 302) {
        // Follow redirect
        https.get(response.headers.location, (redirectResponse) => {
          if (redirectResponse.statusCode === 200) {
            const fileStream = fs.createWriteStream(filepath);
            redirectResponse.pipe(fileStream);
            fileStream.on('finish', () => {
              fileStream.close();
              resolve(filepath);
            });
          } else {
            reject(new Error(`Failed to download: ${redirectResponse.statusCode}`));
          }
        }).on('error', reject);
      } else {
        reject(new Error(`Failed to download: ${response.statusCode}`));
      }
    }).on('error', reject);
  });
}

async function downloadImages() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const cars = await Car.find({}).lean();
    console.log(`Found ${cars.length} cars`);

    let downloaded = 0;
    let skipped = 0;

    for (const car of cars) {
      if (!car.images || car.images.length === 0) {
        console.log(`⚠️ No images for ${car.name}`);
        continue;
      }

      const newImages = [];
      for (let i = 0; i < car.images.length; i++) {
        const img = car.images[i];
        const url = img.url;

        // Skip if already local
        if (url.includes('localhost') || url.includes('/uploads/')) {
          newImages.push(img);
          skipped++;
          continue;
        }

        try {
          const filename = `car-${car._id}-${i}.jpg`;
          const filepath = path.join(uploadDir, filename);
          
          console.log(`Downloading image for ${car.name}...`);
          await downloadImage(url, filepath);
          
          const localUrl = `http://localhost:5000/uploads/${filename}`;
          newImages.push({
            url: localUrl,
            category: img.category || 'Other',
            isCover: i === 0,
            order: i
          });
          
          downloaded++;
          console.log(`✅ Downloaded: ${filename}`);
        } catch (error) {
          console.error(`❌ Failed to download for ${car.name}:`, error.message);
          // Keep original URL if download fails
          newImages.push(img);
        }
      }

      // Update car with new images
      await Car.findByIdAndUpdate(car._id, { images: newImages });
    }

    console.log(`\n✅ Done! Downloaded: ${downloaded}, Skipped: ${skipped}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

downloadImages();
