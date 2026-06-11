const express = require('express');
const router = express.Router();
const { addToWishlist, removeFromWishlist, getWishlist, checkWishlist } = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

router.post('/:carId', protect, addToWishlist);
router.delete('/:carId', protect, removeFromWishlist);
router.get('/', protect, getWishlist);
router.get('/check/:carId', protect, checkWishlist);

module.exports = router;
