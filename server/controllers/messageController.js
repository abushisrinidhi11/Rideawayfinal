const Message = require('../models/Message');

exports.sendMessage = async (req, res) => {
  try {
    const { receiver, booking, content } = req.body;
    const msg = await Message.create({ sender: req.user._id, receiver, booking, content });
    await msg.populate('sender', 'name');
    res.status(201).json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { bookingId, otherUserId } = req.query;
    const messages = await Message.find({
      booking: bookingId,
      $or: [
        { sender: req.user._id, receiver: otherUserId },
        { sender: otherUserId, receiver: req.user._id }
      ]
    }).sort({ createdAt: 1 }).populate('sender', 'name').lean();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getConversations = async (req, res) => {
  try {
    // Get latest message per booking where user is involved
    const messages = await Message.aggregate([
      { $match: { $or: [{ sender: req.user._id }, { receiver: req.user._id }] } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$booking', latestMessage: { $first: '$$ROOT' } } },
      { $lookup: { from: 'bookings', localField: '_id', foreignField: '_id', as: 'booking' } },
      { $unwind: '$booking' },
      { $lookup: { from: 'users', localField: 'latestMessage.sender', foreignField: '_id', as: 'sender' } },
      { $unwind: '$sender' },
      { $project: { booking: 1, latestMessage: 1, sender: { name: 1, _id: 1 } } }
    ]);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    await Message.updateMany(
      { booking: req.params.bookingId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
