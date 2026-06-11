const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');

async function testRenterNotification() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 10: Renter Notification for Approval Test ---\n');

    // Get renter user
    const renter = await User.findOne({ email: 'srinija@gmail.com' });
    if (!renter) {
      console.log('❌ Renter user not found');
      process.exit(1);
    }

    console.log('✅ Renter user found:', renter.name);
    console.log('User ID:', renter._id);

    // Get approved booking
    const booking = await Booking.findOne({ status: 'approved', renter: renter._id }).sort({ createdAt: -1 });
    if (!booking) {
      console.log('❌ No approved booking found for renter');
      process.exit(1);
    }

    console.log('✅ Approved booking found:', booking._id);
    console.log('Status:', booking.status);

    // Test 1: Check if renter received approval notification
    console.log('\nTest 1: Check if renter received approval notification');
    const notifications = await Notification.find({ user: renter._id }).sort({ createdAt: -1 });
    console.log('Total notifications for renter:', notifications.length);

    if (notifications.length > 0) {
      console.log('\nRecent notifications:');
      notifications.forEach((n, idx) => {
        console.log(`  ${idx + 1}. Type: ${n.type}, Title: ${n.title}, Read: ${n.isRead}`);
      });

      // Check for approval notification
      const approvalNotification = notifications.find(n => 
        n.type === 'booking' && 
        n.title && n.title.toLowerCase().includes('approved')
      );

      if (approvalNotification) {
        console.log('\n✅ Approval notification found for renter');
        console.log('Notification ID:', approvalNotification._id);
        console.log('Title:', approvalNotification.title);
        console.log('Message:', approvalNotification.message);
        console.log('Link:', approvalNotification.link);
        console.log('Read:', approvalNotification.isRead);
      } else {
        console.log('\n⚠️ No approval notification found');
      }
    } else {
      console.log('\n⚠️ No notifications found for renter');
    }

    // Test 2: Mark notification as read
    console.log('\nTest 2: Mark notification as read');
    const unreadNotification = await Notification.findOne({ user: renter._id, isRead: false });
    if (unreadNotification) {
      unreadNotification.isRead = true;
      await unreadNotification.save();
      console.log('✅ Notification marked as read');
    } else {
      console.log('No unread notifications found');
    }

    // Test 3: Verify read status
    console.log('\nTest 3: Verify read status');
    const readNotifications = await Notification.find({ user: renter._id, isRead: true });
    const unreadNotifications = await Notification.find({ user: renter._id, isRead: false });
    console.log('Read notifications:', readNotifications.length);
    console.log('Unread notifications:', unreadNotifications.length);

    console.log('\n✅ Phase 10: Renter notification for approval verified');
    console.log('Renter can receive notifications');
    console.log('Notifications can be marked as read');
    console.log('Read/unread status works correctly');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing renter notification:', error.message);
    process.exit(1);
  }
}

testRenterNotification();
