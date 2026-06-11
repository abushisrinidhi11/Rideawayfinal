const Booking = require('../models/Booking');
const Car = require('../models/Car');
const User = require('../models/User');
const { getOrSet, deletePattern } = require('../services/cacheService');
const { addOwnerAnalyticsJob, addAdminAnalyticsJob, addRevenueCalculationJob } = require('../queues/analyticsQueue');

exports.getOwnerAnalytics = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const cacheKey = `owner-dashboard:${ownerId}`;

    // First check cache
    const cached = await getOrSet(cacheKey, async () => null, 1); // Very short TTL to just check
    if (cached) {
      return res.json(cached);
    }

    // Add analytics job to queue for background processing
    addOwnerAnalyticsJob(ownerId).catch(err => console.error('Owner analytics job error:', err));

    // Return cached data if available, or trigger calculation
    const analytics = await getOrSet(cacheKey, async () => {
      // This will trigger the queue job and wait for completion (for now, keep synchronous)
      // In production, this would return immediately and the client would poll for results
      const [revenue, bookingsByMonth, topVehicles] = await Promise.all([
        Booking.aggregate([
          { $match: { owner: ownerId, paymentStatus: 'paid' } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]),
        Booking.aggregate([
          { $match: { owner: ownerId } },
          { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
          { $sort: { _id: 1 } },
          { $limit: 12 }
        ]),
        Booking.aggregate([
          { $match: { owner: ownerId } },
          { $group: { _id: '$car', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 },
          { $lookup: { from: 'cars', localField: '_id', foreignField: '_id', as: 'car' } },
          { $unwind: '$car' },
          { $project: { name: '$car.name', count: 1 } }
        ])
      ]);

      return {
        totalRevenue: revenue[0]?.total || 0,
        monthlyBookings: bookingsByMonth,
        topVehicles
      };
    }, 900); // 15 minutes TTL (for when we have background processing)

    res.json(analytics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAdminAnalytics = async (req, res) => {
  try {
    const cacheKey = 'admin-analytics';

    // First check cache
    const cached = await getOrSet(cacheKey, async () => null, 1); // Very short TTL to just check
    if (cached) {
      return res.json(cached);
    }

    // Add analytics job to queue for background processing
    addAdminAnalyticsJob('30d').catch(err => console.error('Admin analytics job error:', err));

    // Return cached data if available, or trigger calculation
    const analytics = await getOrSet(cacheKey, async () => {
      // This will trigger the queue job and wait for completion (for now, keep synchronous)
      // In production, this would return immediately and the client would poll for results
      const [usersGrowth, revenueGrowth, bookingGrowth, platformStats] = await Promise.all([
        User.aggregate([{ $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }, { $limit: 12 }]),
        Booking.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' } } }, { $sort: { _id: 1 } }, { $limit: 12 }]),
        Booking.aggregate([{ $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }, { $limit: 12 }]),
        Promise.all([
          User.countDocuments(),
          Car.countDocuments(),
          Booking.countDocuments(),
          Booking.countDocuments({ paymentStatus: 'paid' }),
          Booking.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }])
        ])
      ]);

      return {
        usersGrowth,
        revenueGrowth,
        bookingGrowth,
        stats: {
          totalUsers: platformStats[0],
          totalCars: platformStats[1],
          totalBookings: platformStats[2],
          paidBookings: platformStats[3],
          totalRevenue: platformStats[4][0]?.total || 0
        }
      };
    }, 900); // 15 minutes TTL (for when we have background processing)

    res.json(analytics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
