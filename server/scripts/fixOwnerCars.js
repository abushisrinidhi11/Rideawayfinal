const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Car = require('../models/Car');

async function fixOwnerCars() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find the owner by email
    const owner = await User.findOne({ email: 'abushisrinidhi@gmail.com' });
    if (!owner) {
      console.error('Owner not found');
      process.exit(1);
    }
    console.log('Owner found:', owner._id, owner.email, owner.role);

    // Count cars assigned to this owner
    const carCount = await Car.countDocuments({ owner: owner._id });
    console.log('Cars currently assigned to this owner:', carCount);

    // Find all cars and their owners
    const allCars = await Car.find({}).select('name owner registrationNumber');
    console.log('\nAll cars in database:');
    allCars.forEach(car => {
      console.log(`- ${car.name} (${car.registrationNumber}) -> Owner: ${car.owner}`);
    });

    // Reassign all cars to this owner (for testing)
    const result = await Car.updateMany({}, { owner: owner._id });
    console.log(`\n✅ Reassigned ${result.modifiedCount} cars to ${owner.email}`);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixOwnerCars();
