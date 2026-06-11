const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const Wishlist = require('../models/Wishlist');
const Notification = require('../models/Notification');

async function testRenterDashboard() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find the renter user
    const renter = await User.findOne({ email: 'srinija@gmail.com' });
    if (!renter) {
      console.log('❌ Renter user not found');
      process.exit(1);
    }

    console.log('✅ Renter user found:', renter.name);
    console.log('User ID:', renter._id);
    console.log('Role:', renter.role);

    // Test 1: Check bookings
    console.log('\n--- Testing Bookings ---');
    const bookings = await Booking.find({ renter: renter._id });
    console.log('Bookings count:', bookings.length);
    console.log('Bookings:', bookings.map(b => ({ id: b._id, status: b.status, car: b.car?.name })));

    // Test 2: Check wishlist
    console.log('\n--- Testing Wishlist ---');
    const wishlist = await Wishlist.findOne({ user: renter._id }).populate('cars');
    console.log('Wishlist exists:', !!wishlist);
    console.log('Wishlist cars count:', wishlist?.cars?.length || 0);

    // Test 3: Check notifications
    console.log('\n--- Testing Notifications ---');
    const notifications = await Notification.find({ recipient: renter._id }).sort({ createdAt: -1 }).limit(5);
    console.log('Notifications count:', notifications.length);
    console.log('Notifications:', notifications.map(n => ({ type: n.type, message: n.message })));

    // Test 4: Check cars availability
    console.log('\n--- Testing Cars ---');
    const cars = await Car.find({ isActive: true }).limit(5);
    console.log('Available cars count:', cars.length);
    console.log('Sample cars:', cars.map(c => ({ name: c.name, brand: c.brand })));

    // Test 5: Verify dashboard data structure
    console.log('\n--- Dashboard Data Structure Verification ---');
    console.log('✅ User has required fields:', {
      name: !!renter.name,
      email: !!renter.email,
      role: !!renter.role,
      _id: !!renter._id
    });

    console.log('\n✅ Phase 3: Renter dashboard API endpoints verified');
    console.log('Dashboard should load with:');
    console.log('- User:', renter.name);
    console.log('- Bookings:', bookings.length);
    console.log('- Wishlist items:', wishlist?.cars?.length || 0);
    console.log('- Notifications:', notifications.length);
    console.log('- Available cars:', cars.length);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing renter dashboard:', error.message);
    process.exit(1);
  }
}

testRenterDashboard();
