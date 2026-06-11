/**
 * Payment Processor
 * 
 * Handles payment processing logic
 * Verifies payments, generates receipts, logs transactions, updates analytics
 */

const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { getNotificationQueue } = require('../queues/notificationQueue');

/**
 * Process payment job
 */
async function processPaymentJob(job) {
  try {
    const { bookingId, paymentId, razorpayOrderId, razorpayPaymentId, userId, amount, status, method, action } = job.data;
    
    console.log(`💳 Processing payment ${action}: ${paymentId}`);
    
    let result;
    
    switch (action) {
      case 'verification':
        result = await processPaymentVerification(bookingId, paymentId, razorpayOrderId, razorpayPaymentId, userId);
        break;
      case 'receipt-generation':
        result = await processReceiptGeneration(bookingId, paymentId, userId, amount);
        break;
      case 'transaction-logging':
        result = await processTransactionLogging(bookingId, paymentId, userId, amount, status, method);
        break;
      case 'analytics-update':
        result = await processAnalyticsUpdate(bookingId, paymentId, userId, amount, status);
        break;
      case 'notification-generation':
        result = await processNotificationGeneration(bookingId, userId, status, amount);
        break;
      default:
        throw new Error(`Unknown payment action: ${action}`);
    }
    
    console.log(`✅ Payment ${action} processed successfully`);
    
    return result;
  } catch (error) {
    console.error('❌ Payment processing failed:', error);
    throw error;
  }
}

/**
 * Process payment verification
 */
async function processPaymentVerification(bookingId, paymentId, razorpayOrderId, razorpayPaymentId, userId) {
  // Verify payment with Razorpay
  const razorpay = require('razorpay');
  const razorpayInstance = new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  
  const payment = await razorpayInstance.payment.fetch(razorpayPaymentId);
  
  if (!payment || payment.status !== 'captured') {
    throw new Error('Payment verification failed');
  }
  
  // Update payment status in database
  const updatedPayment = await Payment.findByIdAndUpdate(
    paymentId,
    {
      status: 'success',
      transactionId: razorpayPaymentId,
    },
    { new: true }
  );
  
  // Update booking payment status
  await Booking.findByIdAndUpdate(
    bookingId,
    {
      paymentStatus: 'paid',
      status: 'confirmed',
    }
  );
  
  return {
    success: true,
    paymentId,
    bookingId,
    paymentStatus: 'success',
    action: 'verification',
  };
}

/**
 * Process receipt generation
 */
async function processReceiptGeneration(bookingId, paymentId, userId, amount) {
  // Generate receipt (this would integrate with a PDF generation library)
  // For now, we'll create a receipt record
  const receipt = {
    bookingId,
    paymentId,
    userId,
    amount,
    generatedAt: new Date(),
  };
  
  // In a real implementation, this would generate a PDF receipt
  console.log(`📄 Receipt generated for payment ${paymentId}`);
  
  return {
    success: true,
    paymentId,
    bookingId,
    receipt,
    action: 'receipt-generation',
  };
}

/**
 * Process transaction logging
 */
async function processTransactionLogging(bookingId, paymentId, userId, amount, status, method) {
  // Log transaction details for analytics
  const transaction = {
    bookingId,
    paymentId,
    userId,
    amount,
    status,
    method,
    loggedAt: new Date(),
  };
  
  console.log(`📊 Transaction logged: ${paymentId} - ${method}`);
  
  return {
    success: true,
    paymentId,
    transaction,
    action: 'transaction-logging',
  };
}

/**
 * Process analytics update
 */
async function processAnalyticsUpdate(bookingId, paymentId, userId, amount, status) {
  // Update analytics data (this would integrate with analytics aggregation)
  // For now, we'll just log the update
  console.log(`📈 Analytics updated for payment ${paymentId}`);
  
  return {
    success: true,
    paymentId,
    bookingId,
    amount,
    status,
    action: 'analytics-update',
  };
}

/**
 * Process notification generation
 */
async function processNotificationGeneration(bookingId, userId, status, amount) {
  // Add notification job to notification queue
  const notificationQueue = getNotificationQueue();
  
  let message = '';
  let type = 'payment';
  
  if (status === 'success') {
    message = `Your payment of ₹${amount} was successful`;
  } else {
    message = `Your payment of ₹${amount} failed`;
  }
  
  await notificationQueue.addPaymentUpdateNotificationJob(
    userId,
    bookingId,
    status,
    amount
  );
  
  return {
    success: true,
    bookingId,
    userId,
    notificationSent: true,
    action: 'notification-generation',
  };
}

module.exports = {
  processPaymentJob,
};