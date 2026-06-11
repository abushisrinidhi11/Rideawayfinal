const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Car = require('../models/Car');
const User = require('../models/User');

dotenv.config();

async function reassignCars() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const email = process.argv[2] || 'sri@gmail.com';
    
    const user = await User.findOne({ email }).lean();
    if (!user) {
      console.log(`❌ User with email ${email} not found`);
      process.exit(1);
    }

    console.log(`\nReassigning all cars to ${user.name} (${email})...`);
    console.log(`User ID: ${user._id}`);

    // Reassign all cars to this user
    const result = await Car.updateMany({}, { owner: user._id });
    console.log(`✅ Reassigned ${result.modifiedCount} cars to your account`);

    // Verify
    const ownedCars = await Car.find({ owner: user._id }).lean();
    console.log(`\nYou now own ${ownedCars.length} vehicles:`);
    ownedCars.slice(0, 10).forEach((car, index) => {
      console.log(`${index + 1}. ${car.name} - ${car.brand} ${car.model}`);
    });

    if (ownedCars.length > 10) {
      console.log(`... and ${ownedCars.length - 10} more`);
    }

    console.log('\n✅ Done! Login and check your owner dashboard.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Reassign failed:', error);
    process.exit(1);
  }
}

reassignCars();
