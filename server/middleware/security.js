const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

// ============================================
// RATE LIMITING STRATEGIES
// ============================================

// General API rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV !== 'production',
});

// Strict rate limit for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per 15 minutes
  message: 'Too many authentication attempts. Please try again after 15 minutes.',
  skipSuccessfulRequests: true, // Don't count successful requests
  skipFailedRequests: false,
});

// OTP rate limiter
const otpLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3, // 3 OTP requests per minute
  message: 'Too many OTP requests. Please try again after 1 minute.',
});

// Payment rate limiter
const paymentLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 payment attempts per minute
  message: 'Too many payment attempts. Please try again after 1 minute.',
});

// ============================================
// HELMET CONFIGURATION
// ============================================

const helmetConfig = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", process.env.CLIENT_URL || 'http://localhost:5173'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: true,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  dnsPrefetchControl: true,
  frameguard: { action: 'deny' },
  hidePoweredBy: true,
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  ieNoOpen: true,
  noSniff: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xssFilter: true,
};

// ============================================
// SECURITY MIDDLEWARE
// ============================================

const applySecurity = (app) => {
  // Helmet for HTTP headers
  app.use(helmet(helmetConfig));

  // MongoDB injection prevention
  app.use(mongoSanitize({
    replaceWith: '_',
    onSanitize: ({ req, key }) => {
      console.warn(`Potential MongoDB injection detected in ${key}`);
    },
  }));

  // XSS protection
  app.use(xss());

  // Disable X-Powered-By header
  app.disable('x-powered-by');

  // Trust proxy (for rate limiting behind reverse proxy)
  if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  // General rate limiter
  app.use(limiter);
};

// ============================================
// OWNERSHIP VERIFICATION MIDDLEWARE
// ============================================

const verifyVehicleOwnership = async (req, res, next) => {
  try {
    const { carId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const Car = require('../models/Car');
    const car = await Car.findById(carId);

    if (!car) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (car.owner.toString() !== userId) {
      console.warn(`Unauthorized vehicle access attempt: User ${userId} tried to access vehicle ${carId}`);
      return res.status(403).json({ success: false, message: 'Forbidden: You do not own this vehicle' });
    }

    req.vehicle = car;
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ============================================
// ROLE VERIFICATION MIDDLEWARE
// ============================================

const verifyRole = (allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user?.role;

    if (!userRole || !allowedRoles.includes(userRole)) {
      console.warn(`Unauthorized role access: User ${req.user?.id} with role ${userRole} tried to access admin resource`);
      return res.status(403).json({ success: false, message: 'Forbidden: Insufficient permissions' });
    }

    next();
  };
};

// ============================================
// BOOKING OWNERSHIP VERIFICATION
// ============================================

const verifyBookingAccess = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const Booking = require('../models/Booking');
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Allow access if user is renter, owner, or admin
    const isRenter = booking.renter?.toString() === userId;
    const isOwner = booking.owner?.toString() === userId;
    const isAdmin = userRole === 'admin';

    if (!isRenter && !isOwner && !isAdmin) {
      console.warn(`Unauthorized booking access: User ${userId} tried to access booking ${bookingId}`);
      return res.status(403).json({ success: false, message: 'Forbidden: You do not have access to this booking' });
    }

    req.booking = booking;
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  applySecurity,
  limiter,
  authLimiter,
  otpLimiter,
  paymentLimiter,
  verifyVehicleOwnership,
  verifyRole,
  verifyBookingAccess,
};
