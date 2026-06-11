/**
 * BullMQ Graceful Shutdown Handler
 * 
 * Handles graceful shutdown of all queues and workers
 * Prevents job corruption and ensures clean shutdown
 */

const { closeQueue: closeEmailQueue } = require('../queues/emailQueue');
const { closeQueue: closeNotificationQueue } = require('../queues/notificationQueue');
const { closeQueue: closeBookingQueue } = require('../queues/bookingQueue');
const { closeQueue: closePaymentQueue } = require('../queues/paymentQueue');
const { closeQueue: closeAnalyticsQueue } = require('../queues/analyticsQueue');
const { closeQueue: closeCleanupQueue } = require('../queues/cleanupQueue');
const { closeQueue: closeDLQ } = require('../queues/deadLetterQueue');
const { closeQueue: closeSagaQueue } = require('../queues/sagaQueue');
const { stopEmailWorker } = require('../workers/emailWorker');
const { stopNotificationWorker } = require('../workers/notificationWorker');
const { stopBookingWorker } = require('../workers/bookingWorker');
const { stopPaymentWorker } = require('../workers/paymentWorker');
const { stopAnalyticsWorker } = require('../workers/analyticsWorker');
const { stopCleanupWorker } = require('../workers/cleanupWorker');
const { stopSagaWorker } = require('../workers/sagaWorker');
const { closeBullBoard } = require('../config/bullBoard');
const { closeLogger } = require('../config/bullmqLogger');

let isShuttingDown = false;

/**
 * Initialize graceful shutdown handlers
 */
function initGracefulShutdown(app) {
  // Handle SIGTERM (Heroku, Kubernetes, etc.)
  process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing BullMQ gracefully');
    gracefulShutdown(app, 'SIGTERM');
  });

  // Handle SIGINT (Ctrl+C)
  process.on('SIGINT', () => {
    console.log('SIGINT signal received: closing BullMQ gracefully');
    gracefulShutdown(app, 'SIGINT');
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    gracefulShutdown(app, 'uncaughtException');
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    gracefulShutdown(app, 'unhandledRejection');
  });
}

/**
 * Graceful shutdown function
 */
async function gracefulShutdown(app, signal) {
  if (isShuttingDown) {
    console.log('Shutdown already in progress');
    return;
  }

  isShuttingDown = true;
  console.log(`\n🛑 Starting graceful shutdown due to: ${signal}`);

  try {
    // Stop accepting new connections
    console.log('🔌 Stopping HTTP server...');
    
    if (app) {
      await new Promise((resolve) => {
        app.close(() => {
          console.log('✅ HTTP server closed');
          resolve();
        });
      });
    }

    // Stop all workers first (allow them to finish current jobs)
    console.log('🔧 Stopping BullMQ workers...');
    await Promise.all([
      stopEmailWorker(),
      stopNotificationWorker(),
      stopBookingWorker(),
      stopPaymentWorker(),
      stopAnalyticsWorker(),
      stopCleanupWorker(),
      stopSagaWorker(),
    ]);
    console.log('✅ All workers stopped');

    // Close all queues
    console.log('📦 Closing BullMQ queues...');
    await Promise.all([
      closeEmailQueue(),
      closeNotificationQueue(),
      closeBookingQueue(),
      closePaymentQueue(),
      closeAnalyticsQueue(),
      closeCleanupQueue(),
      closeDLQ(),
      closeSagaQueue(),
    ]);
    console.log('✅ All queues closed');

    // Close Bull Board
    console.log('📊 Closing Bull Board...');
    closeBullBoard();
    console.log('✅ Bull Board closed');

    // Close logger
    console.log('📝 Closing BullMQ logger...');
    await closeLogger();
    console.log('✅ Logger closed');

    console.log('\n✅ Graceful shutdown completed successfully');
    
    // Exit process
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during graceful shutdown:', error);
    process.exit(1);
  }
}

/**
 * Check if shutdown is in progress
 */
function isShutdownInProgress() {
  return isShuttingDown;
}

/**
 * Force shutdown (for emergency situations)
 */
function forceShutdown() {
  console.log('🚨 Force shutdown initiated');
  process.exit(1);
}

module.exports = {
  initGracefulShutdown,
  gracefulShutdown,
  isShutdownInProgress,
  forceShutdown,
};