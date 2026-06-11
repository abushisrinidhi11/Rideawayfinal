const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const User = require('../models/User');

// ============================================
// RENTER ANALYTICS
// ============================================

router.get('/renter', protect, asyncHandler(async (req, res) => {
  const { range = '30d' } = req.query;
  const userId = req.user.id;

  // Fetch bookings for this renter
  const bookings = await Booking.find({ renter: userId })
    .populate('car')
    .lean();

  // Calculate date range
  const now = new Date();
  const startDate = new Date();
  if (range === '7d') startDate.setDate(now.getDate() - 7);
  else if (range === '30d') startDate.setDate(now.getDate() - 30);
  else if (range === '90d') startDate.setDate(now.getDate() - 90);
  else if (range === '1y') startDate.setFullYear(now.getFullYear() - 1);

  const filteredBookings = bookings.filter(b => 
    range === 'all' || new Date(b.createdAt) >= startDate
  );

  // Aggregate monthly spending
  const monthlySpending = {};
  filteredBookings.forEach(b => {
    const month = new Date(b.pickupDate).toLocaleDateString('en-US', { month: 'short' });
    monthlySpending[month] = (monthlySpending[month] || 0) + (b.totalAmount || b.totalPrice || 0);
  });

  const monthlySpendingArray = Object.entries(monthlySpending).map(([name, spending]) => ({
    name,
    spending: Math.round(spending),
    bookings: filteredBookings.filter(b => 
      new Date(b.pickupDate).toLocaleDateString('en-US', { month: 'short' }) === name
    ).length
  }));

  // Vehicle type distribution
  const vehicleTypes = {};
  filteredBookings.forEach(b => {
    if (b.car?.vehicleType) {
      vehicleTypes[b.car.vehicleType] = (vehicleTypes[b.car.vehicleType] || 0) + 1;
    }
  });

  const vehicleTypesArray = Object.entries(vehicleTypes).map(([name, value]) => ({
    name,
    value
  }));

  // Booking status breakdown
  const bookingStatus = {};
  filteredBookings.forEach(b => {
    const status = b.status || 'pending';
    bookingStatus[status] = (bookingStatus[status] || 0) + 1;
  });

  const bookingStatusArray = Object.entries(bookingStatus).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  // Favorite vehicles
  const vehicleBookings = {};
  filteredBookings.forEach(b => {
    if (b.car?.name) {
      vehicleBookings[b.car.name] = (vehicleBookings[b.car.name] || 0) + 1;
    }
  });

  const favoriteVehicles = Object.entries(vehicleBookings)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, bookings]) => ({ name, bookings }));

  // Savings analytics (weekly)
  const savingsAnalytics = [];
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - (i * 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const weekBookings = filteredBookings.filter(b => {
      const date = new Date(b.pickupDate);
      return date >= weekStart && date <= weekEnd;
    });

    const savings = weekBookings.reduce((sum, b) => {
      const discount = (b.totalAmount || b.totalPrice || 0) * 0.1; // 10% savings assumption
      return sum + discount;
    }, 0);

    savingsAnalytics.push({
      name: `Week ${4 - i}`,
      savings: Math.round(savings)
    });
  }

  // Calculate totals
  const totalSpent = filteredBookings
    .filter(b => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + (b.totalAmount || b.totalPrice || 0), 0);

  const totalBookings = filteredBookings.length;

  const averageRating = filteredBookings.length > 0
    ? (filteredBookings.reduce((sum, b) => sum + (b.renterRating || 0), 0) / filteredBookings.length).toFixed(1)
    : 0;

  const loyaltyPoints = Math.round(totalSpent * 0.5); // 0.5 points per rupee

  res.json({
    success: true,
    data: {
      monthlySpending: monthlySpendingArray,
      vehicleTypes: vehicleTypesArray,
      bookingStatus: bookingStatusArray,
      favoriteVehicles,
      savingsAnalytics,
      totalSpent: Math.round(totalSpent),
      totalBookings,
      averageRating: parseFloat(averageRating),
      loyaltyPoints
    }
  });
}));

// ============================================
// OWNER ANALYTICS
// ============================================

