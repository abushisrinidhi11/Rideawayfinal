const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Car = require('../models/Car');
const Booking = require('../models/Booking');

async function testBooking() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 7: Booking Creation Test ---\n');

    // Get renter user
    const renter = await User.findOne({ email: 'srinija@gmail.com' });
    if (!renter) {
      console.log('❌ Renter user not found');
      process.exit(1);
    }

    console.log('✅ Renter user found:', renter.name);
    console.log('User ID:', renter._id);

    // Get Toyota Fortuner
    const carId = '6a219e53dabbec2e6f08f385';
    const car = await Car.findById(carId);
    if (!car) {
      console.log('❌ Car not found');
      process.exit(1);
    }

    console.log('✅ Car found:', car.name);
    console.log('Car ID:', car._id);
    console.log('Price per day:', `₹${car.pricePerDay}`);

    // Calculate dates
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const returnDate = new Date(tomorrow);
    returnDate.setDate(returnDate.getDate() + 3);

    const days = Math.ceil((returnDate - tomorrow) / (1000 * 60 * 60 * 24));
    const totalAmount = car.pricePerDay * days;

    console.log('\n--- Booking Details ---');
    console.log('Pickup Date:', tomorrow.toISOString().split('T')[0]);
    console.log('Return Date:', returnDate.toISOString().split('T')[0]);
    console.log('Rental Duration:', days, 'days');
    console.log('Total Amount:', `₹${totalAmount}`);
    console.log('Pickup Location:', car.pickupLocation || car.location);

    // Create booking
    console.log('\nTest 1: Create booking');
    const booking = new Booking({
      renter: renter._id,
      car: car._id,
      owner: car.owner,
      pickupDate: tomorrow,
      returnDate: returnDate,
      pickupLocation: car.pickupLocation || car.location,
      days: days,
      rentalAmount: totalAmount,
      deposit: car.deposit || 0,
      tax: 0,
      platformFee: 0,
      totalAmount: totalAmount,
      status: 'pending',
      paymentStatus: 'unpaid'
    });

    await booking.save();
    console.log('✅ Booking created successfully');
    console.log('Booking ID:', booking._id);
    console.log('Booking Status:', booking.status);
    console.log('Payment Status:', booking.paymentStatus);

    // Verify booking
    console.log('\nTest 2: Verify booking in database');
    const savedBooking = await Booking.findById(booking._id).populate('car').populate('renter').populate('owner');
    console.log('✅ Booking verified in database');
    console.log('Car:', savedBooking.car.name);
    console.log('Renter:', savedBooking.renter.name);
    console.log('Owner:', savedBooking.owner.name);
    console.log('Status:', savedBooking.status);
    console.log('Total Amount:', `₹${savedBooking.totalAmount}`);

    // Check owner
    console.log('\nTest 3: Verify owner assignment');
    const owner = await User.findById(car.owner);
    console.log('Owner Name:', owner.name);
    console.log('Owner Email:', owner.email);
    console.log('Owner ID:', owner._id);

    console.log('\n✅ Phase 7: Booking creation verified');
    console.log('Booking created with status: pending');
    console.log('Owner should receive notification for new booking request');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing booking:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

testBooking();
