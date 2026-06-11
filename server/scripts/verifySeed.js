const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Car = require('../models/Car');

async function verifySeed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Verify owners
    const owners = await User.find({ role: 'owner' }).select('name email phone role').lean();
    console.log(`📊 OWNERS: ${owners.length}`);
    owners.forEach((owner, i) => {
      console.log(`${i + 1}. ${owner.name} | ${owner.email} | ${owner.phone}`);
    });

    // Verify vehicles per owner
    console.log('\n📊 VEHICLES PER OWNER:');
    for (const owner of owners) {
      const vehicles = await Car.find({ owner: owner._id }).lean();
      console.log(`\n${owner.name} (${owner.email}): ${vehicles.length} vehicles`);
      vehicles.forEach(v => {
        console.log(`  - ${v.name} (${v.brand} ${v.model}) - ₹${v.pricePerDay}/day - ${v.location}`);
        console.log(`    Images: ${v.images?.length || 0}, Available: ${v.available}, Active: ${v.isActive}`);
      });
    }

    // Total stats
    const totalVehicles = await Car.countDocuments({});
    const totalOwners = await User.countDocuments({ role: 'owner' });
    const totalRenters = await User.countDocuments({ role: 'renter' });
    
    console.log('\n📈 TOTAL STATS:');
    console.log(`  Total Owners: ${totalOwners}`);
    console.log(`  Total Renters: ${totalRenters}`);
    console.log(`  Total Vehicles: ${totalVehicles}`);

    console.log('\n✅ VERIFICATION COMPLETE');
    console.log('All owners and vehicles are ready for testing.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  }
}

verifySeed();
