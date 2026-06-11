const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getOrCreateChat,
  getMyChats,
  getMessages,
  sendMessage,
  markAsRead,
  getUnreadCount
} = require('../controllers/chatController');

router.get('/unread', protect, getUnreadCount);
router.get('/my-chats', protect, getMyChats);
router.get('/vehicle/:vehicleId', protect, getOrCreateChat);
router.get('/:chatId/messages', protect, getMessages);
router.post('/send', protect, sendMessage);
router.put('/:chatId/read', protect, markAsRead);

module.exports = router;
