const express = require('express');
const router = express.Router();
const { protect, ownerOnly, adminOnly } = require('../middleware/auth');
const {
  getRevenueForecast,
  getOccupancyAnalytics,
  getVehiclePerformance,
  getSeasonalAnalysis,
  getDemandHeatmap,
  getBusinessRecommendations,
  getPlatformForecast
} = require('../controllers/ownerForecastController');

router.get('/forecast', protect, ownerOnly, getRevenueForecast);
router.get('/occupancy', protect, ownerOnly, getOccupancyAnalytics);
router.get('/performance', protect, ownerOnly, getVehiclePerformance);
router.get('/seasonal', protect, ownerOnly, getSeasonalAnalysis);
router.get('/heatmap', protect, ownerOnly, getDemandHeatmap);
router.get('/recommendations', protect, ownerOnly, getBusinessRecommendations);
router.get('/platform', protect, adminOnly, getPlatformForecast);

module.exports = router;
