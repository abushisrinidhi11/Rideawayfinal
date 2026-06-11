const Chat = require('../models/Chat');
const ChatMessage = require('../models/ChatMessage');
const Car = require('../models/Car');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Helper to validate chat access
async function validateChatAccess(chatId, userId) {
  const chat = await Chat.findById(chatId);
  if (!chat) return { allowed: false, chat: null };
  const isParticipant = chat.owner.toString() === userId || chat.renter.toString() === userId;
  return { allowed: isParticipant, chat };
}

// GET or CREATE chat for a vehicle
exports.getOrCreateChat = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const renterId = req.user._id.toString();

    const car = await Car.findById(vehicleId).lean();
    if (!car) return res.status(404).json({ success: false, message: 'Vehicle not found' });

    const ownerId = car.owner.toString();
    if (ownerId === renterId) {
      return res.status(400).json({ success: false, message: 'You cannot chat with yourself' });
    }

    let chat = await Chat.findOne({ vehicle: vehicleId, owner: ownerId, renter: renterId })
      .populate('vehicle', 'name brand images pricePerDay')
      .populate('owner', 'name avatar')
      .populate('renter', 'name avatar');

    if (!chat) {
      chat = await Chat.create({
        vehicle: vehicleId,
        owner: ownerId,
        renter: renterId
      });
      chat = await Chat.findById(chat._id)
        .populate('vehicle', 'name brand images pricePerDay')
        .populate('owner', 'name avatar')
        .populate('renter', 'name avatar');
    }

    res.json({ success: true, chat });
  } catch (err) {
    console.error('getOrCreateChat error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get all chats for current user
exports.getMyChats = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const chats = await Chat.find({
      $or: [{ owner: userId }, { renter: userId }]
    })
      .populate('vehicle', 'name brand images pricePerDay')
      .populate('owner', 'name avatar')
      .populate('renter', 'name avatar')
      .sort({ lastMessageAt: -1 });

    res.json({ success: true, chats });
  } catch (err) {
    console.error('getMyChats error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get messages for a chat
exports.getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id.toString();

    const { allowed, chat } = await validateChatAccess(chatId, userId);
    if (!allowed) return res.status(403).json({ success: false, message: 'Access denied' });

    const messages = await ChatMessage.find({ chat: chatId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 });

    res.json({ success: true, messages });
  } catch (err) {
    console.error('getMessages error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Send a message (HTTP fallback)
exports.sendMessage = async (req, res) => {
  try {
    const { chatId, text } = req.body;
    const senderId = req.user._id.toString();

    const { allowed, chat } = await validateChatAccess(chatId, senderId);
    if (!allowed) return res.status(403).json({ success: false, message: 'Access denied' });

    const receiverId = chat.owner.toString() === senderId ? chat.renter.toString() : chat.owner.toString();

    const message = await ChatMessage.create({
      chat: chatId,
      sender: senderId,
      text: text.trim()
    });

    // Update chat metadata
    chat.lastMessage = text.trim();
    chat.lastMessageAt = new Date();
    if (chat.owner.toString() === senderId) {
      chat.renterUnreadCount += 1;
    } else {
      chat.ownerUnreadCount += 1;
    }
    await chat.save();

    // Create notification for receiver
    try {
      const sender = await User.findById(senderId).lean();
      await Notification.create({
        user: receiverId,
        from: senderId,
        title: 'New Message',
        message: `New message from ${sender?.name || 'Someone'} regarding ${chat.vehicle?.name || 'a vehicle'}`,
        type: 'message',
        link: `/chat/${chatId}`,
        isRead: false
      });
    } catch (notifErr) {
      console.error('Notification creation failed:', notifErr.message);
    }

    const populatedMessage = await ChatMessage.findById(message._id)
      .populate('sender', 'name avatar');

    res.json({ success: true, message: populatedMessage });
  } catch (err) {
    console.error('sendMessage error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Mark messages as read
exports.markAsRead = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id.toString();

    const { allowed, chat } = await validateChatAccess(chatId, userId);
    if (!allowed) return res.status(403).json({ success: false, message: 'Access denied' });

    await ChatMessage.updateMany(
      { chat: chatId, sender: { $ne: userId }, isRead: false },
      { isRead: true }
    );

    if (chat.owner.toString() === userId) {
      chat.ownerUnreadCount = 0;
    } else {
      chat.renterUnreadCount = 0;
    }
    await chat.save();

    res.json({ success: true });
  } catch (err) {
    console.error('markAsRead error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get unread count
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const chats = await Chat.find({
      $or: [{ owner: userId }, { renter: userId }]
    });

    let unread = 0;
    chats.forEach(chat => {
      if (chat.owner.toString() === userId) unread += chat.ownerUnreadCount;
      else unread += chat.renterUnreadCount;
    });

    res.json({ success: true, unreadCount: unread });
  } catch (err) {
    console.error('getUnreadCount error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
