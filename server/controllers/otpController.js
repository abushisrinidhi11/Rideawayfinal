const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const OTP = require('../models/OTP');
const User = require('../models/User');
const { sendEmail, templates } = require('../utils/email');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

exports.sendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        email,
        name: email.split('@')[0],
        password: 'otp-user-' + Date.now(),
        role: 'renter'
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashed = await bcrypt.hash(otp, 10);

    await OTP.deleteMany({ email });
    await OTP.create({ email, otp: hashed, expiresAt: new Date(Date.now() + 5 * 60 * 1000) });

    // Send OTP via email
    await sendEmail({
      to: email,
      subject: 'Your RideAway Login Code',
      html: templates.otp({ otp })
    });

    res.json({ message: 'OTP sent to your email address.' });
  } catch (err) {
    console.error('OTP send error:', err);
    res.status(500).json({ message: 'Failed to send OTP. Please try again later.' });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const record = await OTP.findOne({ email }).sort({ createdAt: -1 });
    if (!record) return res.status(400).json({ message: 'OTP not found. Please request a new one.' });
    if (new Date() > record.expiresAt) {
      await OTP.deleteMany({ email });
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
    }

    const valid = await bcrypt.compare(otp, record.otp);
    if (!valid) return res.status(400).json({ message: 'Invalid OTP' });

    await OTP.deleteMany({ email });
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    const userRole = user.role || 'renter';
    // OTP verified successfully
    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: userRole,
      avatar: user.avatar,
      token: generateToken(user._id)
    });
  } catch (err) {
    console.error('OTP verify error:', err);
    res.status(500).json({ message: err.message });
  }
};
