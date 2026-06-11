const Booking = require('../models/Booking');
const Car = require('../models/Car');
const Review = require('../models/Review');
const User = require('../models/User');

// Helper: date range
function daysAgo(n) { return new Date(Date.now() - n * 86400000); }
function startOfWeek(d) { const day = d.getDay(); return new Date(d.getTime() - day * 86400000); }
function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function formatDate(d) { return d.toISOString().split('T')[0]; }
function addDays(d, n) { return new Date(d.getTime() + n * 86400000); }

// ===== FORECASTING ENGINE =====

function computeConfidence(dataPoints, trendConsistency) {
  const minPoints = Math.max(1, dataPoints);
  const pointScore = Math.min(minPoints / 10, 1) * 60;
  const trendScore = trendConsistency * 40;
  return Math.round(pointScore + trendScore);
}

function linearRegression(values) {
  const n = values.length;
  if (n < 2) return { slope: 0, intercept: values[0] || 0 };
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  values.forEach((y, i) => {
    sumX += i;
    sumY += y;
    sumXY += i * y;
    sumXX += i * i;
  });
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

function seasonalFactor(month) {
  // Peak: Nov-Jan (winter trips), Mar-Apr (summer), Sep-Oct (festivals)
  const factors = [1.15, 1.05, 1.10, 1.20, 1.15, 0.90, 0.85, 0.90, 1.10, 1.20, 1.25, 1.30];
  return factors[month];
}

// ===== OWNER FORECAST ENDPOINTS =====

exports.getRevenueForecast = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const now = new Date();
    const past90 = daysAgo(90);
    const past30 = daysAgo(30);
    const past7 = daysAgo(7);

    const [allBookings, cars] = await Promise.all([
      Booking.find({ owner: ownerId, createdAt: { $gte: past90 } }).lean(),
      Car.find({ owner: ownerId }).lean()
    ]);

    const paidBookings = allBookings.filter(b => b.paymentStatus === 'paid');
    const totalCars = cars.length;

    // Daily revenue for past 90 days
    const dailyRevenue = {};
    for (let i = 0; i < 90; i++) {
      dailyRevenue[formatDate(daysAgo(i))] = 0;
    }
    paidBookings.forEach(b => {
      const d = formatDate(new Date(b.createdAt));
      if (dailyRevenue[d] !== undefined) dailyRevenue[d] += b.totalAmount || 0;
    });
    const dailyValues = Object.values(dailyRevenue).reverse();

    // Weekly revenue (past 12 weeks)
    const weeklyRevenue = [];
    for (let w = 11; w >= 0; w--) {
      const weekStart = startOfWeek(daysAgo(w * 7));
      const weekEnd = addDays(weekStart, 7);
      const sum = paidBookings
        .filter(b => new Date(b.createdAt) >= weekStart && new Date(b.createdAt) < weekEnd)
        .reduce((s, b) => s + (b.totalAmount || 0), 0);
      weeklyRevenue.push({ week: formatDate(weekStart), revenue: sum, bookings: paidBookings.filter(b => new Date(b.createdAt) >= weekStart && new Date(b.createdAt) < weekEnd).length });
    }

    // Regression for trend
    const weeklyValues = weeklyRevenue.map(w => w.revenue);
    const { slope, intercept } = linearRegression(weeklyValues);

    // Next week forecast (7 days)
    const nextWeekStart = startOfWeek(now);
    const weekTrend = Math.max(slope, 0);
    const baseWeekRevenue = weeklyValues[weeklyValues.length - 1] || (paidBookings.length > 0 ? paidBookings.reduce((s, b) => s + b.totalAmount, 0) / 12 : 0);
    const nextWeekForecast = Math.round(baseWeekRevenue + weekTrend);

    // Next month forecast
    const currentMonthRevenue = paidBookings
      .filter(b => new Date(b.createdAt) >= startOfMonth(now))
      .reduce((s, b) => s + (b.totalAmount || 0), 0);
    const nextMonth = (now.getMonth() + 1) % 12;
    const nextMonthForecast = Math.round(currentMonthRevenue * seasonalFactor(nextMonth) / seasonalFactor(now.getMonth()));

    // Confidence
    const trendConsistency = weeklyValues.length > 2 ?
      Math.abs(weeklyValues[weeklyValues.length - 1] - weeklyValues[weeklyValues.length - 2]) /
      (Math.max(...weeklyValues) - Math.min(...weeklyValues) + 1) : 0.5;
    const weekConfidence = computeConfidence(paidBookings.length, 1 - trendConsistency);
    const monthConfidence = computeConfidence(paidBookings.length, 0.8);

    // Expected bookings
    const avgBookingsPerWeek = weeklyRevenue.reduce((s, w) => s + w.bookings, 0) / Math.max(weeklyRevenue.length, 1);
    const expectedBookingsNextWeek = Math.round(Math.max(avgBookingsPerWeek + (slope > 0 ? 1 : 0), 0));
    const avgBookingsPerMonth = paidBookings.filter(b => new Date(b.createdAt) >= startOfMonth(now)).length;
    const expectedBookingsNextMonth = Math.round(Math.max(avgBookingsPerMonth * seasonalFactor(nextMonth) / seasonalFactor(now.getMonth()), 0));

    // Trend direction
    const prevWeek = weeklyValues[weeklyValues.length - 2] || 0;
    const currWeek = weeklyValues[weeklyValues.length - 1] || 0;
    const trendPercent = prevWeek > 0 ? Math.round(((currWeek - prevWeek) / prevWeek) * 100) : 0;

    res.json({
      nextWeek: { revenue: Math.max(nextWeekForecast, 0), confidence: weekConfidence, expectedBookings: expectedBookingsNextWeek },
      nextMonth: { revenue: Math.max(nextMonthForecast, 0), confidence: monthConfidence, expectedBookings: expectedBookingsNextMonth },
      trendDirection: trendPercent >= 0 ? 'up' : 'down',
      trendPercent: Math.abs(trendPercent),
      weeklyHistory: weeklyRevenue,
      dailyRevenue: Object.entries(dailyRevenue).map(([date, revenue]) => ({ date, revenue })).reverse(),
      hasEnoughData: paidBookings.length >= 3
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOccupancyAnalytics = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const now = new Date();
    const past30 = daysAgo(30);

    const [cars, bookings] = await Promise.all([
      Car.find({ owner: ownerId }).lean(),
      Booking.find({ owner: ownerId, status: { $nin: ['cancelled', 'rejected'] } }).lean()
    ]);

    const totalCars = cars.length;
    if (totalCars === 0) return res.json({ vehicles: [], overall: { occupancyRate: 0, idleDays: 30, bookedDays: 0 } });

    const vehicleStats = cars.map(car => {
      const carBookings = bookings.filter(b => b.car.toString() === car._id.toString());
      const bookedDays = carBookings.reduce((sum, b) => sum + (b.days || 1), 0);
      const totalDays = totalCars * 30;
      const occupancyRate = Math.min((bookedDays / 30) * 100, 100);
      const revenuePerDay = carBookings.filter(b => b.paymentStatus === 'paid').reduce((s, b) => s + (b.totalAmount || 0), 0) / 30;

      return {
        carId: car._id,
        name: car.name,
        image: car.images?.[0],
        occupancyRate: Math.round(occupancyRate),
        bookedDays,
        idleDays: 30 - bookedDays,
        revenuePerDay: Math.round(revenuePerDay),
        totalBookings: carBookings.length,
        pricePerDay: car.pricePerDay
      };
    });

    const overallBookedDays = vehicleStats.reduce((s, v) => s + v.bookedDays, 0);
    const overallOccupancy = Math.round((overallBookedDays / (totalCars * 30)) * 100);

    res.json({
      vehicles: vehicleStats,
      overall: {
        occupancyRate: overallOccupancy,
        idleDays: (totalCars * 30) - overallBookedDays,
        bookedDays: overallBookedDays,
        totalVehicles: totalCars,
        revenuePerDay: Math.round(vehicleStats.reduce((s, v) => s + v.revenuePerDay, 0) / totalCars)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getVehiclePerformance = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const [cars, bookings, reviews] = await Promise.all([
      Car.find({ owner: ownerId }).lean(),
      Booking.find({ owner: ownerId }).lean(),
      Review.find().lean()
    ]);

    const carRatings = {};
    reviews.forEach(r => {
      if (!carRatings[r.car]) carRatings[r.car] = { sum: 0, count: 0 };
      carRatings[r.car].sum += r.rating;
      carRatings[r.car].count += 1;
    });

    const performance = cars.map(car => {
      const carBookings = bookings.filter(b => b.car.toString() === car._id.toString());
      const paid = carBookings.filter(b => b.paymentStatus === 'paid');
      const revenue = paid.reduce((s, b) => s + (b.totalAmount || 0), 0);
      const avgRating = carRatings[car._id.toString()] ?
        (carRatings[car._id.toString()].sum / carRatings[car._id.toString()].count).toFixed(1) : 0;
      const numReviews = carRatings[car._id.toString()]?.count || 0;

      // Revenue trend (last 2 weeks vs previous 2 weeks)
      const now = Date.now();
      const recent = paid.filter(b => new Date(b.createdAt).getTime() > now - 14 * 86400000).reduce((s, b) => s + b.totalAmount, 0);
      const previous = paid.filter(b => {
        const t = new Date(b.createdAt).getTime();
        return t > now - 28 * 86400000 && t <= now - 14 * 86400000;
      }).reduce((s, b) => s + b.totalAmount, 0);
      const trend = previous > 0 ? Math.round(((recent - previous) / previous) * 100) : 0;

      return {
        carId: car._id,
        name: car.name,
        image: car.images?.[0],
        brand: car.brand,
        model: car.model,
        vehicleType: car.vehicleType,
        revenue,
        totalBookings: carBookings.length,
        occupancyRate: Math.min(Math.round((carBookings.reduce((s, b) => s + (b.days || 1), 0) / 30) * 100), 100),
        averageRating: Number(avgRating),
        numReviews,
        revenueTrend: trend,
        pricePerDay: car.pricePerDay,
        location: car.location
      };
    });

    performance.sort((a, b) => b.revenue - a.revenue);
    res.json(performance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSeasonalAnalysis = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const now = new Date();
    const pastYear = daysAgo(365);

    const bookings = await Booking.find({ owner: ownerId, createdAt: { $gte: pastYear }, paymentStatus: 'paid' }).lean();

    // Weekday vs Weekend
    const weekday = { revenue: 0, bookings: 0 };
    const weekend = { revenue: 0, bookings: 0 };
    bookings.forEach(b => {
      const day = new Date(b.createdAt).getDay();
      if (day === 0 || day === 6) {
        weekend.revenue += b.totalAmount || 0;
        weekend.bookings += 1;
      } else {
        weekday.revenue += b.totalAmount || 0;
        weekday.bookings += 1;
      }
    });

    // Monthly trends
    const monthly = {};
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthly[key] = { revenue: 0, bookings: 0 };
    }
    bookings.forEach(b => {
      const d = new Date(b.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthly[key]) {
        monthly[key].revenue += b.totalAmount || 0;
        monthly[key].bookings += 1;
      }
    });

    // Best/worst months
    const monthlyEntries = Object.entries(monthly).map(([month, data]) => ({ month, ...data })).reverse();
    const sortedByRevenue = [...monthlyEntries].sort((a, b) => b.revenue - a.revenue);
    const bestMonth = sortedByRevenue[0];
    const worstMonth = sortedByRevenue[sortedByRevenue.length - 1];

    // Peak hours/days pattern
    const dayCounts = {};
    bookings.forEach(b => {
      const day = new Date(b.createdAt).getDay();
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });
    const bestDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    res.json({
      weekday,
      weekend,
      weekendLift: weekday.revenue > 0 ? Math.round(((weekend.revenue / Math.max(weekend.bookings, 1)) - (weekday.revenue / Math.max(weekday.bookings, 1))) / (weekday.revenue / Math.max(weekday.bookings, 1)) * 100) : 0,
      monthlyTrends: monthlyEntries,
      bestMonth,
      worstMonth,
      bestDay: bestDay ? dayNames[parseInt(bestDay[0])] : null,
      hasEnoughData: bookings.length >= 5
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDemandHeatmap = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const past90 = daysAgo(90);

    const bookings = await Booking.find({ owner: ownerId, createdAt: { $gte: past90 } }).populate('car', 'name location images').lean();

    const locationMap = {};
    bookings.forEach(b => {
      const loc = b.car?.location || b.pickupLocation || 'Unknown';
      const city = loc.split(',')[0]?.trim() || loc;
      if (!locationMap[city]) {
        locationMap[city] = { bookings: 0, revenue: 0, demandScore: 0 };
      }
      locationMap[city].bookings += 1;
      locationMap[city].revenue += b.totalAmount || 0;
    });

    const maxBookings = Math.max(...Object.values(locationMap).map(l => l.bookings), 1);
    const maxRevenue = Math.max(...Object.values(locationMap).map(l => l.revenue), 1);

    const heatmap = Object.entries(locationMap).map(([location, data]) => ({
      location,
      bookings: data.bookings,
      revenue: data.revenue,
      demandScore: Math.round((data.bookings / maxBookings) * 50 + (data.revenue / maxRevenue) * 50),
      revenueScore: Math.round((data.revenue / maxRevenue) * 100)
    })).sort((a, b) => b.demandScore - a.demandScore);

    res.json(heatmap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBusinessRecommendations = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const [cars, bookings] = await Promise.all([
      Car.find({ owner: ownerId }).lean(),
      Booking.find({ owner: ownerId }).lean()
    ]);

    const recommendations = [];

    // Recommendation 1: Weekend pricing
    const weekendBookings = bookings.filter(b => {
      const day = new Date(b.createdAt).getDay();
      return (day === 0 || day === 6) && b.paymentStatus === 'paid';
    });
    const weekdayBookings = bookings.filter(b => {
      const day = new Date(b.createdAt).getDay();
      return day >= 1 && day <= 5 && b.paymentStatus === 'paid';
    });
    if (weekendBookings.length > weekdayBookings.length * 1.5) {
      recommendations.push({
        title: 'Increase Weekend Pricing',
        description: 'Weekend demand is 50%+ higher than weekdays. Consider a 10-15% weekend premium.',
        priority: 'High',
        impact: '+15% revenue',
        icon: 'trending',
        color: 'emerald'
      });
    }

    // Recommendation 2: Underutilized vehicles
    cars.forEach(car => {
      const carBookings = bookings.filter(b => b.car.toString() === car._id.toString());
      const bookedDays = carBookings.reduce((s, b) => s + (b.days || 1), 0);
      if (bookedDays < 7 && carBookings.length < 2) {
        recommendations.push({
          title: `${car.name} is Underutilized`,
          description: `Only ${bookedDays} booked days in 30 days. Consider lowering price by 10% or enabling instant booking.`,
          priority: 'Medium',
          impact: '+8% occupancy',
          icon: 'car',
          color: 'amber'
        });
      }
    });

    // Recommendation 3: Popular vehicle type
    const typeCounts = {};
    bookings.forEach(b => {
      const car = cars.find(c => c._id.toString() === b.car.toString());
      if (car) {
        typeCounts[car.vehicleType] = (typeCounts[car.vehicleType] || 0) + 1;
      }
    });
    const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0];
    if (topType) {
      const typeRevenue = bookings
        .filter(b => {
          const car = cars.find(c => c._id.toString() === b.car.toString());
          return car && car.vehicleType === topType[0] && b.paymentStatus === 'paid';
        })
        .reduce((s, b) => s + (b.totalAmount || 0), 0);
      const avgTypeRevenue = typeRevenue / Math.max(topType[1], 1);
      const otherRevenue = bookings
        .filter(b => {
          const car = cars.find(c => c._id.toString() === b.car.toString());
          return car && car.vehicleType !== topType[0] && b.paymentStatus === 'paid';
        })
        .reduce((s, b) => s + (b.totalAmount || 0), 0);
      const otherCount = bookings.filter(b => {
        const car = cars.find(c => c._id.toString() === b.car.toString());
        return car && car.vehicleType !== topType[0];
      }).length;
      const avgOtherRevenue = otherRevenue / Math.max(otherCount, 1);

      if (avgTypeRevenue > avgOtherRevenue * 1.3) {
        recommendations.push({
          title: `Add More ${topType[0]}s`,
          description: `Your ${topType[0]}s generate ${Math.round((avgTypeRevenue / Math.max(avgOtherRevenue, 1) - 1) * 100)}% more revenue per booking than other types.`,
          priority: 'High',
          impact: '+20% revenue',
          icon: 'plus',
          color: 'blue'
        });
      }
    }

    // Recommendation 4: High demand location
    const locationMap = {};
    bookings.forEach(b => {
      const car = cars.find(c => c._id.toString() === b.car.toString());
      const loc = car?.location || b.pickupLocation || '';
      const city = loc.split(',')[0]?.trim();
      if (city) {
        locationMap[city] = (locationMap[city] || 0) + 1;
      }
    });
    const topLocation = Object.entries(locationMap).sort((a, b) => b[1] - a[1])[0];
    if (topLocation && topLocation[1] >= 3) {
      recommendations.push({
        title: `Expand in ${topLocation[0]}`,
        description: `${topLocation[1]} bookings from this area. Consider adding vehicles near this location.`,
        priority: 'Medium',
        impact: '+12% bookings',
        icon: 'map',
        color: 'violet'
      });
    }

    // Recommendation 5: Seasonal
    const month = new Date().getMonth();
    if (month >= 2 && month <= 5) {
      recommendations.push({
        title: 'Summer Season Opportunity',
        description: 'Summer trips peak now. Ensure your AC vehicles are well-maintained and competitively priced.',
        priority: 'Medium',
        impact: '+10% bookings',
        icon: 'sun',
        color: 'orange'
      });
    }

    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== ADMIN PLATFORM FORECASTING =====

exports.getPlatformForecast = async (req, res) => {
  try {
    const now = new Date();
    const past90 = daysAgo(90);

    const [allBookings, allCars, allUsers] = await Promise.all([
      Booking.find({ createdAt: { $gte: past90 } }).lean(),
      Car.countDocuments(),
      User.countDocuments()
    ]);

    const paidBookings = allBookings.filter(b => b.paymentStatus === 'paid');
    const totalRevenue = paidBookings.reduce((s, b) => s + (b.totalAmount || 0), 0);

    // Weekly revenue trend
    const weekly = [];
    for (let w = 11; w >= 0; w--) {
      const ws = startOfWeek(daysAgo(w * 7));
      const we = addDays(ws, 7);
      const rev = paidBookings.filter(b => new Date(b.createdAt) >= ws && new Date(b.createdAt) < we).reduce((s, b) => s + b.totalAmount, 0);
      weekly.push(rev);
    }

    const { slope } = linearRegression(weekly);
    const nextWeekRevenue = Math.round((weekly[weekly.length - 1] || totalRevenue / 12) + Math.max(slope, 0));
    const nextMonthRevenue = Math.round(nextWeekRevenue * 4.3 * seasonalFactor((now.getMonth() + 1) % 12) / seasonalFactor(now.getMonth()));

    // Top owners
    const ownerRevenue = {};
    paidBookings.forEach(b => {
      const oid = b.owner?.toString();
      if (oid) {
        ownerRevenue[oid] = (ownerRevenue[oid] || 0) + b.totalAmount;
      }
    });
    const topOwners = Object.entries(ownerRevenue)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, revenue]) => ({ ownerId: id, revenue }));

    // Top vehicles
    const vehicleRevenue = {};
    paidBookings.forEach(b => {
      const vid = b.car?.toString();
      if (vid) {
        vehicleRevenue[vid] = (vehicleRevenue[vid] || 0) + b.totalAmount;
      }
    });
    const topVehicles = Object.entries(vehicleRevenue)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, revenue]) => ({ carId: id, revenue }));

    res.json({
      totalRevenue,
      totalBookings: allBookings.length,
      totalCars: allCars,
      totalUsers: allUsers,
      nextWeekRevenue,
      nextMonthRevenue,
      growthRate: weekly[weekly.length - 2] > 0 ?
        Math.round(((weekly[weekly.length - 1] - weekly[weekly.length - 2]) / weekly[weekly.length - 2]) * 100) : 0,
      topOwners,
      topVehicles,
      weeklyTrend: weekly.map((r, i) => ({ week: i, revenue: r }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
