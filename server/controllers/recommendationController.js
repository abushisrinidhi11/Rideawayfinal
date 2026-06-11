const Car = require('../models/Car');
const Booking = require('../models/Booking');
const Wishlist = require('../models/Wishlist');
const Review = require('../models/Review');
const CarView = require('../models/CarView');
const UserPreference = require('../models/UserPreference');
const { parseSearchWithAI } = require('../utils/gemini');
const { parseSearchQuery } = require('../utils/nlpSearch');

// Haversine distance in km
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Track user activity
exports.trackView = async (req, res) => {
  try {
    const { id: carId } = req.params;
    const userId = req.user?._id;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    await CarView.create({ car: carId, user: userId || null, ip });
    if (userId) {
      await updatePreference(userId, 'view', carId);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.trackWishlist = async (req, res) => {
  try {
    const { carId } = req.params;
    const userId = req.user?._id;
    if (userId) {
      await updatePreference(userId, 'wishlist', carId);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.trackBooking = async (req, res) => {
  try {
    const { carId, bookingId, amount } = req.body;
    const userId = req.user?._id;
    if (userId) {
      await updatePreference(userId, 'booking', carId, { bookingId, amount });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update user preference document
async function updatePreference(userId, action, carId, extra = {}) {
  const pref = await UserPreference.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId } },
    { upsert: true, new: true }
  );
  const car = await Car.findById(carId).lean();
  if (!car) return;

  if (action === 'view') {
    const existing = pref.viewedVehicles.find(v => v.car?.toString() === carId);
    if (existing) {
      existing.count += 1;
      existing.lastViewed = new Date();
    } else {
      pref.viewedVehicles.push({ car: carId, count: 1 });
    }
    // Update preferred types/brands
    if (car.vehicleType && !pref.preferredVehicleTypes.includes(car.vehicleType)) {
      pref.preferredVehicleTypes.push(car.vehicleType);
    }
    if (car.brand && !pref.preferredBrands.includes(car.brand)) {
      pref.preferredBrands.push(car.brand);
    }
  }
  if (action === 'wishlist') {
    const exists = pref.wishlistVehicles.find(w => w.car?.toString() === carId);
    if (!exists) pref.wishlistVehicles.push({ car: carId });
  }
  if (action === 'booking') {
    pref.bookingHistory.push({ car: carId, booking: extra.bookingId, amount: extra.amount });
    // Recalculate average budget
    const allAmounts = pref.bookingHistory.map(b => b.amount || 0).filter(Boolean);
    if (allAmounts.length > 0) {
      pref.averageBudget = Math.round(allAmounts.reduce((a, b) => a + b, 0) / allAmounts.length);
    }
    if (car.pricePerDay) {
      const prices = pref.bookingHistory.map(b => b.amount || 0).filter(Boolean);
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      pref.budgetRange = { min, max };
    }
  }
  pref.lastUpdated = new Date();
  await pref.save();
}

// ===== AI ENHANCEMENT UTILITIES =====

// 1. Collaborative Filtering: users who booked X also booked Y
async function getCollaborativeScores(userId) {
  const userBookings = await Booking.find({ renter: userId }).distinct('car');
  if (userBookings.length === 0) return {};
  const coBookings = await Booking.find({
    car: { $in: userBookings },
    renter: { $ne: userId }
  }).distinct('renter');
  if (coBookings.length === 0) return {};
  const similarUserBookings = await Booking.find({
    renter: { $in: coBookings },
    car: { $nin: userBookings }
  }).populate('car', '_id').lean();
  const scores = {};
  similarUserBookings.forEach(b => {
    const id = b.car?._id?.toString();
    if (id) scores[id] = (scores[id] || 0) + 1;
  });
  const max = Math.max(...Object.values(scores).concat([1]));
  Object.keys(scores).forEach(k => { scores[k] = (scores[k] / max) * 100; });
  return scores;
}

// 2. Time-decay weighting: recent activity weighted higher
function timeDecayScore(dateStr, halfLifeDays = 14) {
  const daysAgo = (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24);
  return Math.exp(-daysAgo / halfLifeDays);
}

function computeTimeDecayHistory(pref, carId) {
  let score = 0;
  pref.viewedVehicles?.forEach(v => {
    if (v.car?.toString() === carId) {
      score += 25 * timeDecayScore(v.lastViewed || v.viewedAt || Date.now(), 7);
    }
  });
  pref.wishlistVehicles?.forEach(w => {
    if (w.car?.toString() === carId) {
      score += 40 * timeDecayScore(w.addedAt || w.createdAt || Date.now(), 14);
    }
  });
  pref.bookingHistory?.forEach(b => {
    if (b.car?.toString() === carId) {
      score += 35 * timeDecayScore(b.bookedAt || b.createdAt || Date.now(), 30);
    }
  });
  return Math.min(score, 100);
}

// 3. Seasonal adjustments based on current month
function getSeasonalBoost(vehicleType) {
  const month = new Date().getMonth(); // 0-11
  // Summer (Mar-Jun: 2-5): boost Convertible, Sports
  // Monsoon (Jul-Oct: 6-9): boost SUV, Hatchback
  // Winter (Nov-Feb: 10-1): boost SUV, Sedan
  const summerBoost = { 'Sports': 15, 'Convertible': 20, 'Luxury': 5 };
  const monsoonBoost = { 'SUV': 15, 'Hatchback': 10, 'Truck': 5 };
  const winterBoost = { 'SUV': 10, 'Sedan': 10, 'Luxury': 5 };

  if (month >= 2 && month <= 5) return summerBoost[vehicleType] || 0;
  if (month >= 6 && month <= 9) return monsoonBoost[vehicleType] || 0;
  return winterBoost[vehicleType] || 0;
}

// 4. Price Elasticity: allow +/- 20% budget range
function computeElasticBudgetScore(price, avgBudget) {
  if (!avgBudget || avgBudget <= 0) return 50;
  const elasticity = 0.20;
  const lower = avgBudget * (1 - elasticity);
  const upper = avgBudget * (1 + elasticity);
  if (price >= lower && price <= upper) return 100;
  const diff = price < lower ? lower - price : price - upper;
  const range = avgBudget * elasticity;
  return Math.max(0, 100 - (diff / range) * 50);
}

// 5. Image-based / Visual similarity proxy using type + brand clustering
function computeVisualSimilarity(carA, carB) {
  let score = 0;
  if (carA.vehicleType === carB.vehicleType) score += 40;
  if (carA.brand === carB.brand) score += 30;
  if (Math.abs((carA.pricePerDay || 0) - (carB.pricePerDay || 0)) < 500) score += 20;
  if (carA.fuelType === carB.fuelType) score += 10;
  return score;
}

// Main recommendation engine (ENHANCED)
exports.getRecommendations = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { lat, lng, limit = 8, search } = req.query;
    const limitNum = Math.min(parseInt(limit), 20);

    // AI ENHANCEMENT 6: Smart NLP Search parsing — Gemini AI first, regex fallback
    let aiFilters = null;
    let nlpIntent = null;

    if (search) {
      // Try Gemini AI parsing first
      aiFilters = await parseSearchWithAI(search);
      // Fallback to regex parser
      nlpIntent = parseSearchQuery(search);
    }

    // Build hard filters from AI or NLP intent so we only fetch relevant cars
    const carFilter = { isActive: true };

    if (aiFilters) {
      if (aiFilters.brand) carFilter.brand = new RegExp(aiFilters.brand, 'i');
      if (aiFilters.vehicleType) carFilter.vehicleType = aiFilters.vehicleType;
      if (aiFilters.fuelType) carFilter.fuelType = aiFilters.fuelType;
      if (aiFilters.transmission) carFilter.transmission = aiFilters.transmission;
      if (aiFilters.seats) carFilter.seats = { $gte: Number(aiFilters.seats) };
      if (aiFilters.minPrice !== undefined || aiFilters.maxPrice !== undefined) {
        carFilter.pricePerDay = {};
        if (aiFilters.minPrice !== undefined) carFilter.pricePerDay.$gte = Number(aiFilters.minPrice);
        if (aiFilters.maxPrice !== undefined) carFilter.pricePerDay.$lte = Number(aiFilters.maxPrice);
      }
      if (aiFilters.location) {
        carFilter.location = { $regex: aiFilters.location, $options: 'i' };
      }
    }

    // Also apply regex NLP as fallback / supplement
    if (nlpIntent) {
      if (nlpIntent.brands?.length && !carFilter.brand) carFilter.brand = { $in: nlpIntent.brands };
      if (nlpIntent.vehicleTypes?.length && !carFilter.vehicleType) carFilter.vehicleType = { $in: nlpIntent.vehicleTypes };
      if (nlpIntent.fuelType && !carFilter.fuelType) carFilter.fuelType = nlpIntent.fuelType;
      if (nlpIntent.transmission && !carFilter.transmission) carFilter.transmission = nlpIntent.transmission;
      if (nlpIntent.seats && !carFilter.seats) carFilter.seats = { $gte: nlpIntent.seats };
      if ((nlpIntent.budget?.min !== null || nlpIntent.budget?.max !== null) && !carFilter.pricePerDay) {
        carFilter.pricePerDay = {};
        if (nlpIntent.budget.min !== null) carFilter.pricePerDay.$gte = nlpIntent.budget.min;
        if (nlpIntent.budget.max !== null) carFilter.pricePerDay.$lte = nlpIntent.budget.max;
      }
      if (nlpIntent.locations?.length && !carFilter.location) {
        carFilter.$or = nlpIntent.locations.map(l => ({
          location: { $regex: l, $options: 'i' }
        }));
      }
    }

    const [allCars, bookings, wishlistItems, reviews, views] = await Promise.all([
      Car.find(carFilter).lean(),
      Booking.find({ renter: userId }).populate('car').lean(),
      Wishlist.find({ renter: userId }).populate('car').lean(),
      Review.find().lean(),
      CarView.find().lean()
    ]);

    const pref = userId ? await UserPreference.findOne({ user: userId }).lean() : null;

    // AI ENHANCEMENT 1: Collaborative Filtering
    const collaborativeScores = userId ? await getCollaborativeScores(userId) : {};


    // Build ratings map
    const carRatings = {};
    reviews.forEach(r => {
      if (!carRatings[r.car]) carRatings[r.car] = { sum: 0, count: 0 };
      carRatings[r.car].sum += r.rating;
      carRatings[r.car].count += 1;
    });

    const viewCounts = {};
    views.forEach(v => {
      const key = v.car?.toString();
      if (key) viewCounts[key] = (viewCounts[key] || 0) + 1;
    });

    const bookingCounts = {};
    bookings.forEach(b => {
      const key = b.car?._id?.toString() || b.car?.toString();
      if (key) bookingCounts[key] = (bookingCounts[key] || 0) + 1;
    });

    const maxViews = Math.max(...Object.values(viewCounts).concat([1]));
    const maxBookings = Math.max(...Object.values(bookingCounts).concat([1]));
    const maxRating = 5;

    // AI ENHANCEMENT 5: Visual similarity - compute for user's recently viewed cars
    let visualSimilarityScores = {};
    if (pref?.viewedVehicles?.length > 0) {
      const viewedCarIds = pref.viewedVehicles.map(v => v.car?.toString()).filter(Boolean);
      const viewedCars = allCars.filter(c => viewedCarIds.includes(c._id.toString()));
      allCars.forEach(car => {
        const carId = car._id.toString();
        if (viewedCarIds.includes(carId)) return;
        let maxSim = 0;
        viewedCars.forEach(vc => {
          const sim = computeVisualSimilarity(car, vc);
          if (sim > maxSim) maxSim = sim;
        });
        visualSimilarityScores[carId] = maxSim;
      });
    }

    let scoredCars = allCars.map(car => {
      const carId = car._id.toString();
      const avgRating = carRatings[carId] ? carRatings[carId].sum / carRatings[carId].count : 0;
      const numReviews = carRatings[carId]?.count || 0;
      const numViews = viewCounts[carId] || 0;
      const numBookings = bookingCounts[carId] || 0;

      let vehiclePrefScore = 0;
      let brandPrefScore = 0;
      let budgetScore = 0;
      let locationScore = 0;
      let historyScore = 0;
      let wishlistScore = 0;

      if (pref) {
        // Vehicle type preference
        if (pref.preferredVehicleTypes?.includes(car.vehicleType)) vehiclePrefScore = 100;
        // Brand preference
        if (pref.preferredBrands?.includes(car.brand)) brandPrefScore = 100;
        // AI ENHANCEMENT 4: Price Elasticity (+/- 20%)
        const avgBudget = pref.averageBudget || 0;
        if (avgBudget > 0) {
          budgetScore = computeElasticBudgetScore(car.pricePerDay, avgBudget);
        }
        // Location match
        if (lat && lng && car.coordinates?.lat && car.coordinates?.lng) {
          const dist = haversine(Number(lat), Number(lng), car.coordinates.lat, car.coordinates.lng);
          locationScore = Math.max(0, 100 - (dist / 50) * 100);
        } else if (pref.preferredLocations?.length > 0) {
          if (pref.preferredLocations.some(l => car.location?.toLowerCase().includes(l?.toLowerCase()))) {
            locationScore = 80;
          }
        }
        // AI ENHANCEMENT 2: Time-decay weighted history
        historyScore = computeTimeDecayHistory(pref, carId);
        wishlistScore = pref.wishlistVehicles?.some(w => w.car?.toString() === carId) ? 100 : 0;
      }

      // AI ENHANCEMENT 6: NLP intent boost
      let nlpScore = 0;
      if (nlpIntent) {
        if (nlpIntent.vehicleTypes?.includes(car.vehicleType)) nlpScore += 30;
        if (nlpIntent.brands?.includes(car.brand)) nlpScore += 25;
        if (nlpIntent.budget?.max && car.pricePerDay <= nlpIntent.budget.max) nlpScore += 20;
        if (nlpIntent.budget?.min && car.pricePerDay >= nlpIntent.budget.min) nlpScore += 20;
        if (nlpIntent.locations?.some(l => car.location?.toLowerCase().includes(l.toLowerCase()))) nlpScore += 15;
        if (nlpIntent.seats && car.seats >= nlpIntent.seats) nlpScore += 10;
        if (nlpIntent.fuelType && car.fuelType === nlpIntent.fuelType) nlpScore += 10;
        if (nlpIntent.transmission && car.transmission === nlpIntent.transmission) nlpScore += 10;
      }

      // AI ENHANCEMENT 1: Collaborative filtering score
      const collaborativeScore = collaborativeScores[carId] || 0;

      // AI ENHANCEMENT 5: Visual similarity score
      const visualScore = visualSimilarityScores[carId] || 0;

      // AI ENHANCEMENT 3: Seasonal boost
      const seasonalBoost = getSeasonalBoost(car.vehicleType);

      // Base scores
      const ratingScore = numReviews > 0 ? (avgRating / maxRating) * 100 : 50;
      const trendingScore = (numBookings / maxBookings) * 60 + (numViews / maxViews) * 40;
      const newScore = (Date.now() - new Date(car.createdAt).getTime()) < 7 * 24 * 60 * 60 * 1000 ? 20 : 0;

      // Weighted total with AI enhancements
      const totalScore = Math.round(
        vehiclePrefScore * 0.12 +
        brandPrefScore * 0.08 +
        budgetScore * 0.12 +
        locationScore * 0.10 +
        historyScore * 0.10 +
        ratingScore * 0.10 +
        trendingScore * 0.08 +
        collaborativeScore * 0.10 +
        visualScore * 0.05 +
        seasonalBoost * 0.05 +
        nlpScore * 0.05 +
        newScore * 0.05
      );

      // Generate explanation with AI reasons
      let reasons = [];
      if (vehiclePrefScore >= 80) reasons.push(`You frequently view ${car.vehicleType} vehicles`);
      if (brandPrefScore >= 80) reasons.push(`You like ${car.brand} vehicles`);
      if (budgetScore >= 70) reasons.push('Within your rental budget');
      if (locationScore >= 70) reasons.push('Near your preferred location');
      if (wishlistScore >= 80) reasons.push('In your wishlist');
      if (collaborativeScore >= 50) reasons.push('Users like you booked this');
      if (visualScore >= 50) reasons.push(`Similar to vehicles you viewed`);
      if (seasonalBoost >= 10) {
        const season = new Date().getMonth() >= 2 && new Date().getMonth() <= 5 ? 'summer' :
                       new Date().getMonth() >= 6 && new Date().getMonth() <= 9 ? 'monsoon' : 'winter';
        reasons.push(`Great for ${season} drives`);
      }
      if (nlpScore >= 30 && nlpIntent) reasons.push(`Matches your "${search}" search`);
      if (ratingScore >= 80) reasons.push('Highly rated by users');
      if (trendingScore >= 60) reasons.push('Trending now');
      if (newScore > 0) reasons.push('Recently listed');
      if (reasons.length === 0) reasons.push('Popular choice');

      return {
        ...car,
        recommendationScore: Math.min(totalScore, 100),
        averageRating: numReviews > 0 ? Number(avgRating.toFixed(1)) : 0,
        numReviews,
        numViews,
        numBookings,
        reasons,
        badge: totalScore >= 90 ? 'Best Match' : totalScore >= 75 ? 'Trending' : totalScore >= 60 ? 'Budget Friendly' : 'Popular'
      };
    });

    scoredCars.sort((a, b) => b.recommendationScore - a.recommendationScore);
    res.json(scoredCars.slice(0, limitNum));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Trending vehicles
exports.getTrending = async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    const days = period === 'day' ? 1 : period === 'week' ? 7 : period === 'month' ? 30 : 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [bookings, views, wishlistItems, reviews] = await Promise.all([
      Booking.find({ createdAt: { $gte: since } }).populate('car').lean(),
      CarView.find({ viewedAt: { $gte: since } }).lean(),
      Wishlist.find({ createdAt: { $gte: since } }).lean(),
      Review.find({ createdAt: { $gte: since } }).lean()
    ]);

    const allCars = await Car.find({ isActive: true }).lean();
    const carRatings = {};
    reviews.forEach(r => {
      if (!carRatings[r.car]) carRatings[r.car] = { sum: 0, count: 0 };
      carRatings[r.car].sum += r.rating;
      carRatings[r.car].count += 1;
    });

    const counts = {};
    bookings.forEach(b => {
      const id = b.car?._id?.toString() || b.car?.toString();
      if (id) counts[id] = { ...counts[id], bookings: (counts[id]?.bookings || 0) + 1 };
    });
    views.forEach(v => {
      const id = v.car?.toString();
      if (id) counts[id] = { ...counts[id], views: (counts[id]?.views || 0) + 1 };
    });
    wishlistItems.forEach(w => {
      const id = w.car?.toString();
      if (id) counts[id] = { ...counts[id], wishlists: (counts[id]?.wishlists || 0) + 1 };
    });

    const maxBookings = Math.max(...Object.values(counts).map(c => c.bookings || 0).concat([1]));
    const maxViews = Math.max(...Object.values(counts).map(c => c.views || 0).concat([1]));
    const maxWishlists = Math.max(...Object.values(counts).map(c => c.wishlists || 0).concat([1]));

    let trending = allCars.map(car => {
      const id = car._id.toString();
      const c = counts[id] || { bookings: 0, views: 0, wishlists: 0 };
      const avgRating = carRatings[id] ? carRatings[id].sum / carRatings[id].count : 0;
      const numReviews = carRatings[id]?.count || 0;

      const score =
        (c.bookings / maxBookings) * 40 +
        (c.views / maxViews) * 30 +
        (c.wishlists / maxWishlists) * 15 +
        (avgRating / 5) * 15;

      return {
        ...car,
        trendScore: Math.round(score),
        bookings: c.bookings,
        views: c.views,
        wishlists: c.wishlists,
        averageRating: numReviews > 0 ? Number(avgRating.toFixed(1)) : 0,
        numReviews
      };
    });

    trending.sort((a, b) => b.trendScore - a.trendScore);
    res.json(trending.slice(0, 10));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// AI Insights for a user
exports.getInsights = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) return res.json(null);

    const [pref, bookings, wishlist] = await Promise.all([
      UserPreference.findOne({ user: userId }).lean(),
      Booking.find({ renter: userId }).populate('car').lean(),
      Wishlist.find({ renter: userId }).populate('car').lean()
    ]);

    if (!pref && bookings.length === 0 && wishlist.length === 0) {
      return res.json(null);
    }

    const typeCounts = {};
    const brandCounts = {};
    const locationCounts = {};
    const allPrices = [];

    bookings.forEach(b => {
      if (b.car?.vehicleType) typeCounts[b.car.vehicleType] = (typeCounts[b.car.vehicleType] || 0) + 1;
      if (b.car?.brand) brandCounts[b.car.brand] = (brandCounts[b.car.brand] || 0) + 1;
      if (b.car?.location) locationCounts[b.car.location] = (locationCounts[b.car.location] || 0) + 1;
      if (b.car?.pricePerDay) allPrices.push(b.car.pricePerDay);
    });
    wishlist.forEach(w => {
      if (w.car?.vehicleType) typeCounts[w.car.vehicleType] = (typeCounts[w.car.vehicleType] || 0) + 1;
      if (w.car?.brand) brandCounts[w.car.brand] = (brandCounts[w.car.brand] || 0) + 1;
      if (w.car?.location) locationCounts[w.car.location] = (locationCounts[w.car.location] || 0) + 1;
      if (w.car?.pricePerDay) allPrices.push(w.car.pricePerDay);
    });

    const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Sedan';
    const topBrand = Object.entries(brandCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Toyota';
    const topLocation = Object.entries(locationCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Hyderabad';
    const avgPrice = allPrices.length > 0 ? Math.round(allPrices.reduce((a, b) => a + b, 0) / allPrices.length) : 0;
    const totalBookings = bookings.length;
    const totalWishlist = wishlist.length;

    // Frequency
    const firstBooking = bookings.length > 0 ? new Date(bookings[bookings.length - 1].createdAt) : null;
    const daysActive = firstBooking ? Math.max(1, Math.ceil((Date.now() - firstBooking.getTime()) / (86400000))) : 1;
    const frequency = totalBookings > 0 ? totalBookings / daysActive : 0;
    const frequencyLabel = frequency > 0.3 ? 'High' : frequency > 0.1 ? 'Medium' : 'Low';

    res.json({
      preferredType: topType,
      preferredBrand: topBrand,
      preferredLocation: topLocation,
      averageBudget: avgPrice,
      totalBookings,
      totalWishlist,
      frequency: frequencyLabel,
      viewedCount: pref?.viewedVehicles?.length || 0,
      budgetRange: pref?.budgetRange || { min: 0, max: 0 }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Similar vehicles on detail page
exports.getSimilar = async (req, res) => {
  try {
    const { id } = req.params;
    const car = await Car.findById(id).lean();
    if (!car) return res.status(404).json({ message: 'Car not found' });

    const similar = await Car.find({
      _id: { $ne: id },
      isActive: true,
      $or: [
        { vehicleType: car.vehicleType },
        { brand: car.brand },
        { location: new RegExp(car.location?.split(',')[0]?.trim() || car.location, 'i') }
      ],
      pricePerDay: { $gte: car.pricePerDay * 0.6, $lte: car.pricePerDay * 1.4 }
    }).limit(8).lean();

    res.json(similar);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin analytics for recommendations
exports.getRecommendationAnalytics = async (req, res) => {
  try {
    const [views, bookings, wishlist, preferences] = await Promise.all([
      CarView.countDocuments(),
      Booking.countDocuments(),
      Wishlist.countDocuments(),
      UserPreference.countDocuments()
    ]);

    const topViewedAgg = await CarView.aggregate([
      { $group: { _id: '$car', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'cars', localField: '_id', foreignField: '_id', as: 'car' } },
      { $unwind: '$car' }
    ]);

    const topBookedAgg = await Booking.aggregate([
      { $group: { _id: '$car', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'cars', localField: '_id', foreignField: '_id', as: 'car' } },
      { $unwind: '$car' }
    ]);

    // Conversion: wishlist -> booking
    const wishlistCars = await Wishlist.distinct('car');
    const wishlistBookings = await Booking.countDocuments({ car: { $in: wishlistCars } });

    res.json({
      totalViews: views,
      totalBookings: bookings,
      totalWishlist: wishlist,
      totalPreferences: preferences,
      topViewed: topViewedAgg.map(i => ({ name: i.car.name, count: i.count })),
      topBooked: topBookedAgg.map(i => ({ name: i.car.name, count: i.count })),
      wishlistConversionRate: wishlist > 0 ? Math.round((wishlistBookings / wishlist) * 100) : 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
