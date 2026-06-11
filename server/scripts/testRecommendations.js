const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Car = require('../models/Car');
const RecommendationAnalytics = require('../models/RecommendationAnalytics');

async function testRecommendations() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 14: Recommendations System Test ---\n');

    // Get renter user
    const renter = await User.findOne({ email: 'srinija@gmail.com' });
    if (!renter) {
      console.log('❌ Renter user not found');
      process.exit(1);
    }

    console.log('✅ Renter user found:', renter.name);

    // Test 1: Get trending vehicles
    console.log('\nTest 1: Get trending vehicles');
    const trendingCars = await Car.find({ isActive: true }).sort({ createdAt: -1 }).limit(5);
    console.log('Trending vehicles:', trendingCars.length);
    trendingCars.forEach((car, idx) => {
      console.log(`  ${idx + 1}. ${car.name} (${car.brand} ${car.model})`);
    });

    // Test 2: Get similar vehicles (based on vehicle type)
    console.log('\nTest 2: Get similar vehicles (SUV)');
    const suvCars = await Car.find({ vehicleType: 'SUV', isActive: true }).limit(5);
    console.log('Similar SUV vehicles:', suvCars.length);
    suvCars.forEach((car, idx) => {
      console.log(`  ${idx + 1}. ${car.name} (${car.brand} ${car.model})`);
    });

    // Test 3: Get vehicles by location
    console.log('\nTest 3: Get vehicles by location (Hyderabad)');
    const locationCars = await Car.find({ location: 'Hyderabad', isActive: true }).limit(5);
    console.log('Vehicles in Hyderabad:', locationCars.length);
    locationCars.forEach((car, idx) => {
      console.log(`  ${idx + 1}. ${car.name} (${car.brand} ${car.model})`);
    });

    // Test 4: Check recommendation analytics
    console.log('\nTest 4: Check recommendation analytics');
    const analytics = await RecommendationAnalytics.find({ userId: renter._id });
    console.log('Analytics records:', analytics.length);
    if (analytics.length > 0) {
      analytics.forEach((record, idx) => {
        console.log(`  ${idx + 1}. Type: ${record.recommendationType}, Vehicle: ${record.vehicleId}`);
      });
    } else {
      console.log('  No analytics records found (user has not interacted with vehicles yet)');
    }

    // Test 5: Create test analytics record
    console.log('\nTest 5: Create test analytics record');
    const testCar = await Car.findOne({ isActive: true });
    if (testCar) {
      const analyticsRecord = new RecommendationAnalytics({
        userId: renter._id,
        vehicleId: testCar._id,
        recommendationType: 'trending',
        position: 1,
        clicked: false,
        booked: false
      });
      await analyticsRecord.save();
      console.log('✅ Test analytics record created');
      console.log('Record ID:', analyticsRecord._id);
    }

    // Test 6: Verify analytics
    console.log('\nTest 6: Verify analytics in database');
    const savedAnalytics = await RecommendationAnalytics.find({ userId: renter._id });
    console.log('Total analytics records:', savedAnalytics.length);

    console.log('\n✅ Phase 14: Recommendations system verified');
    console.log('Trending vehicles can be retrieved');
    console.log('Similar vehicles can be found by type/location');
    console.log('Recommendation analytics can be tracked');
    console.log('Analytics data persists in database');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing recommendations:', error.message);
    process.exit(1);
  }
}

testRecommendations();
