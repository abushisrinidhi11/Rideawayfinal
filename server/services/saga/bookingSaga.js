const BaseSaga = require('./baseSaga');
const Booking = require('../../models/Booking');
const Car = require('../../models/Car');
const Payment = require('../../models/Payment');
const Notification = require('../../models/Notification');
const LocationAnalytics = require('../../models/LocationAnalytics');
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

class BookingSaga extends BaseSaga {
  constructor() {
    super('booking', [
      {
        name: 'Create Booking',
        execute: async (metadata) => {
          const { renterId, vehicleId, pickupLocation, pickupDate, returnDate, amounts } = metadata;
          
          const booking = await Booking.create({
            renter: renterId,
            owner: metadata.ownerId,
            car: vehicleId,
            pickupLocation,
            pickupDate: new Date(pickupDate),
            returnDate: new Date(returnDate),
            days: metadata.days,
            ...amounts,
            status: 'pending',
            paymentStatus: 'unpaid'
          });

          // Store booking ID in metadata for subsequent steps
          metadata.bookingId = booking._id;
          
          logger.info('Booking Created', { bookingId: booking._id });
          return booking;
        },
        compensate: async (metadata) => {
          if (metadata.bookingId) {
            await Booking.findByIdAndDelete(metadata.bookingId);
            logger.info('Booking Deleted (Compensation)', { bookingId: metadata.bookingId });
          }
        }
      },
      {
        name: 'Reserve Vehicle',
        execute: async (metadata) => {
          const { vehicleId } = metadata;
          
          const car = await Car.findById(vehicleId);
          if (!car) {
            throw new Error('Vehicle not found');
          }

          car.available = false;
          await car.save();
          
          logger.info('Vehicle Reserved', { vehicleId });
          return car;
        },
        compensate: async (metadata) => {
          const { vehicleId } = metadata;
          const car = await Car.findById(vehicleId);
          if (car) {
            car.available = true;
            await car.save();
            logger.info('Vehicle Availability Restored (Compensation)', { vehicleId });
          }
        }
      },
      {
        name: 'Create Initial Payment Record',
        execute: async (metadata) => {
          const { bookingId, renterId, amount } = metadata;
          
          const payment = await Payment.create({
            booking: bookingId,
            renter: renterId,
            amount: amount || 0,
            method: 'pending',
            transactionId: `PENDING-${Date.now()}`,
            status: 'pending',
            description: `Initial payment record for booking ${bookingId}`
          });

          metadata.paymentId = payment._id;
          
          logger.info('Payment Record Created', { paymentId: payment._id });
          return payment;
        },
        compensate: async (metadata) => {
          if (metadata.paymentId) {
            await Payment.findByIdAndDelete(metadata.paymentId);
            logger.info('Payment Record Deleted (Compensation)', { paymentId: metadata.paymentId });
          }
        }
      },
      {
        name: 'Create Notifications',
        execute: async (metadata) => {
          // Force failure at Notification step when requested
          if (metadata.failAt && metadata.failAt === 'notification') {
            throw new Error('Forced failure at Notification step');
          }

          const { bookingId, renterId, ownerId } = metadata;
          
          const notifications = [];
          
          // Notification for renter
          const renterNotification = await Notification.create({
            user: renterId,
            type: 'booking',
            title: 'Booking Created',
            message: 'Your booking has been created successfully',
            relatedBooking: bookingId
          });
          notifications.push(renterNotification._id);
          
          // Notification for owner
          if (ownerId) {
            const ownerNotification = await Notification.create({
              user: ownerId,
              type: 'booking',
              title: 'New Booking Request',
              message: 'You have a new booking request',
              relatedBooking: bookingId
            });
            notifications.push(ownerNotification._id);
          }

          metadata.notificationIds = notifications;
          
          logger.info('Notifications Created', { count: notifications.length });
          return notifications;
        },
        compensate: async (metadata) => {
          if (metadata.notificationIds && metadata.notificationIds.length > 0) {
            await Notification.deleteMany({ _id: { $in: metadata.notificationIds } });
            logger.info('Notifications Deleted (Compensation)', { count: metadata.notificationIds.length });
          }
        }
      },
      {
        name: 'Create Analytics Event',
        execute: async (metadata) => {
          const { bookingId, renterId, vehicleId, pickupLocation, amount } = metadata;
          
          const analyticsEvent = await LocationAnalytics.create({
            location: pickupLocation,
            eventType: 'booking_created',
            bookingId,
            userId: renterId,
            vehicleId,
            metadata: {
              amount,
              timestamp: new Date()
            }
          });

          metadata.analyticsId = analyticsEvent._id;
          
          logger.info('Analytics Event Created', { analyticsId: analyticsEvent._id });
          return analyticsEvent;
        },
        compensate: async (metadata) => {
          if (metadata.analyticsId) {
            await LocationAnalytics.findByIdAndDelete(metadata.analyticsId);
            logger.info('Analytics Event Deleted (Compensation)', { analyticsId: metadata.analyticsId });
          }
        }
      }
    ]);
  }
}

module.exports = BookingSaga;
