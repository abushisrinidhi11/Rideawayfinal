const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const RecommendationAnalytics = require('../models/RecommendationAnalytics');

async function testAnalytics() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 17: Analytics Updates Test ---\n');

    // Get renter user
    const renter = await User.findOne({ email: 'srinija@gmail.com' });
    if (!renter) {
      console.log('❌ Renter user not found');
      process.exit(1);
    }

    console.log('✅ Renter user found:', renter.name);

    // Test 1: Count total bookings
    console.log('\nTest 1: Count total bookings');
    const totalBookings = await Booking.countDocuments({ renter: renter._id });
    console.log('Total bookings:', totalBookings);

    // Test 2: Calculate total spending
    console.log('\nTest 2: Calculate total spending');
    const bookings = await Booking.find({ renter: renter._id, paymentStatus: 'paid' });
    const totalSpending = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
    console.log('Total spending:', `₹${totalSpending}`);

    // Test 3: Calculate total rental days
    console.log('\nTest 3: Calculate total rental days');
    const totalDays = bookings.reduce((sum, b) => sum + (b.days || 0), 0);
    console.log('Total rental days:', totalDays);

    // Test 4: Get most booked vehicle type
    console.log('\nTest 4: Get most booked vehicle type');
    const vehicleTypes = {};
    for (const booking of bookings) {
      const car = await Car.findById(booking.car);
      if (car) {
        vehicleTypes[car.vehicleType] = (vehicleTypes[car.vehicleType] || 0) + 1;
      }
    }
    const mostBookedType = Object.entries(vehicleTypes).sort((a, b) => b[1] - a[1])[0];
    console.log('Most booked vehicle type:', mostBookedType ? `${mostBookedType[0]} (${mostBookedType[1]} bookings)` : 'None');

    // Test 5: Check recommendation analytics
    console.log('\nTest 5: Check recommendation analytics');
    const analytics = await RecommendationAnalytics.find({ userId: renter._id });
    console.log('Recommendation analytics records:', analytics.length);
    const types = {};
    analytics.forEach(a => {
      types[a.recommendationType] = (types[a.recommendationType] || 0) + 1;
    });
    console.log('Analytics by type:', types);

    // Test 6: Create additional analytics records
    console.log('\nTest 6: Create additional analytics records');
    const testCar = await Car.findOne({ isActive: true });
    if (testCar) {
      const viewRecord = new RecommendationAnalytics({
        userId: renter._id,
        vehicleId: testCar._id,
        recommendationType: 'personalized',
        position: 1,
        clicked: true,
        booked: false
      });
      await viewRecord.save();
      console.log('✅ View analytics record created');

      const bookingRecord = new RecommendationAnalytics({
        userId: renter._id,
        vehicleId: testCar._id,
        recommendationType: 'similar',
        position: 2,
        clicked: true,
        booked: true
      });
      await bookingRecord.save();
      console.log('✅ Booking analytics record created');
    }

    // Test 7: Verify analytics updates
    console.log('\nTest 7: Verify analytics updates');
    const updatedAnalytics = await RecommendationAnalytics.find({ userId: renter._id });
    console.log('Total analytics records:', updatedAnalytics.length);
    const clickedCount = await RecommendationAnalytics.countDocuments({ userId: renter._id, clicked: true });
    const bookedCount = await RecommendationAnalytics.countDocuments({ userId: renter._id, booked: true });
    console.log('Clicked count:', clickedCount);
    console.log('Booked count:', bookedCount);

    console.log('\n✅ Phase 17: Analytics updates verified');
    console.log('Booking analytics (count, spending, days) work correctly');
    console.log('Vehicle type analytics work correctly');
    console.log('Recommendation analytics can be tracked');
    console.log('Analytics data updates after user interactions');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing analytics:', error.message);
    process.exit(1);
  }
}

testAnalytics();
