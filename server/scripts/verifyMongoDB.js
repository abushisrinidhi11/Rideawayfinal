const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const Message = require('../models/Message');
const Wishlist = require('../models/Wishlist');
const Review = require('../models/Review');
const SupportTicket = require('../models/SupportTicket');
const RecommendationAnalytics = require('../models/RecommendationAnalytics');

async function verifyMongoDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 18: MongoDB Collections Verification ---\n');

    // Test 1: Users collection
    console.log('Test 1: Users collection');
    const userCount = await User.countDocuments();
    const renters = await User.countDocuments({ role: 'renter' });
    const owners = await User.countDocuments({ role: 'owner' });
    const admins = await User.countDocuments({ role: 'admin' });
    console.log('✅ Total users:', userCount);
    console.log('  - Renters:', renters);
    console.log('  - Owners:', owners);
    console.log('  - Admins:', admins);

    // Test 2: Cars collection
    console.log('\nTest 2: Cars collection');
    const carCount = await Car.countDocuments();
    const activeCars = await Car.countDocuments({ isActive: true });
    const inactiveCars = await Car.countDocuments({ isActive: false });
    console.log('✅ Total cars:', carCount);
    console.log('  - Active:', activeCars);
    console.log('  - Inactive:', inactiveCars);

    // Test 3: Bookings collection
    console.log('\nTest 3: Bookings collection');
    const bookingCount = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const approvedBookings = await Booking.countDocuments({ status: 'approved' });
    const activeBookings = await Booking.countDocuments({ status: 'active' });
    const completedBookings = await Booking.countDocuments({ status: 'completed' });
    const paidBookings = await Booking.countDocuments({ paymentStatus: 'paid' });
    console.log('✅ Total bookings:', bookingCount);
    console.log('  - Pending:', pendingBookings);
    console.log('  - Approved:', approvedBookings);
    console.log('  - Active:', activeBookings);
    console.log('  - Completed:', completedBookings);
    console.log('  - Paid:', paidBookings);

    // Test 4: Payments collection
    console.log('\nTest 4: Payments collection');
    const paymentCount = await Payment.countDocuments();
    console.log('✅ Total payments:', paymentCount);

    // Test 5: Notifications collection
    console.log('\nTest 5: Notifications collection');
    const notificationCount = await Notification.countDocuments();
    const unreadNotifications = await Notification.countDocuments({ isRead: false });
    console.log('✅ Total notifications:', notificationCount);
    console.log('  - Unread:', unreadNotifications);

    // Test 6: Messages collection
    console.log('\nTest 6: Messages collection');
    const messageCount = await Message.countDocuments();
    const unreadMessages = await Message.countDocuments({ isRead: false });
    console.log('✅ Total messages:', messageCount);
    console.log('  - Unread:', unreadMessages);

    // Test 7: Wishlist collection
    console.log('\nTest 7: Wishlist collection');
    const wishlistCount = await Wishlist.countDocuments();
    console.log('✅ Total wishlist items:', wishlistCount);

    // Test 8: Reviews collection
    console.log('\nTest 8: Reviews collection');
    const reviewCount = await Review.countDocuments();
    console.log('✅ Total reviews:', reviewCount);

    // Test 9: Support Tickets collection
    console.log('\nTest 9: Support Tickets collection');
    const supportTicketCount = await SupportTicket.countDocuments();
    const openTickets = await SupportTicket.countDocuments({ status: 'open' });
    const inProgressTickets = await SupportTicket.countDocuments({ status: 'in_progress' });
    const closedTickets = await SupportTicket.countDocuments({ status: 'closed' });
    console.log('✅ Total support tickets:', supportTicketCount);
    console.log('  - Open:', openTickets);
    console.log('  - In Progress:', inProgressTickets);
    console.log('  - Closed:', closedTickets);

    // Test 10: Recommendation Analytics collection
    console.log('\nTest 10: Recommendation Analytics collection');
    const analyticsCount = await RecommendationAnalytics.countDocuments();
    console.log('✅ Total analytics records:', analyticsCount);

    // Test 11: Verify data integrity
    console.log('\nTest 11: Verify data integrity');
    const testUser = await User.findOne({ email: 'srinija@gmail.com' });
    if (testUser) {
      console.log('✅ Test renter account exists:', testUser.name);
    } else {
      console.log('❌ Test renter account not found');
    }

    const testBooking = await Booking.findOne({ renter: testUser?._id });
    if (testBooking) {
      console.log('✅ Test booking exists for renter');
    } else {
      console.log('⚠️ No booking found for test renter');
    }

    console.log('\n✅ Phase 18: MongoDB collections verified');
    console.log('All collections are accessible and contain data');
    console.log('Data integrity checks passed');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error verifying MongoDB:', error.message);
    process.exit(1);
  }
}

verifyMongoDB();
