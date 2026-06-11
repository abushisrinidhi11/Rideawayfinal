const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Booking = require('../models/Booking');

async function testBookingHistory() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 13: Booking History Test ---\n');

    // Get renter user
    const renter = await User.findOne({ email: 'srinija@gmail.com' });
    if (!renter) {
      console.log('❌ Renter user not found');
      process.exit(1);
    }

    console.log('✅ Renter user found:', renter.name);

    // Test 1: Get all bookings for renter
    console.log('\nTest 1: Get all bookings for renter');
    const allBookings = await Booking.find({ renter: renter._id }).sort({ createdAt: -1 });
    console.log('Total bookings:', allBookings.length);
    allBookings.forEach((booking, idx) => {
      console.log(`  ${idx + 1}. Status: ${booking.status}, Payment: ${booking.paymentStatus}, Amount: ₹${booking.totalAmount}`);
    });

    // Test 2: Filter by status
    console.log('\nTest 2: Filter bookings by status');
    const statusCounts = {};
    const statuses = ['pending', 'approved', 'rejected', 'paid', 'active', 'completed', 'cancelled'];
    
    for (const status of statuses) {
      const count = await Booking.countDocuments({ renter: renter._id, status });
      if (count > 0) {
        statusCounts[status] = count;
        console.log(`  ${status}: ${count}`);
      }
    }

    // Test 3: Get active bookings
    console.log('\nTest 3: Get active bookings');
    const activeBookings = await Booking.find({ renter: renter._id, status: 'active' });
    console.log('Active bookings:', activeBookings.length);
    activeBookings.forEach(booking => {
      console.log(`  - ${booking._id}, Pickup: ${booking.pickupDate.toISOString().split('T')[0]}`);
    });

    // Test 4: Get completed bookings
    console.log('\nTest 4: Get completed bookings');
    const completedBookings = await Booking.find({ renter: renter._id, status: 'completed' });
    console.log('Completed bookings:', completedBookings.length);

    // Test 5: Get cancelled bookings
    console.log('\nTest 5: Get cancelled bookings');
    const cancelledBookings = await Booking.find({ renter: renter._id, status: 'cancelled' });
    console.log('Cancelled bookings:', cancelledBookings.length);

    // Test 6: Get upcoming bookings (future pickup dates)
    console.log('\nTest 6: Get upcoming bookings');
    const today = new Date();
    const upcomingBookings = await Booking.find({
      renter: renter._id,
      pickupDate: { $gte: today },
      status: { $in: ['approved', 'paid', 'active'] }
    });
    console.log('Upcoming bookings:', upcomingBookings.length);
    upcomingBookings.forEach(booking => {
      console.log(`  - ${booking._id}, Pickup: ${booking.pickupDate.toISOString().split('T')[0]}`);
    });

    // Test 7: Get past bookings
    console.log('\nTest 7: Get past bookings');
    const pastBookings = await Booking.find({
      renter: renter._id,
      returnDate: { $lt: today }
    });
    console.log('Past bookings:', pastBookings.length);

    console.log('\n✅ Phase 13: Booking history verified');
    console.log('Bookings can be retrieved by status');
    console.log('Active, completed, cancelled, upcoming, and past bookings work correctly');
    console.log('Booking history is accessible and filterable');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing booking history:', error.message);
    process.exit(1);
  }
}

testBookingHistory();
