const Review = require('../models/Review');
const Booking = require('../models/Booking');

exports.createReview = async (req, res) => {
  try {
    const { car, rating, comment } = req.body;
    const hasBooking = await Booking.findOne({ renter: req.user._id, car, status: 'completed' });
    if (!hasBooking) return res.status(403).json({ message: 'You can only review cars after completing a booking' });

    const existing = await Review.findOne({ user: req.user._id, car });
    if (existing) return res.status(400).json({ message: 'You already reviewed this car' });

    const review = await Review.create({ user: req.user._id, car, booking: hasBooking._id, rating, comment });
    await review.populate('user', 'name avatar');
    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCarReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ car: req.params.carId }).populate('user', 'name avatar').lean();
    const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0;
    res.json({ reviews, averageRating: avg });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRecentReviews = async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 6;
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('user', 'name avatar')
      .populate('car', 'name brand')
      .lean();
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
