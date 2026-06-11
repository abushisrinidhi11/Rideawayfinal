const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Car = require('../models/Car');

async function testCarApi() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Get first car
    const car = await Car.findOne({});
    if (!car) {
      console.log('No cars found');
      process.exit(1);
    }

    console.log('Car data structure:');
    console.log(JSON.stringify(car, null, 2));

    console.log('\nKey fields:');
    console.log('- name:', car.name);
    console.log('- brand:', car.brand);
    console.log('- model:', car.model);
    console.log('- year:', car.year);
    console.log('- pricePerDay:', car.pricePerDay);
    console.log('- images:', car.images);
    console.log('- features:', car.features);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testCarApi();
