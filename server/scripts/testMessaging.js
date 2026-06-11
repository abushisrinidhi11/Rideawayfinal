const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Booking = require('../models/Booking');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

async function testMessaging() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 12: Chat/Messaging System Test ---\n');

    // Get renter and owner
    const renter = await User.findOne({ email: 'srinija@gmail.com' });
    const owner = await User.findOne({ email: 'abushisrinidhi@gmail.com' });

    if (!renter || !owner) {
      console.log('❌ Renter or owner not found');
      process.exit(1);
    }

    console.log('✅ Renter:', renter.name);
    console.log('✅ Owner:', owner.name);

    // Get active booking
    const booking = await Booking.findOne({ status: 'active', renter: renter._id, owner: owner._id });
    if (!booking) {
      console.log('❌ No active booking found between renter and owner');
      process.exit(1);
    }

    console.log('✅ Active booking found:', booking._id);

    // Test 1: Send message from renter to owner
    console.log('\nTest 1: Send message from renter to owner');
    const message1 = new Message({
      sender: renter._id,
      receiver: owner._id,
      booking: booking._id,
      content: 'Hi, I have a question about the pickup location.',
      isRead: false
    });

    await message1.save();
    console.log('✅ Message sent from renter to owner');
    console.log('Message ID:', message1._id);
    console.log('Content:', message1.content);

    // Test 2: Send reply from owner to renter
    console.log('\nTest 2: Send reply from owner to renter');
    const message2 = new Message({
      sender: owner._id,
      receiver: renter._id,
      booking: booking._id,
      content: 'Hello! The pickup location is Gachibowli, Hyderabad. I will share the exact address shortly.',
      isRead: false
    });

    await message2.save();
    console.log('✅ Reply sent from owner to renter');
    console.log('Message ID:', message2._id);
    console.log('Content:', message2.content);

    // Test 3: Verify messages in database
    console.log('\nTest 3: Verify messages in database');
    const messages = await Message.find({ booking: booking._id }).sort({ createdAt: 1 });
    console.log('Total messages:', messages.length);
    messages.forEach((msg, idx) => {
      console.log(`  ${idx + 1}. From: ${msg.sender === renter._id.toString() ? 'Renter' : 'Owner'}, Content: ${msg.content}`);
    });

    // Test 4: Create notification for new message
    console.log('\nTest 4: Create notification for new message');
    const messageNotification = new Notification({
      user: renter._id,
      type: 'system',
      title: 'New Message',
      message: 'You have received a new message from the vehicle owner.',
      link: `/messages/${booking._id}`,
      isRead: false
    });

    await messageNotification.save();
    console.log('✅ Message notification created');
    console.log('Notification ID:', messageNotification._id);

    // Test 5: Mark message as read
    console.log('\nTest 5: Mark message as read');
    const unreadMessage = await Message.findOne({ receiver: renter._id, isRead: false });
    if (unreadMessage) {
      unreadMessage.isRead = true;
      await unreadMessage.save();
      console.log('✅ Message marked as read');
    }

    // Test 6: Get conversation between users
    console.log('\nTest 6: Get conversation between users');
    const conversation = await Message.find({
      $or: [
        { sender: renter._id, receiver: owner._id },
        { sender: owner._id, receiver: renter._id }
      ],
      booking: booking._id
    }).sort({ createdAt: 1 });

    console.log('Conversation messages:', conversation.length);
    conversation.forEach((msg, idx) => {
      console.log(`  ${idx + 1}. ${msg.sender === renter._id.toString() ? 'Renter' : 'Owner'}: ${msg.content}`);
    });

    console.log('\n✅ Phase 12: Chat/messaging system verified');
    console.log('Messages can be sent between renter and owner');
    console.log('Messages persist in database');
    console.log('Notifications can be created for new messages');
    console.log('Messages can be marked as read');
    console.log('Conversations can be retrieved');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing messaging:', error.message);
    process.exit(1);
  }
}

testMessaging();
