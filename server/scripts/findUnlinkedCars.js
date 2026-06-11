const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Car = require('../models/Car');
const User = require('../models/User');

dotenv.config();

async function findUnlinkedCars() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const email = process.argv[2] || 'sri@gmail.com';
    
    const user = await User.findOne({ email }).lean();
    if (!user) {
      console.log(`❌ User with email ${email} not found`);
      process.exit(1);
    }

    console.log(`\nChecking for cars owned by ${user.name} (${email})...`);
    console.log(`User ID: ${user._id}`);

    // Find cars with this owner
    const ownedCars = await Car.find({ owner: user._id }).lean();
    console.log(`\nCars directly linked to this user: ${ownedCars.length}`);

    // Find all cars and check if any might belong to this user
    const allCars = await Car.find({}).lean();
    console.log(`Total cars in database: ${allCars.length}`);

    // Check if there are cars with no owner (orphaned)
    const orphanedCars = allCars.filter(c => !c.owner);
    console.log(`Orphaned cars (no owner): ${orphanedCars.length}`);

    if (orphanedCars.length > 0) {
      console.log('\nOrphaned cars found. Would you like to link them to your account?');
      orphanedCars.forEach((car, index) => {
        console.log(`${index + 1}. ${car.name} - ${car.brand} ${car.model}`);
      });
    }

    // Show recent cars that might be the user's
    console.log('\nRecent cars in database:');
    allCars.slice(0, 10).forEach((car, index) => {
      console.log(`${index + 1}. ${car.name} - Owner: ${car.owner || 'None'}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Check failed:', error);
    process.exit(1);
  }
}

findUnlinkedCars();
