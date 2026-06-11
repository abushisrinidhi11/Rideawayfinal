const express = require('express');
const router = express.Router();
const { getCars, getMyCars, getCarById, createCar, updateCar, deleteCar, toggleCarStatus, checkAvailability, searchCars } = require('../controllers/carController');
const { protect, ownerOnly } = require('../middleware/auth');
const { vehicleCreateLimiter, publicLimiter } = require('../middleware/rateLimiter');

// Skip rate limiting in development
const limiterMiddleware = process.env.NODE_ENV === 'production' ? publicLimiter.middleware() : (req, res, next) => next();

router.get('/search/autocomplete', limiterMiddleware, searchCars);
router.get('/', limiterMiddleware, getCars);
router.get('/my', protect, ownerOnly, getMyCars);
router.get('/:id', limiterMiddleware, getCarById);
router.get('/:id/availability', limiterMiddleware, checkAvailability);
router.post('/', protect, ownerOnly, vehicleCreateLimiter.middleware(), createCar);
router.put('/:id', protect, ownerOnly, updateCar);
router.delete('/:id', protect, ownerOnly, deleteCar);
router.patch('/:id/toggle', protect, ownerOnly, toggleCarStatus);

module.exports = router;
