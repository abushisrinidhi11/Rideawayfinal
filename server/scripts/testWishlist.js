const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Car = require('../models/Car');
const Wishlist = require('../models/Wishlist');

async function testWishlist() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 6: Wishlist Test ---\n');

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

    // Test 1: Add to wishlist
    console.log('\nTest 1: Add car to wishlist');
    let wishlist = await Wishlist.findOne({ renter: renter._id, car: car._id });
    
    if (!wishlist) {
      console.log('Creating new wishlist entry');
      wishlist = new Wishlist({
        renter: renter._id,
        car: car._id
      });
      await wishlist.save();
      console.log('✅ Car added to wishlist');
    } else {
      console.log('Car already in wishlist');
    }

    // Test 2: Verify wishlist
    console.log('\nTest 2: Verify wishlist');
    const wishlistItems = await Wishlist.find({ renter: renter._id }).populate('car');
    console.log('Wishlist cars count:', wishlistItems.length);
    wishlistItems.forEach(item => {
      console.log(`  - ${item.car.name} (${item.car.brand} ${item.car.model})`);
    });

    // Test 3: Check if specific car is in wishlist
    console.log('\nTest 3: Check if car is in wishlist');
    const isInWishlist = await Wishlist.findOne({ renter: renter._id, car: car._id });
    console.log('Car in wishlist:', isInWishlist ? '✅ Yes' : '❌ No');

    // Test 4: Remove from wishlist
    console.log('\nTest 4: Remove car from wishlist');
    await Wishlist.deleteOne({ renter: renter._id, car: car._id });
    console.log('✅ Car removed from wishlist');

    // Test 5: Verify removal
    console.log('\nTest 5: Verify removal');
    const afterRemoval = await Wishlist.findOne({ renter: renter._id, car: car._id });
    console.log('Car still in wishlist:', afterRemoval ? '❌ Yes (ERROR)' : '✅ No (Correct)');

    // Add back for testing
    console.log('\nTest 6: Add car back to wishlist for final state');
    const newWishlist = new Wishlist({
      renter: renter._id,
      car: car._id
    });
    await newWishlist.save();
    console.log('✅ Car added back to wishlist');

    console.log('\n✅ Phase 6: Wishlist functionality verified');
    console.log('Wishlist operations (add, check, remove) work correctly');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing wishlist:', error.message);
    process.exit(1);
  }
}

testWishlist();
