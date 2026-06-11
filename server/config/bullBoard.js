/**
 * Bull Board Integration
 * 
 * Integrates Bull Board UI for queue monitoring and management
 * Admin-only access for queue visualization
 */

const { createBullBoard } = require('@bull-board/api');
const { ExpressAdapter } = require('@bull-board/express');

const {
  getEmailQueue,
  getNotificationQueue,
  getBookingQueue,
  getPaymentQueue,
  getAnalyticsQueue,
  getCleanupQueue,
  getSagaQueue,
} = require('../queues');

let bullBoardServer = null;
let app = null;

/**
 * Create Bull Board server
 */
function createBullBoardServer() {
  const serverAdapter = new ExpressAdapter();
  serverAdapter.setBasePath('/api/admin/queues');

  bullBoardServer = createBullBoard({
    queues: [
      getEmailQueue(),
      getNotificationQueue(),
      getBookingQueue(),
      getPaymentQueue(),
      getAnalyticsQueue(),
      getCleanupQueue(),
      getSagaQueue(),
    ],
    serverAdapter: serverAdapter,
  });

  app = serverAdapter.getRouter();
  return app;
}

/**
 * Get Bull Board Express app / router
 */
function getBullBoardApp() {
  if (!app) {
    app = createBullBoardServer();
  }
  return app;
}

/**
 * Close Bull Board server
 */
function closeBullBoard() {
  if (bullBoardServer) {
    bullBoardServer = null;
    console.log('📊 Bull Board closed');
  }
}

module.exports = {
  createBullBoardServer,
  getBullBoardApp,
  closeBullBoard,
};