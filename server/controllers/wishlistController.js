const Wishlist = require('../models/Wishlist');

exports.addToWishlist = async (req, res) => {
  try {
    const { carId } = req.params;
    await Wishlist.create({ renter: req.user._id, car: carId });
    res.json({ message: 'Added to wishlist' });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already in wishlist' });
    res.status(500).json({ message: err.message });
  }
};

exports.removeFromWishlist = async (req, res) => {
  try {
    const { carId } = req.params;
    await Wishlist.findOneAndDelete({ renter: req.user._id, car: carId });
    res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getWishlist = async (req, res) => {
  try {
    const items = await Wishlist.find({ renter: req.user._id }).populate('car', 'name brand images pricePerDay location').sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.checkWishlist = async (req, res) => {
  try {
    const { carId } = req.params;
    const exists = await Wishlist.exists({ renter: req.user._id, car: carId });
    res.json({ isInWishlist: !!exists });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
