const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');

async function createRenterAccount() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Check if user already exists
    const existingUser = await User.findOne({ email: 'srinija@gmail.com' });
    if (existingUser) {
      console.log('User already exists:', existingUser.email);
      console.log('User ID:', existingUser._id);
      console.log('Role:', existingUser.role);
      console.log('Password exists:', !!existingUser.password);
      process.exit(0);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('RideAway', salt);

    // Create renter account
    const renter = new User({
      name: 'Srinija',
      email: 'srinija@gmail.com',
      password: hashedPassword,
      phone: '9876543218',
      role: 'renter'
    });

    await renter.save();

    console.log('✅ Renter account created successfully');
    console.log('Name:', renter.name);
    console.log('Email:', renter.email);
    console.log('Phone:', renter.phone);
    console.log('Role:', renter.role);
    console.log('User ID:', renter._id);
    console.log('Password hashed:', !!renter.password);
    console.log('Created at:', renter.createdAt);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating renter account:', error.message);
    process.exit(1);
  }
}

createRenterAccount();
