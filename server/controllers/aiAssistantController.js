const Car = require('../models/Car');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const User = require('../models/User');
const ChatSession = require('../models/ChatSession');
const { parseSearchQuery } = require('../utils/nlpSearch');
const { generateAIResponse } = require('../utils/gemini');

// ===== INTENT DETECTION =====

function detectIntent(message) {
  const m = message.toLowerCase();
  const intents = {
    recommend: /recommend|suggest|best|good|find|show me|look for/.test(m),
    compare: /compare|difference|vs|versus|better than/.test(m),
    pricing: /price|cost|cheap|expensive|budget|affordable|why.*price/.test(m),
    booking: /book|booking|reserve|how.*book|cancel|cancellation/.test(m),
    vehicleInfo: /spec|feature|seat|fuel|transmission|engine|mileage/.test(m),
    location: /where|location|near|area|city|place/.test(m),
    trip: /family|road trip|business|airport|weekend|wedding|long distance/.test(m),
    owner: /my.*vehicle|my.*car|my.*earning|how.*increase|which.*earn/.test(m),
    admin: /top.*owner|top.*vehicle|platform|revenue|growth|most.*demand/.test(m),
    greeting: /hi|hello|hey|good morning|good afternoon|good evening/.test(m),
    help: /help|what.*can.*do|assist|support/.test(m),
    joke: /joke|funny|humor|laugh|crack.*joke|tell.*joke/.test(m),
  };
  const matched = Object.entries(intents).filter(([, v]) => v).map(([k]) => k);
  return matched.length > 0 ? matched[0] : 'general';
}

// ===== QUERY BUILDERS =====

async function getVehicleRecommendations(query, userId, context) {
  const nlp = parseSearchQuery(query);
  const filter = { isActive: true, available: true };

  if (nlp.vehicleTypes?.length) filter.vehicleType = { $in: nlp.vehicleTypes };
  if (nlp.brands?.length) filter.brand = { $in: nlp.brands };
  if (nlp.fuelType) filter.fuelType = nlp.fuelType;
  if (nlp.transmission) filter.transmission = nlp.transmission;
  if (nlp.seats) filter.seats = { $gte: nlp.seats };
  if (nlp.budget?.max) filter.pricePerDay = { ...filter.pricePerDay, $lte: nlp.budget.max };
  if (nlp.budget?.min) filter.pricePerDay = { ...filter.pricePerDay, $gte: nlp.budget.min };
  if (nlp.locations?.length) {
    const locRegex = new RegExp(nlp.locations.join('|'), 'i');
    filter.location = locRegex;
  }

  let cars = await Car.find(filter).populate('owner', 'name').limit(5).lean();

  // Get ratings
  const carIds = cars.map(c => c._id.toString());
  const reviews = await Review.find({ car: { $in: carIds } }).lean();
  const ratingMap = {};
  reviews.forEach(r => {
    if (!ratingMap[r.car]) ratingMap[r.car] = { sum: 0, count: 0 };
    ratingMap[r.car].sum += r.rating;
    ratingMap[r.car].count += 1;
  });

  cars = cars.map(c => {
    const r = ratingMap[c._id.toString()];
    return {
      ...c,
      avgRating: r ? (r.sum / r.count).toFixed(1) : 0,
      reviewCount: r ? r.count : 0
    };
  });

  // Sort by relevance
  cars.sort((a, b) => {
    let scoreA = 0, scoreB = 0;
    if (nlp.vehicleTypes?.includes(a.vehicleType)) scoreA += 10;
    if (nlp.brands?.includes(a.brand)) scoreA += 5;
    scoreA += (a.avgRating || 0) * 2;
    if (nlp.vehicleTypes?.includes(b.vehicleType)) scoreB += 10;
    if (nlp.brands?.includes(b.brand)) scoreB += 5;
    scoreB += (b.avgRating || 0) * 2;
    return scoreB - scoreA;
  });

  return cars.slice(0, 4);
}

