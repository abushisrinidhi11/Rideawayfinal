const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');

// Load env first
dotenv.config();

// Validate required env vars
const requiredEnv = ['MONGO_URI', 'JWT_SECRET'];
const missing = requiredEnv.filter((k) => !process.env[k]);
if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const { applySecurity } = require('./middleware/security');
const { errorHandler, handleUnhandledRejection, handleUncaughtException } = require('./middleware/errorHandler');
const { initSocket } = require('./socket');
const { generalLimiter } = require('./middleware/rateLimiter');

// Handle uncaught exceptions and unhandled rejections
handleUncaughtException();
handleUnhandledRejection();

const authRoutes = require('./routes/auth');
const carRoutes = require('./routes/car');
const bookingRoutes = require('./routes/booking');
const adminRoutes = require('./routes/admin');
const reviewRoutes = require('./routes/review');
const paymentRoutes = require('./routes/payment');
const otpRoutes = require('./routes/otp');
const wishlistRoutes = require('./routes/wishlist');
const notificationRoutes = require('./routes/notification');
const messageRoutes = require('./routes/message');
const analyticsRoutes = require('./routes/analytics');
const analyticsRoutesNew = require('./routes/analyticsRoutes');
const exportRoutes = require('./routes/export');
const recommendationRoutes = require('./routes/recommendation');
const ownerForecastRoutes = require('./routes/ownerForecast');
const locationAnalyticsRoutes = require('./routes/locationAnalytics');
const aiAssistantRoutes = require('./routes/aiAssistant');
const trustSafetyRoutes = require('./routes/trustSafety');
const uploadRoutes = require('./routes/upload');
const monitoringRoutes = require('./routes/monitoring');
const chatRoutes = require('./routes/chat');
const supportTicketRoutes = require('./routes/supportTicket');

// Data structures and services
const queueProcessor = require('./services/queueProcessor');
const performanceMonitor = require('./services/performanceMonitor');
const { vehicleSearchTrie } = require('./utils/dataStructures');
const cleanupScheduler = require('./jobs/cleanupScheduler');

// BullMQ imports
const { initGracefulShutdown } = require('./config/gracefulShutdown');
const { startEmailWorker } = require('./workers/emailWorker');
const { startNotificationWorker } = require('./workers/notificationWorker');
const { startBookingWorker } = require('./workers/bookingWorker');
const { startPaymentWorker } = require('./workers/paymentWorker');
const { startAnalyticsWorker } = require('./workers/analyticsWorker');
const { startCleanupWorker } = require('./workers/cleanupWorker');
const { startSagaWorker } = require('./workers/sagaWorker');

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Security hardening
applySecurity(app);

// Register upload route BEFORE global rate limiter to avoid upload blocking
app.use('/api/upload', uploadRoutes);

// Apply general rate limiting to all other API routes (excludes upload) - only in production
if (process.env.NODE_ENV === 'production') {
  app.use('/api/', generalLimiter.middleware());
}

// Static uploads with CORS headers
app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.CLIENT_URL || 'http://localhost:5173');
  res.header('Access-Control-Allow-Credentials', 'true');
  next();
}, express.static('uploads'));

// DB connection with retry logic
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');
    
    // Initialize services after DB connection
    await initializeServices();
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    setTimeout(connectDB, 5000);
  }
};
connectDB();

// API Health
app.get('/', (req, res) => {
  res.json({ success: true, message: 'RideAway API is running', version: '1.0.0', env: process.env.NODE_ENV || 'development' });
});
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Healthy', timestamp: new Date().toISOString() });
});

// Geocoding proxy (avoids CORS from frontend calling Nominatim directly)
const https = require('https');
const nominatimRequest = (url) => new Promise((resolve, reject) => {
  https.get(url, { headers: { 'User-Agent': 'RideAway/1.0' } }, (resp) => {
    let data = '';
    resp.on('data', chunk => data += chunk);
    resp.on('end', () => {
      try { resolve(JSON.parse(data)); } catch { resolve(data); }
    });
  }).on('error', reject);
});

app.get('/api/geocode/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: 'Query parameter q is required' });
    const data = await nominatimRequest(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Geocoding failed', message: err.message });
  }
});

app.get('/api/geocode/reverse', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) return res.status(400).json({ error: 'lat and lon are required' });
    const data = await nominatimRequest(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Reverse geocoding failed', message: err.message });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/analytics-dashboard', analyticsRoutesNew);
app.use('/api/export', exportRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/owner-analytics', ownerForecastRoutes);
app.use('/api/location-analytics', locationAnalyticsRoutes);
app.use('/api/ai-assistant', aiAssistantRoutes);
app.use('/api/trust-safety', trustSafetyRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/support-tickets', supportTicketRoutes);

// const { getBullBoardApp } = require('./config/bullBoard');
// const { protect, adminOnly } = require('./middleware/auth');
// app.use('/api/admin/queues', protect, adminOnly, getBullBoardApp());


// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use(errorHandler);

// Socket.IO
initSocket(server);

// Initialize data structures and services
const initializeServices = async () => {
  try {
    // Initialize search Trie with all vehicles
    const Car = require('./models/Car');
    const vehicles = await Car.find().lean();
    
    vehicles.forEach(vehicle => {
      vehicleSearchTrie.insert(vehicle.name, vehicle);
      if (vehicle.brand) vehicleSearchTrie.insert(vehicle.brand, vehicle);
      if (vehicle.model) vehicleSearchTrie.insert(vehicle.model, vehicle);
    });

    console.log(`✅ Search Trie initialized with ${vehicles.length} vehicles`);

    // Start queue processor
    queueProcessor.start();
    console.log('✅ Queue processor started');

    // Start performance monitoring (every 5 minutes)
    performanceMonitor.startMonitoring(300000);
    console.log('✅ Performance monitoring started');

    // Start garbage collection scheduler
    cleanupScheduler.start();
    console.log('✅ Garbage collection scheduler started');

    // Start BullMQ workers
    // Temporarily disabled due to Upstash Redis connection instability
    // await startEmailWorker();
    // await startNotificationWorker();
    // await startBookingWorker();
    // await startPaymentWorker();
    // await startAnalyticsWorker();
    // await startCleanupWorker();
    // await startSagaWorker();
    console.log('⚠️ BullMQ workers disabled (Upstash Redis connection issues)');

    // Initialize graceful shutdown
    initGracefulShutdown(server);
    console.log('✅ Graceful shutdown handler initialized');

    console.log('✅ All services initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing services:', error);
  }
};

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
