const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { chat, getHistory, clearHistory } = require('../controllers/aiAssistantController');

router.get('/health', (req, res) => res.json({ status: 'ok', service: 'ai-assistant' }));
router.post('/chat', protect, chat);
router.get('/history', protect, getHistory);
router.delete('/history', protect, clearHistory);

module.exports = router;