router.get('/owner', protect, asyncHandler(async (req, res) => {
  const { range = '30d' } = req.query;
  const userId = req.user.id;

  // Fetch vehicles and bookings for this owner
  const vehicles = await Car.find({ owner: userId }).lean();
  const vehicleIds = vehicles.map(v => v._id);

  const bookings = await Booking.find({ car: { $in: vehicleIds } })
    .populate('car')
    .lean();

  // Calculate date range
  const now = new Date();
  const startDate = new Date();
  if (range === '7d') startDate.setDate(now.getDate() - 7);
  else if (range === '30d') startDate.setDate(now.getDate() - 30);
  else if (range === '90d') startDate.setDate(now.getDate() - 90);
  else if (range === '1y') startDate.setFullYear(now.getFullYear() - 1);

  const filteredBookings = bookings.filter(b => 
    range === 'all' || new Date(b.createdAt) >= startDate
  );

  // Daily revenue
  const dailyRevenue = {};
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  filteredBookings.forEach(b => {
    const dayIndex = new Date(b.pickupDate).getDay();
    const day = days[dayIndex === 0 ? 6 : dayIndex - 1];
    dailyRevenue[day] = (dailyRevenue[day] || 0) + (b.totalAmount || b.totalPrice || 0);
  });

  const revenueData = days.map(day => ({
    name: day,
    revenue: Math.round(dailyRevenue[day] || 0),
    bookings: filteredBookings.filter(b => {
      const dayIndex = new Date(b.pickupDate).getDay();
      return days[dayIndex === 0 ? 6 : dayIndex - 1] === day;
    }).length
  }));

  // Vehicle performance
  const vehicleRevenue = {};
  filteredBookings.forEach(b => {
    if (b.car?.name) {
      vehicleRevenue[b.car.name] = (vehicleRevenue[b.car.name] || 0) + (b.totalAmount || b.totalPrice || 0);
    }
  });

  const vehiclePerformance = Object.entries(vehicleRevenue)
    .sort((a, b) => b[1] - a[1])
    .map(([name, revenue]) => ({ name, revenue: Math.round(revenue) }));

  // Booking trends (weekly)
  const bookingTrends = [];
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - (i * 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const weekBookings = filteredBookings.filter(b => {
      const date = new Date(b.pickupDate);
      return date >= weekStart && date <= weekEnd;
    });

    const completed = weekBookings.filter(b => b.status === 'completed').length;

    bookingTrends.push({
      name: `Week ${4 - i}`,
      bookings: weekBookings.length,
      completed
    });
  }

  // Vehicle utilization
  const vehicleUtilization = vehicles.map(v => {
    const vehicleBookings = filteredBookings.filter(b => b.car?._id?.toString() === v._id.toString());
    const daysInRange = Math.ceil((now - startDate) / (1000 * 60 * 60 * 24));
    const utilization = Math.round((vehicleBookings.length / (daysInRange / 30)) * 100);
    return {
      name: v.name,
      value: Math.min(utilization, 100)
    };
  });

  // Cancellation data
  const cancellationData = [
    { name: 'Completed', value: filteredBookings.filter(b => b.status === 'completed').length },
    { name: 'Cancelled', value: filteredBookings.filter(b => b.status === 'cancelled').length },
    { name: 'Pending', value: filteredBookings.filter(b => ['pending', 'approved'].includes(b.status)).length }
  ];

  // Calculate totals
  const totalRevenue = filteredBookings
    .filter(b => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + (b.totalAmount || b.totalPrice || 0), 0);

  const occupancyRate = vehicles.length > 0
    ? Math.round((filteredBookings.length / (vehicles.length * 30)) * 100)
    : 0;

  const averageRating = filteredBookings.length > 0
    ? (filteredBookings.reduce((sum, b) => sum + (b.ownerRating || 0), 0) / filteredBookings.length).toFixed(1)
    : 0;

  const activeBookings = filteredBookings.filter(b => 
    ['pending', 'approved', 'paid', 'active'].includes(b.status)
  ).length;

  res.json({
    success: true,
    data: {
      revenueData,
      vehiclePerformance,
      bookingTrends,
      vehicleUtilization,
      cancellationData,
      totalRevenue: Math.round(totalRevenue),
      occupancyRate: Math.min(occupancyRate, 100),
      averageRating: parseFloat(averageRating),
      activeBookings
    }
  });
}));

module.exports = router;
