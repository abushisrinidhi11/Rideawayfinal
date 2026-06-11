const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Car = require('../models/Car');

async function checkVehicles() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Vehicle Database Check ---\n');

    // Check total vehicles
    const totalVehicles = await Car.countDocuments();
    console.log('Total vehicles in database:', totalVehicles);

    // Check active vehicles
    const activeVehicles = await Car.countDocuments({ isActive: true });
    console.log('Active vehicles:', activeVehicles);

    // Check inactive vehicles
    const inactiveVehicles = await Car.countDocuments({ isActive: false });
    console.log('Inactive vehicles:', inactiveVehicles);

    // Check available vehicles
    const availableVehicles = await Car.countDocuments({ available: true });
    console.log('Available vehicles:', availableVehicles);

    // Get sample of vehicles
    const vehicles = await Car.find().limit(5);
    console.log('\nSample vehicles:');
    vehicles.forEach((v, i) => {
      console.log(`\n${i + 1}. ${v.name}`);
      console.log('   Brand:', v.brand);
      console.log('   Model:', v.model);
      console.log('   Location:', v.location);
      console.log('   Price/Day:', v.pricePerDay);
      console.log('   isActive:', v.isActive);
      console.log('   available:', v.available);
      console.log('   Owner:', v.owner);
    });

    // Check if there are any vehicles that should be visible
    const visibleVehicles = await Car.find({ isActive: true });
    console.log('\n\nVehicles that should be visible to renters:', visibleVehicles.length);
    if (visibleVehicles.length === 0) {
      console.log('❌ No active vehicles found - this is why renters see no vehicles');
      console.log('Need to activate vehicles by setting isActive: true');
    } else {
      console.log('✅ Active vehicles exist - checking other potential issues');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkVehicles();
