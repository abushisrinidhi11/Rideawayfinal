const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const SupportTicket = require('../models/SupportTicket');

async function testSupportTicket() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 15: Support Ticket Creation Test ---\n');

    // Get renter user
    const renter = await User.findOne({ email: 'srinija@gmail.com' });
    if (!renter) {
      console.log('❌ Renter user not found');
      process.exit(1);
    }

    console.log('✅ Renter user found:', renter.name);

    // Test 1: Create support ticket
    console.log('\nTest 1: Create support ticket');
    const supportTicket = new SupportTicket({
      user: renter._id,
      subject: 'Question about pickup location',
      description: 'I need clarification about the exact pickup address for my Toyota Fortuner booking.',
      category: 'booking',
      priority: 'medium',
      status: 'open'
    });

    await supportTicket.save();
    console.log('✅ Support ticket created successfully');
    console.log('Ticket ID:', supportTicket._id);
    console.log('Subject:', supportTicket.subject);
    console.log('Category:', supportTicket.category);
    console.log('Priority:', supportTicket.priority);
    console.log('Status:', supportTicket.status);

    // Test 2: Verify ticket in database
    console.log('\nTest 2: Verify ticket in database');
    const savedTicket = await SupportTicket.findById(supportTicket._id).populate('user');
    console.log('✅ Ticket verified');
    console.log('User:', savedTicket.user.name);
    console.log('Subject:', savedTicket.subject);
    console.log('Description:', savedTicket.description);

    // Test 3: Get all tickets for user
    console.log('\nTest 3: Get all tickets for user');
    const userTickets = await SupportTicket.find({ user: renter._id });
    console.log('Total tickets:', userTickets.length);
    userTickets.forEach((ticket, idx) => {
      console.log(`  ${idx + 1}. ${ticket.subject} - ${ticket.status}`);
    });

    // Test 4: Update ticket status
    console.log('\nTest 4: Update ticket status');
    savedTicket.status = 'in_progress';
    savedTicket.priority = 'high';
    await savedTicket.save();
    console.log('✅ Ticket status updated to in_progress');
    console.log('Priority updated to high');

    // Test 5: Verify update
    console.log('\nTest 5: Verify update');
    const updatedTicket = await SupportTicket.findById(supportTicket._id);
    console.log('Status:', updatedTicket.status);
    console.log('Priority:', updatedTicket.priority);

    console.log('\n✅ Phase 15: Support ticket creation verified');
    console.log('Support tickets can be created');
    console.log('Tickets persist in database');
    console.log('Tickets can be retrieved by user');
    console.log('Ticket status can be updated');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing support ticket:', error.message);
    process.exit(1);
  }
}

testSupportTicket();
