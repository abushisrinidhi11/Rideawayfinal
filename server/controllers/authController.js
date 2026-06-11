const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
// Email queue disabled due to Redis issues
// const { addWelcomeEmailJob, addPasswordResetJob } = require('../queues/emailQueue');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    const userExists = await User.findOne({ email }).lean();
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const validRole = ['renter', 'owner', 'admin'].includes(role) ? role : 'renter';
    const user = await User.create({ name, email, phone: phone || '', password: hashedPassword, role: validRole });

    // Email queue disabled due to Redis issues
    // await addWelcomeEmailJob(email, name);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      token: generateToken(user._id)
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role || 'renter',
        avatar: user.avatar,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    // Fallback for legacy users created before role field existed
    if (!user.role) {
      user.role = 'renter';
      await user.save();
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, phone, avatar }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.submitVerification = async (req, res) => {
  try {
    const { license, aadhaar, rc } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, {
      verificationDocuments: { license, aadhaar, rc },
      verificationStatus: 'pending',
      isVerified: false
    }, { new: true }).select('-password');
    res.json({ message: 'Verification submitted', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateVerificationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findByIdAndUpdate(req.params.userId, {
      verificationStatus: status,
      isVerified: status === 'approved'
    }, { new: true }).select('-password');
    res.json({ message: `Verification ${status}`, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPendingVerifications = async (req, res) => {
  try {
    const users = await User.find({ role: 'owner', verificationStatus: 'pending' }).select('-password').lean();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    // Email queue disabled due to Redis issues
    // const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${generateToken(user._id)}`;
    // await addPasswordResetJob(email, resetLink, user.name);

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
