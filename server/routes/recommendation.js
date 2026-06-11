const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getRecommendations,
  getTrending,
  getInsights,
  getSimilar,
  trackView,
  trackWishlist,
  trackBooking,
  getRecommendationAnalytics
} = require('../controllers/recommendationController');
const { parseSearchQuery } = require('../utils/nlpSearch');

router.get('/', protect, getRecommendations);
router.get('/nlp-parse', (req, res) => {
  const { q } = req.query;
  res.json(parseSearchQuery(q));
});
router.get('/trending', getTrending);
router.get('/insights', protect, getInsights);
router.get('/similar/:id', getSimilar);
router.post('/track/view/:id', protect, trackView);
router.post('/track/wishlist/:carId', protect, trackWishlist);
router.post('/track/booking', protect, trackBooking);
router.get('/analytics', protect, adminOnly, getRecommendationAnalytics);

module.exports = router;
