const express = require('express');
const router = express.Router();
const { protect, adminOnly, ownerOnly } = require('../middleware/auth');
const {
  trackSearch,
  trackViewLocation,
  trackBookingLocation,
  syncLocationAnalytics,
  getAllLocations,
  getDemandLeaderboard,
  getRevenueHeatmap,
  getDemandTrends,
  getCategoryDemand,
  getSearchIntelligence,
  getLocationInsights,
  getLocationForecast,
  getOwnerOpportunities
} = require('../controllers/locationAnalyticsController');

// Tracking endpoints
router.post('/track/search', trackSearch);
router.post('/track/view/:carId', trackViewLocation);
router.post('/track/booking/:bookingId', trackBookingLocation);
router.post('/sync', protect, adminOnly, syncLocationAnalytics);

// Analytics endpoints
router.get('/locations', protect, adminOnly, getAllLocations);
router.get('/leaderboard', protect, getDemandLeaderboard);
router.get('/revenue-heatmap', protect, getRevenueHeatmap);
router.get('/demand-trends', protect, getDemandTrends);
router.get('/category-demand', protect, getCategoryDemand);
router.get('/search-intelligence', protect, getSearchIntelligence);
router.get('/insights', protect, getLocationInsights);
router.get('/forecast', protect, getLocationForecast);
router.get('/opportunities', protect, ownerOnly, getOwnerOpportunities);

module.exports = router;
