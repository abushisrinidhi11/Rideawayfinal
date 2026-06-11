const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Car = require('../models/Car');

dotenv.config();

async function checkUserData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const email = process.argv[2] || 'sri@gmail.com';
    
    const user = await User.findOne({ email }).lean();
    if (!user) {
      console.log(`❌ User with email ${email} not found`);
      process.exit(1);
    }

    console.log(`\nUser: ${user.name} (${email})`);
    console.log(`Role: ${user.role}`);
    console.log(`User ID: ${user._id}`);

    const cars = await Car.find({ owner: user._id }).lean();
    console.log(`\nVehicles owned: ${cars.length}`);
    
    if (cars.length > 0) {
      cars.forEach((car, index) => {
        console.log(`\n${index + 1}. ${car.name}`);
        console.log(`   Brand: ${car.brand} ${car.model}`);
        console.log(`   Price: $${car.pricePerDay}/day`);
        console.log(`   Location: ${car.location}`);
        console.log(`   Images: ${car.images?.length || 0}`);
      });
    }

    console.log('\n✅ Your data is intact. Just login with the new password.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Check failed:', error);
    process.exit(1);
  }
}

checkUserData();
