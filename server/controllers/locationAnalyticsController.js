const LocationAnalytics = require('../models/LocationAnalytics');
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const CarView = require('../models/CarView');
const Wishlist = require('../models/Wishlist');

// ===== TRACKING FUNCTIONS =====

async function upsertLocation(locationName, city, lat, lng, updates = {}) {
  const doc = await LocationAnalytics.findOneAndUpdate(
    { locationName, city },
    { $setOnInsert: { locationName, city, latitude: lat, longitude: lng }, ...updates },
    { upsert: true, new: true }
  );
  return doc;
}

exports.trackSearch = async (req, res) => {
  try {
    const { location, city, lat, lng } = req.body;
    if (!location) return res.status(400).json({ message: 'Location required' });
    const cityName = city || location.split(',')[0]?.trim() || location;
    await LocationAnalytics.findOneAndUpdate(
      { locationName: location, city: cityName },
      { $inc: { searchCount: 1 }, $set: { lastUpdated: new Date() } },
      { upsert: true, new: true }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.trackViewLocation = async (req, res) => {
  try {
    const { carId } = req.params;
    const car = await Car.findById(carId).lean();
    if (!car) return res.status(404).json({ message: 'Car not found' });
    const city = car.location?.split(',')[0]?.trim() || car.location || 'Unknown';
    await LocationAnalytics.findOneAndUpdate(
      { locationName: car.location, city },
      { $inc: { vehicleViews: 1 }, $set: { lastUpdated: new Date() } },
      { upsert: true, new: true }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.trackBookingLocation = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate('car').lean();
    if (!booking || !booking.car) return res.status(404).json({ message: 'Booking not found' });
    const loc = booking.car.location;
    const city = loc?.split(',')[0]?.trim() || loc || 'Unknown';
    const isCompleted = ['paid', 'active', 'completed'].includes(booking.status);
    const isCancelled = booking.status === 'cancelled';

    const inc = { bookingRequests: 1 };
    if (isCompleted) inc.completedBookings = 1;
    if (isCancelled) inc.cancellationCount = 1;

    await LocationAnalytics.findOneAndUpdate(
      { locationName: loc, city },
      { $inc: inc, $set: { lastUpdated: new Date() } },
      { upsert: true, new: true }
    );

    if (isCompleted && booking.totalAmount) {
      await LocationAnalytics.findOneAndUpdate(
        { locationName: loc, city },
        { $inc: { totalRevenue: booking.totalAmount } },
        { upsert: true }
      );
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== DEMAND SCORE ENGINE =====

function computeDemandScore(doc) {
  const s = doc;
  // Normalize each factor to roughly 0-100
  const searchFactor = Math.min((s.searchCount || 0) * 2, 100);
  const bookingFactor = Math.min((s.bookingRequests || 0) * 10, 100);
  const completedFactor = Math.min((s.completedBookings || 0) * 15, 100);
  const wishlistFactor = Math.min((s.wishlistCount || 0) * 8, 100);
  const revenueFactor = Math.min((s.totalRevenue || 0) / 500, 100);
  const availabilityFactor = s.totalVehicles > 0 ? Math.max(0, 100 - (s.availableVehicles / s.totalVehicles) * 100) : 50;

  return Math.round(
    searchFactor * 0.30 +
    bookingFactor * 0.25 +
    completedFactor * 0.20 +
    wishlistFactor * 0.10 +
    revenueFactor * 0.10 +
    availabilityFactor * 0.05
  );
}

function computePopularityScore(doc) {
  const total = (doc.searchCount || 0) + (doc.vehicleViews || 0) + (doc.wishlistCount || 0) + (doc.bookingRequests || 0);
  return Math.min(total * 2, 100);
}

function computeRevenueScore(doc) {
  return Math.min((doc.totalRevenue || 0) / 1000, 100);
}

function computeOccupancyScore(doc) {
  if (doc.totalVehicles === 0) return 0;
  const occupancy = (doc.completedBookings || 0) / Math.max(doc.totalVehicles, 1);
  return Math.min(occupancy * 50, 100);
}

async function recalcScores(locationName, city) {
  const doc = await LocationAnalytics.findOne({ locationName, city });
  if (!doc) return;
  doc.demandScore = computeDemandScore(doc);
  doc.popularityScore = computePopularityScore(doc);
  doc.revenueScore = computeRevenueScore(doc);
  doc.occupancyScore = computeOccupancyScore(doc);
  doc.lastUpdated = new Date();
  await doc.save();
}

// Sync from real data
exports.syncLocationAnalytics = async (req, res) => {
  try {
    const locations = await LocationAnalytics.find().lean();
    for (const loc of locations) {
      await recalcScores(loc.locationName, loc.city);
    }

    // Pull fresh data from bookings
    const bookings = await Booking.find({ status: { $nin: ['rejected'] } }).populate('car').lean();
    const locMap = {};

    bookings.forEach(b => {
      if (!b.car) return;
      const loc = b.car.location || 'Unknown';
      const city = loc.split(',')[0]?.trim() || loc;
      if (!locMap[city]) locMap[city] = { revenue: 0, bookings: 0, completed: 0, cancelled: 0 };
      locMap[city].bookings += 1;
      if (['paid', 'active', 'completed'].includes(b.status)) {
        locMap[city].completed += 1;
        locMap[city].revenue += b.totalAmount || 0;
      }
      if (b.status === 'cancelled') locMap[city].cancelled += 1;
    });

    for (const [city, data] of Object.entries(locMap)) {
      await LocationAnalytics.findOneAndUpdate(
        { locationName: city, city },
        {
          $set: {
            completedBookings: data.completed,
            totalRevenue: data.revenue,
            cancellationCount: data.cancelled
          }
        },
        { upsert: true }
      );
      await recalcScores(city, city);
    }

    res.json({ message: 'Synced', locations: Object.keys(locMap).length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== GET ENDPOINTS =====

exports.getAllLocations = async (req, res) => {
  try {
    const locations = await LocationAnalytics.find().sort({ demandScore: -1 }).lean();
    res.json(locations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDemandLeaderboard = async (req, res) => {
  try {
    const locations = await LocationAnalytics.find()
      .sort({ demandScore: -1 })
      .limit(20)
      .lean();

    // Compute growth from past 30 days
    const past30 = new Date(Date.now() - 30 * 86400000);
    const pastBookings = await Booking.find({ status: 'completed', createdAt: { $gte: past30 } }).populate('car').lean();

    const cityCounts = {};
    pastBookings.forEach(b => {
      if (!b.car) return;
      const city = b.car.location?.split(',')[0]?.trim() || b.car.location;
      if (!city) return;
      cityCounts[city] = (cityCounts[city] || 0) + 1;
    });

    const result = locations.map(loc => {
      const recentBookings = cityCounts[loc.city] || 0;
      const prev = loc.completedBookings || 0;
      const growth = prev > 0 ? Math.round(((recentBookings - prev) / prev) * 100) : 0;
      return {
        locationName: loc.locationName,
        city: loc.city,
        demandScore: loc.demandScore,
        revenue: loc.totalRevenue,
        bookings: loc.completedBookings,
        occupancyRate: loc.occupancyScore,
        popularityScore: loc.popularityScore,
        growth,
        latitude: loc.latitude,
        longitude: loc.longitude,
        vehicleCount: loc.totalVehicles
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRevenueHeatmap = async (req, res) => {
  try {
    const locations = await LocationAnalytics.find()
      .sort({ totalRevenue: -1 })
      .limit(20)
      .lean();

    const maxRevenue = Math.max(...locations.map(l => l.totalRevenue), 1);
    res.json(locations.map(l => ({
      location: l.locationName,
      city: l.city,
      revenue: l.totalRevenue,
      intensity: Math.round((l.totalRevenue / maxRevenue) * 100),
      latitude: l.latitude,
      longitude: l.longitude
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDemandTrends = async (req, res) => {
  try {
    const { period = 'daily' } = req.query;
    const days = period === 'weekly' ? 84 : period === 'monthly' ? 365 : 30;
    const startDate = new Date(Date.now() - days * 86400000);

    const bookings = await Booking.find({ createdAt: { $gte: startDate } }).populate('car').lean();

    const groups = {};
    bookings.forEach(b => {
      if (!b.car) return;
      const city = b.car.location?.split(',')[0]?.trim() || b.car.location || 'Unknown';
      const d = new Date(b.createdAt);
      let key;
      if (period === 'daily') key = d.toISOString().split('T')[0];
      else if (period === 'weekly') key = `${d.getFullYear()}-W${Math.ceil(d.getDate() / 7)}`;
      else key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

      if (!groups[key]) groups[key] = { date: key, bookings: 0, revenue: 0, locations: {} };
      groups[key].bookings += 1;
      groups[key].revenue += b.totalAmount || 0;
      groups[key].locations[city] = (groups[key].locations[city] || 0) + 1;
    });

    res.json(Object.values(groups));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCategoryDemand = async (req, res) => {
  try {
    const bookings = await Booking.find({ status: 'completed' }).populate('car').lean();
    const categoryMap = {};

    bookings.forEach(b => {
      if (!b.car) return;
      const type = b.car.vehicleType || 'Unknown';
      if (!categoryMap[type]) {
        categoryMap[type] = { category: type, bookings: 0, revenue: 0 };
      }
      categoryMap[type].bookings += 1;
      categoryMap[type].revenue += b.totalAmount || 0;
    });

    const result = Object.values(categoryMap).sort((a, b) => b.revenue - a.revenue);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSearchIntelligence = async (req, res) => {
  try {
    const [topSearch, topBooking, topRevenue, topGrowth] = await Promise.all([
      LocationAnalytics.find().sort({ searchCount: -1 }).limit(5).lean(),
      LocationAnalytics.find().sort({ completedBookings: -1 }).limit(5).lean(),
      LocationAnalytics.find().sort({ totalRevenue: -1 }).limit(5).lean(),
      LocationAnalytics.find().sort({ demandScore: -1 }).limit(5).lean()
    ]);

    res.json({
      topSearch: topSearch.map(l => ({ location: l.locationName, count: l.searchCount })),
      topBooking: topBooking.map(l => ({ location: l.locationName, count: l.completedBookings })),
      topRevenue: topRevenue.map(l => ({ location: l.locationName, revenue: l.totalRevenue })),
      topGrowth: topGrowth.map(l => ({ location: l.locationName, score: l.demandScore }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getLocationInsights = async (req, res) => {
  try {
    const locations = await LocationAnalytics.find().sort({ demandScore: -1 }).lean();
    const insights = [];

    if (locations.length > 0) {
      const top = locations[0];
      insights.push({
        title: `${top.city} is the Hottest Market`,
        description: `Demand score of ${top.demandScore}/100. ${top.completedBookings} completed bookings generating $${top.totalRevenue?.toLocaleString()}.`,
        type: 'hot',
        icon: 'fire'
      });
    }

    if (locations.length > 1) {
      const second = locations[1];
      insights.push({
        title: `Opportunity in ${second.city}`,
        description: `Growing demand with ${second.completedBookings} bookings. Consider expanding vehicle fleet here.`,
        type: 'opportunity',
        icon: 'trending'
      });
    }

    // Weekend vs weekday
    const past7 = new Date(Date.now() - 7 * 86400000);
    const weekBookings = await Booking.find({ createdAt: { $gte: past7 } }).populate('car').lean();
    const weekend = weekBookings.filter(b => {
      const day = new Date(b.createdAt).getDay();
      return day === 0 || day === 6;
    }).length;
    if (weekend > weekBookings.length * 0.4) {
      insights.push({
        title: 'Weekend Demand Surge',
        description: `${Math.round((weekend / weekBookings.length) * 100)}% of bookings are on weekends. Adjust pricing accordingly.`,
        type: 'alert',
        icon: 'calendar'
      });
    }

    res.json(insights);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getLocationForecast = async (req, res) => {
  try {
    const { location } = req.query;
    const loc = await LocationAnalytics.findOne({ locationName: location }).lean();
    if (!loc) return res.status(404).json({ message: 'Location not found' });

    const baseDemand = loc.demandScore || 50;
    const seasonalBoost = [1.05, 1.02, 1.10, 1.15, 1.12, 0.95, 0.90, 0.92, 1.08, 1.15, 1.20, 1.25][new Date().getMonth()];

    res.json({
      location: loc.locationName,
      currentDemand: baseDemand,
      nextWeek: Math.round(baseDemand * 1.02),
      nextMonth: Math.round(baseDemand * seasonalBoost),
      nextQuarter: Math.round(baseDemand * seasonalBoost * 1.05),
      confidence: Math.min(loc.completedBookings * 5 + 30, 95)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOwnerOpportunities = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const myCars = await Car.find({ owner: ownerId }).lean();
    const myLocations = myCars.map(c => c.location?.split(',')[0]?.trim() || c.location);

    const allLocations = await LocationAnalytics.find().sort({ demandScore: -1 }).lean();
    const opportunities = allLocations
      .filter(l => !myLocations.includes(l.city))
      .slice(0, 6)
      .map(l => ({
        location: l.locationName,
        city: l.city,
        demandScore: l.demandScore,
        competition: l.totalVehicles < 5 ? 'Low' : l.totalVehicles < 15 ? 'Medium' : 'High',
        revenuePotential: l.totalRevenue > 10000 ? 'High' : l.totalRevenue > 3000 ? 'Medium' : 'Low',
        expectedMonthlyRevenue: Math.round((l.totalRevenue || 0) / Math.max(l.totalVehicles, 1)),
        latitude: l.latitude,
        longitude: l.longitude
      }));

    res.json(opportunities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