async function getTripRecommendations(tripType) {
  const tripFilters = {
    family: { seats: { $gte: 5 }, vehicleType: { $in: ['SUV', 'Sedan'] } },
    road: { vehicleType: { $in: ['SUV', 'Sports'] }, fuelType: { $in: ['Diesel', 'Gasoline'] } },
    business: { vehicleType: { $in: ['Luxury', 'Sedan'] } },
    airport: { vehicleType: { $in: ['Sedan', 'Luxury'] }, seats: { $gte: 4 } },
    weekend: { vehicleType: { $in: ['Convertible', 'SUV', 'Sports'] } },
    wedding: { vehicleType: { $in: ['Luxury', 'Sedan'] } },
    long: { vehicleType: { $in: ['SUV', 'Sedan'] }, fuelType: { $in: ['Diesel', 'Hybrid'] } }
  };

  const filter = { isActive: true, available: true, ...tripFilters[tripType] || {} };
  const cars = await Car.find(filter).populate('owner', 'name').lean().limit(5);

  const carIds = cars.map(c => c._id.toString());
  const reviews = await Review.find({ car: { $in: carIds } }).lean();
  const ratingMap = {};
  reviews.forEach(r => {
    if (!ratingMap[r.car]) ratingMap[r.car] = { sum: 0, count: 0 };
    ratingMap[r.car].sum += r.rating;
    ratingMap[r.car].count += 1;
  });

  return cars.map(c => ({
    ...c,
    avgRating: ratingMap[c._id.toString()] ? (ratingMap[c._id.toString()].sum / ratingMap[c._id.toString()].count).toFixed(1) : 0,
    reviewCount: ratingMap[c._id.toString()]?.count || 0
  }));
}

async function getOwnerInsights(userId) {
  const [cars, bookings] = await Promise.all([
    Car.find({ owner: userId }).lean(),
    Booking.find({ owner: userId }).populate('car').lean()
  ]);

  const paidBookings = bookings.filter(b => b.paymentStatus === 'paid');
  const totalRevenue = paidBookings.reduce((s, b) => s + (b.totalAmount || 0), 0);
  const topCar = paidBookings.reduce((map, b) => {
    if (!b.car) return map;
    const id = b.car._id.toString();
    map[id] = (map[id] || 0) + (b.totalAmount || 0);
    return map;
  }, {});
  const topCarId = Object.entries(topCar).sort((a, b) => b[1] - a[1])[0]?.[0];
  const topCarName = topCarId ? cars.find(c => c._id.toString() === topCarId)?.name : null;

  return { totalRevenue, totalCars: cars.length, totalBookings: bookings.length, topCarName };
}

async function getAdminInsights() {
  const [totalBookings, totalRevenue, topLocations, categoryDemand] = await Promise.all([
    Booking.countDocuments(),
    Booking.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $lookup: { from: 'cars', localField: 'car', foreignField: '_id', as: 'car' } },
      { $unwind: '$car' },
      { $group: { _id: '$car.location', revenue: { $sum: '$totalAmount' }, bookings: { $sum: 1 } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 }
    ]),
    Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $lookup: { from: 'cars', localField: 'car', foreignField: '_id', as: 'car' } },
      { $unwind: '$car' },
      { $group: { _id: '$car.vehicleType', revenue: { $sum: '$totalAmount' }, bookings: { $sum: 1 } } },
      { $sort: { revenue: -1 } }
    ])
  ]);

  return {
    totalBookings,
    totalRevenue: totalRevenue[0]?.total || 0,
    topLocations: topLocations.map(l => ({ location: l._id, revenue: l.revenue, bookings: l.bookings })),
    categoryDemand: categoryDemand.map(c => ({ category: c._id, revenue: c.revenue, bookings: c.bookings }))
  };
}

async function explainPricing(carId) {
  const car = await Car.findById(carId).lean();
  if (!car) return null;
  const similar = await Car.find({
    vehicleType: car.vehicleType,
    _id: { $ne: car._id },
    isActive: true
  }).lean();

  const avgPrice = similar.length > 0
    ? similar.reduce((s, c) => s + c.pricePerDay, 0) / similar.length
    : car.pricePerDay;

  const reviews = await Review.find({ car: carId }).lean();
  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return {
    carName: car.name,
    pricePerDay: car.pricePerDay,
    avgSimilarPrice: Math.round(avgPrice),
    priceDiff: Math.round(((car.pricePerDay - avgPrice) / Math.max(avgPrice, 1)) * 100),
    avgRating,
    reviewCount: reviews.length,
    location: car.location,
    vehicleType: car.vehicleType,
    brand: car.brand
  };
}

// ===== MAIN CHAT HANDLER =====

