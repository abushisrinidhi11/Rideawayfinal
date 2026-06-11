const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

dotenv.config();

async function resetPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const email = process.argv[2];
    const newPassword = process.argv[3] || 'password123';

    if (!email) {
      console.log('Usage: node resetPassword.js <email> [newPassword]');
      console.log('Example: node resetPassword.js sri@gmail.com password123');
      process.exit(1);
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log(`❌ User with email ${email} not found`);
      process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    console.log(`✅ Password reset for ${email}`);
    console.log(`   New password: ${newPassword}`);
    console.log(`   You can now login with this password.`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Reset failed:', error);
    process.exit(1);
  }
}

resetPassword();
