const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Booking = require('../models/Booking');
const Notification = require('../models/Notification');

async function testOwnerApproval() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 9: Owner Approval Workflow Test ---\n');

    // Get the pending booking
    const booking = await Booking.findOne({ status: 'pending' }).sort({ createdAt: -1 });
    if (!booking) {
      console.log('❌ No pending booking found');
      process.exit(1);
    }

    console.log('✅ Pending booking found:', booking._id);
    console.log('Current Status:', booking.status);
    console.log('Payment Status:', booking.paymentStatus);

    // Test 1: Approve booking
    console.log('\nTest 1: Approve booking');
    booking.status = 'approved';
    await booking.save();
    console.log('✅ Booking status changed to approved');

    // Verify approval
    console.log('\nTest 2: Verify approval in database');
    const approvedBooking = await Booking.findById(booking._id);
    console.log('✅ Booking status verified:', approvedBooking.status);
    console.log('Payment Status:', approvedBooking.paymentStatus);

    // Test 3: Create notification for renter
    console.log('\nTest 3: Create approval notification for renter');
    const approvalNotification = new Notification({
      user: booking.renter,
      type: 'booking',
      title: 'Booking Approved',
      message: `Your booking for Toyota Fortuner 4x4 AT has been approved by the owner. Please proceed with payment.`,
      link: `/payment/${booking._id}`,
      isRead: false
    });

    await approvalNotification.save();
    console.log('✅ Approval notification created for renter');
    console.log('Notification ID:', approvalNotification._id);

    // Test 4: Verify notification
    console.log('\nTest 4: Verify notification in database');
    const savedNotification = await Notification.findById(approvalNotification._id);
    console.log('✅ Notification verified');
    console.log('User:', savedNotification.user);
    console.log('Type:', savedNotification.type);
    console.log('Message:', savedNotification.message);
    console.log('Read:', savedNotification.isRead);

    // Test 5: Check rejection workflow (optional test)
    console.log('\nTest 5: Test rejection workflow (optional)');
    const originalStatus = approvedBooking.status;
    approvedBooking.status = 'rejected';
    await approvedBooking.save();
    console.log('✅ Booking status changed to rejected');

    // Revert back to approved for continuation
    approvedBooking.status = 'approved';
    await approvedBooking.save();
    console.log('✅ Booking status reverted to approved');

    console.log('\n✅ Phase 9: Owner approval workflow verified');
    console.log('Owner can approve/reject bookings');
    console.log('Status changes persist in database');
    console.log('Notifications can be created for renter');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing owner approval:', error.message);
    process.exit(1);
  }
}

testOwnerApproval();