exports.chat = async (req, res) => {
  try {
    const { message, sessionId, context = {} } = req.body;
    const userId = req.user?._id;
    const role = req.user?.role || 'renter';

    if (!message) return res.status(400).json({ message: 'Message required' });

    // Save user message
    let session = await ChatSession.findOne({ sessionId, user: userId });
    if (!session) {
      session = await ChatSession.create({ user: userId, sessionId, context: { ...context, userRole: role } });
    }
    session.messages.push({ role: 'user', content: message });
    session.lastActivity = new Date();
    await session.save();

    const intent = detectIntent(message);
    let response = { type: 'text', content: '', vehicles: [], insights: {}, suggestions: [] };

    // GREETING
    if (intent === 'greeting') {
      response.content = `Hey there! I'm RideAway AI, your personal vehicle rental assistant. I can help you find the perfect vehicle, compare options, check pricing, and even guide you through booking. What are you looking for today?`;
      response.suggestions = ['Suggest SUV under ₹2500', 'Best car for family trip', 'Vehicles available tomorrow', 'Luxury cars near me'];
    }

    // HELP
    else if (intent === 'help') {
      response.content = `I can help you with:\n\n• Find and recommend vehicles\n• Compare vehicles side by side\n• Explain pricing and demand\n• Suggest vehicles for your trip type\n• Help with booking steps\n• Answer cancellation policy\n• Show owner insights (if you're an owner)\n• Show platform analytics (if you're an admin)\n\nJust ask me anything!`;
    }

    // RECOMMEND / VEHICLE DISCOVERY
    else if (intent === 'recommend' || intent === 'trip' || intent === 'location') {
      const cars = await getVehicleRecommendations(message, userId, context);
      if (cars.length > 0) {
        response.content = `I found ${cars.length} great options for you. Here are my top picks based on your request:`;
        response.vehicles = cars;
      } else {
        response.content = `I couldn't find vehicles matching all your criteria. Try broadening your search — for example, increase your budget range or try a different location.`;
        const fallback = await Car.find({ isActive: true, available: true }).limit(3).lean();
        response.vehicles = fallback;
      }
      response.suggestions = ['Show cheaper options', 'Show premium options', 'Compare top 2'];
    }

    // PRICING
    else if (intent === 'pricing') {
      if (context.carId) {
        const pricing = await explainPricing(context.carId);
        if (pricing) {
          const diffText = pricing.priceDiff > 10
            ? `priced ${pricing.priceDiff}% higher than similar ${pricing.vehicleType}s`
            : pricing.priceDiff < -10
            ? `a great deal at ${Math.abs(pricing.priceDiff)}% below market average`
            : `competitively priced at market rate`;

          response.content = `**${pricing.carName}** is ${diffText} at **$${pricing.pricePerDay}/day**.\n\nFactors influencing the price:\n• Vehicle type: ${pricing.vehicleType}\n• Brand: ${pricing.brand}\n• Location: ${pricing.location}\n• Rating: ${pricing.avgRating}/5 (${pricing.reviewCount} reviews)\n• Market average for similar: $${pricing.avgSimilarPrice}/day`;
        } else {
          response.content = `I couldn't find pricing details for this vehicle.`;
        }
      } else {
        const cars = await getVehicleRecommendations(message, userId, context);
        if (cars.length > 0) {
          response.content = `Here are vehicles in your budget range:`;
          response.vehicles = cars;
        } else {
          response.content = `Pricing varies by vehicle type, location, and demand. SUVs typically range from $40-100/day, Sedans from $30-70/day, and Luxury from $80-200/day. What type are you looking for?`;
        }
      }
    }

    // BOOKING
    else if (intent === 'booking') {
      if (/cancel/.test(message.toLowerCase())) {
        response.content = `You can cancel a booking from **My Bookings** page before the pickup date. If cancelled within 24 hours of booking, you get a full refund. Later cancellations may incur a fee based on how close to pickup. Go to /my-bookings to manage your reservations.`;
      } else {
        response.content = `Booking is easy! Here's how:\n\n1. Find a vehicle you like\n2. Click **Book Now** on the vehicle page\n3. Select pickup date, return date, and location\n4. Review the total cost\n5. Pay securely via UPI, Card, or Wallet\n6. Get instant confirmation\n\nNeed help finding a vehicle first?`;
        response.suggestions = ['Find vehicles near me', 'Show available tomorrow'];
      }
    }

    // VEHICLE INFO
    else if (intent === 'vehicleInfo') {
      if (context.carId) {
        const car = await Car.findById(context.carId).lean();
        if (car) {
          response.content = `**${car.name}** Specs:\n\n• Brand: ${car.brand}\n• Model: ${car.model}\n• Year: ${car.year}\n• Type: ${car.vehicleType}\n• Seats: ${car.seats}\n• Fuel: ${car.fuelType}\n• Transmission: ${car.transmission}\n• Location: ${car.location}\n• Price: $${car.pricePerDay}/day`;
        }
      } else {
        response.content = `I can tell you about any vehicle's specs, features, and capabilities. Which vehicle are you interested in?`;
      }
    }

    // OWNER INSIGHTS
    else if (intent === 'owner' && role === 'owner') {
      const insights = await getOwnerInsights(userId);
      response.content = `Your fleet overview:\n\n• Total vehicles: ${insights.totalCars}\n• Total bookings: ${insights.totalBookings}\n• Total revenue: $${insights.totalRevenue.toLocaleString()}\n• Top earner: ${insights.topCarName || 'N/A'}\n\nTip: Check your Analytics page for detailed forecasting.`;
      response.suggestions = ['How to increase bookings', 'Best location for my vehicles'];
    }

    // ADMIN INSIGHTS
    else if (intent === 'admin' && role === 'admin') {
      const insights = await getAdminInsights();
      response.content = `Platform Overview:\n\n• Total bookings: ${insights.totalBookings}\n• Total revenue: $${insights.totalRevenue.toLocaleString()}\n• Top location: ${insights.topLocations[0]?.location || 'N/A'} ($${insights.topLocations[0]?.revenue.toLocaleString()})\n• Most demanded category: ${insights.categoryDemand[0]?.category || 'N/A'} (${insights.categoryDemand[0]?.bookings} bookings)`;
      response.insights = insights;
      response.suggestions = ['Show top owners', 'Show revenue forecast', 'Most demanded locations'];
    }

    // JOKE
    else if (intent === 'joke') {
      const jokes = [
        "Why don't cars ever get tired? Because they have auto-rest!",
        "What do you call a car that's always sleepy? A yawn-don't!",
        "Why did the car go to therapy? It had too many emotional breakdowns!",
        "What kind of car does a Jedi drive? A Toy-yoda!",
        "Why was the car so good at school? It had excellent drive!",
        "What do you call a car that's a magician? A transport-illusion!",
        "Why did the car blush? Because it saw the gas pump!",
        "What do you call a car that loves to sing? A car-aoke machine!"
      ];
      const randomJoke = jokes[Math.floor(Math.random() * jokes.length)];
      response.content = `${randomJoke}\n\nWant to find a vehicle now? 😄`;
      response.suggestions = ['Find SUV under $3000', 'Best for family trip', 'Show available vehicles'];
    }

    // COMPARE
    else if (intent === 'compare') {
      const nlp = parseSearchQuery(message);
      const cars = await Car.find({
        isActive: true,
        available: true,
        ...(nlp.vehicleTypes?.length && { vehicleType: { $in: nlp.vehicleTypes } }),
        ...(nlp.brands?.length && { brand: { $in: nlp.brands } })
      }).limit(3).lean();

      if (cars.length >= 2) {
        const [a, b] = cars;
        response.content = `Here's a comparison:\n\n**${a.name}** vs **${b.name}**\n\n• Price: $${a.pricePerDay} vs $${b.pricePerDay}/day\n• Seats: ${a.seats} vs ${b.seats}\n• Fuel: ${a.fuelType} vs ${b.fuelType}\n• Transmission: ${a.transmission} vs ${b.transmission}\n• Type: ${a.vehicleType} vs ${b.vehicleType}`;
        response.vehicles = cars.slice(0, 2);
      } else {
        response.content = `I need at least 2 vehicles to compare. Try asking for vehicles in a specific category or location.`;
      }
    }

    // FALLBACK — use Gemini for general queries
    else {
      const aiRes = await generateAIResponse(
        `You are RideAway AI, a helpful vehicle rental assistant. The user asked: "${message}". ` +
        `If this is about vehicles, rentals, cars, or travel, answer helpfully. ` +
        `Otherwise, answer as a friendly assistant but keep it brief. ` +
        `Do not mention that you are an AI model.`
      );

      if (aiRes.success) {
        response.content = aiRes.content;
      } else {
        response.content = `I'm here to help with vehicle rentals! I can find vehicles, explain pricing, suggest trip types, or guide you through booking. What would you like to know?`;
      }
      response.suggestions = ['Find SUV under $3000', 'Best for family trip', 'How to book', 'Explain pricing'];
    }

    // Save assistant response
    const safeVehicles = Array.isArray(response.vehicles)
      ? response.vehicles.map(v => (v && v._id ? v._id.toString() : null)).filter(Boolean)
      : [];
    session.messages.push({
      role: 'assistant',
      content: response.content,
      metadata: { type: response.type, vehicles: safeVehicles }
    });
    await session.save();

    res.json(response);
  } catch (err) {
    console.error('AI Assistant chat error:', err.message, err.stack);
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const { sessionId } = req.query;
    const session = await ChatSession.findOne({ sessionId, user: req.user._id }).lean();
    if (!session) return res.json({ messages: [] });
    res.json({ messages: session.messages, context: session.context });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.clearHistory = async (req, res) => {
  try {
    const { sessionId } = req.body;
    await ChatSession.findOneAndUpdate(
      { sessionId, user: req.user._id },
      { $set: { messages: [] } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
