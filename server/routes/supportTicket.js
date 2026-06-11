const express = require('express');
const router = express.Router();
const {
  createTicket, getMyTickets, getTicketById, addResponse, updateTicketStatus, getAllTickets
} = require('../controllers/supportTicketController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, createTicket);
router.get('/my', protect, getMyTickets);
router.get('/all', protect, adminOnly, getAllTickets);
router.get('/:id', protect, getTicketById);
router.post('/:id/response', protect, addResponse);
router.put('/:id/status', protect, updateTicketStatus);

module.exports = router;
