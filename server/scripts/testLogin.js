const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');

async function testLogin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find the renter user
    const user = await User.findOne({ email: 'srinija@gmail.com' });
    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }

    console.log('✅ User found in database');
    console.log('Name:', user.name);
    console.log('Email:', user.email);
    console.log('Role:', user.role);
    console.log('User ID:', user._id);
    console.log('Password exists:', !!user.password);

    // Test password verification
    const isPasswordValid = await bcrypt.compare('RideAway', user.password);
    console.log('Password verification:', isPasswordValid ? '✅ Valid' : '❌ Invalid');

    if (!isPasswordValid) {
      console.log('❌ Password verification failed');
      process.exit(1);
    }

    console.log('\n✅ Phase 2: Login credentials verified successfully');
    console.log('User can login with:');
    console.log('Email: srinija@gmail.com');
    console.log('Password: RideAway');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing login:', error.message);
    process.exit(1);
  }
}

testLogin();
