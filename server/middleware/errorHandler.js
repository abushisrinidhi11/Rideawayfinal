const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// ============================================
// ERROR LOGGING
// ============================================

const logError = (err, req) => {
  const timestamp = new Date().toISOString();
  const errorLog = {
    timestamp,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userId: req.user?.id || 'anonymous',
    errorName: err.name,
    errorMessage: err.message,
    statusCode: err.statusCode || err.status || 500,
    stack: err.stack,
  };

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('ERROR LOG:', JSON.stringify(errorLog, null, 2));
  }

  // TODO: Send to error tracking service (Sentry, DataDog, etc.)
  // if (process.env.NODE_ENV === 'production') {
  //   captureException(err, { extra: errorLog });
  // }

  return errorLog;
};

// ============================================
// ERROR HANDLER MIDDLEWARE
// ============================================

const errorHandler = (err, req, res, next) => {
  const isDev = process.env.NODE_ENV === 'development';

  // Log the error
  logError(err, req);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message,
    }));
    const message = Object.values(err.errors).map(e => e.message).join(', ');
    return res.status(400).json({
      success: false,
      message,
      errors,
      code: 'VALIDATION_ERROR',
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `${field} already exists`;
    return res.status(409).json({
      success: false,
      message,
      code: 'DUPLICATE_ENTRY',
      field,
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    const message = `Invalid ${err.path}`;
    return res.status(400).json({
      success: false,
      message,
      code: 'INVALID_ID',
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid or malformed token',
      code: 'INVALID_TOKEN',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token has expired',
      code: 'TOKEN_EXPIRED',
    });
  }

  // Custom ApiError
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
      code: 'API_ERROR',
    });
  }

  // Syntax error (JSON parsing)
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body',
      code: 'INVALID_JSON',
    });
  }

  // Default error
  const statusCode = err.statusCode || err.status || 500;
  const message = isDev ? err.message : 'Internal server error';

  const response = {
    success: false,
    message,
    code: 'INTERNAL_SERVER_ERROR',
  };

  // Only include stack trace in development
  if (isDev) {
    response.stack = err.stack;
    response.error = err;
  }

  res.status(statusCode).json(response);
};

// ============================================
// ASYNC HANDLER WRAPPER
// ============================================

/**
 * Wraps async route handlers to catch errors
 * Usage: router.get('/path', asyncHandler(async (req, res) => { ... }))
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// ============================================
// UNHANDLED REJECTION HANDLER
// ============================================

const handleUnhandledRejection = () => {
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // TODO: Send to error tracking service
  });
};

// ============================================
// UNCAUGHT EXCEPTION HANDLER
// ============================================

const handleUncaughtException = () => {
  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    // TODO: Send to error tracking service
    // Gracefully shutdown the server
    process.exit(1);
  });
};

module.exports = {
  errorHandler,
  asyncHandler,
  logError,
  handleUnhandledRejection,
  handleUncaughtException,
};
