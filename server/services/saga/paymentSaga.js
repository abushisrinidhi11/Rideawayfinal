const BaseSaga = require('./baseSaga');
const Booking = require('../../models/Booking');
const Payment = require('../../models/Payment');
const Notification = require('../../models/Notification');
const LocationAnalytics = require('../../models/LocationAnalytics');
const crypto = require('crypto');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/saga.log' })
  ]
});

class PaymentSaga extends BaseSaga {
  constructor() {
    super('payment', [
      {
        name: 'Verify Razorpay Signature',
        execute: async (metadata) => {
          const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = metadata;
          
          if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
            throw new Error('Missing Razorpay payment details');
          }

          const body = razorpayOrderId + '|' + razorpayPaymentId;
          const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest('hex');

          if (expectedSignature !== razorpaySignature) {
            throw new Error('Invalid Razorpay signature');
          }

          logger.info('Razorpay Signature Verified', { razorpayOrderId, razorpayPaymentId });
          return { verified: true };
        },
        compensate: async (metadata) => {
          const { paymentId } = metadata;
          if (paymentId) {
            await Payment.findByIdAndUpdate(paymentId, { status: 'failed' });
            logger.info('Payment Marked Failed (Compensation)', { paymentId });
          }
        }
      },
      {
        name: 'Update Payment Status',
        execute: async (metadata) => {
          const { paymentId, razorpayPaymentId } = metadata;
          
          const payment = await Payment.findById(paymentId);
          if (!payment) {
            throw new Error('Payment not found');
          }

          payment.status = 'success';
          payment.transactionId = razorpayPaymentId;
          await payment.save();

          logger.info('Payment Status Updated', { paymentId, status: 'success' });
          return payment;
        },
        compensate: async (metadata) => {
          const { paymentId } = metadata;
          await Payment.findByIdAndUpdate(paymentId, { status: 'pending' });
          logger.info('Payment Status Reverted to Pending (Compensation)', { paymentId });
        }
      },
      {
        name: 'Update Booking Status',
        execute: async (metadata) => {
          const { bookingId } = metadata;
          
          const booking = await Booking.findById(bookingId);
          if (!booking) {
            throw new Error('Booking not found');
          }

          const previousStatus = booking.status;
          booking.status = 'confirmed';
          booking.paymentStatus = 'paid';
          await booking.save();

          metadata.previousBookingStatus = previousStatus;
          
          logger.info('Booking Status Updated', { bookingId, status: 'confirmed' });
          return booking;
        },
        compensate: async (metadata) => {
          const { bookingId, previousBookingStatus } = metadata;
          await Booking.findByIdAndUpdate(bookingId, { 
            status: previousBookingStatus || 'pending',
            paymentStatus: 'unpaid'
          });
          logger.info('Booking Status Reverted (Compensation)', { bookingId });
        }
      },
      {
        name: 'Generate Receipt',
        execute: async (metadata) => {
          const { bookingId, paymentId, renterId, amount } = metadata;
          
          // Create a receipt record (could be a separate model or stored in metadata)
          const receipt = {
            bookingId,
            paymentId,
            renterId,
            amount,
            generatedAt: new Date(),
            receiptNumber: `RCP-${Date.now()}-${Math.floor(Math.random() * 10000)}`
          };

          metadata.receipt = receipt;
          
          logger.info('Receipt Generated', { receiptNumber: receipt.receiptNumber });
          return receipt;
        },
        compensate: async (metadata) => {
          metadata.receipt = null;
          logger.info('Receipt Deleted (Compensation)');
        }
      },
      {
        name: 'Send Notifications',
        execute: async (metadata) => {
          const { bookingId, renterId, ownerId, amount } = metadata;
          
          const notifications = [];
          
          // Notification for renter
          const renterNotification = await Notification.create({
            user: renterId,
            type: 'payment',
            title: 'Payment Successful',
            message: `Your payment of ₹${amount} has been processed successfully`,
            relatedBooking: bookingId
          });
          notifications.push(renterNotification._id);
          
          // Notification for owner
          if (ownerId) {
            const ownerNotification = await Notification.create({
              user: ownerId,
              type: 'payment',
              title: 'Payment Received',
              message: `Payment of ₹${amount} has been received for your vehicle`,
              relatedBooking: bookingId
            });
            notifications.push(ownerNotification._id);
          }

          metadata.paymentNotificationIds = notifications;
          
          logger.info('Payment Notifications Created', { count: notifications.length });
          return notifications;
        },
        compensate: async (metadata) => {
          if (metadata.paymentNotificationIds && metadata.paymentNotificationIds.length > 0) {
            await Notification.deleteMany({ _id: { $in: metadata.paymentNotificationIds } });
            logger.info('Payment Notifications Deleted (Compensation)', { count: metadata.paymentNotificationIds.length });
          }
        }
      },
      {
        name: 'Update Analytics',
        execute: async (metadata) => {
          const { bookingId, paymentId, renterId, vehicleId, amount, pickupLocation } = metadata;
          
          const analyticsEvent = await LocationAnalytics.create({
            location: pickupLocation,
            eventType: 'payment_completed',
            bookingId,
            userId: renterId,
            vehicleId,
            metadata: {
              paymentId,
              amount,
              timestamp: new Date()
            }
          });

          metadata.paymentAnalyticsId = analyticsEvent._id;
          
          logger.info('Payment Analytics Event Created', { analyticsId: analyticsEvent._id });
          return analyticsEvent;
        },
        compensate: async (metadata) => {
          if (metadata.paymentAnalyticsId) {
            await LocationAnalytics.findByIdAndDelete(metadata.paymentAnalyticsId);
            logger.info('Payment Analytics Event Deleted (Compensation)', { analyticsId: metadata.paymentAnalyticsId });
          }
        }
      }
    ]);
  }
}

module.exports = PaymentSaga;
