const SupportTicket = require('../models/SupportTicket');
const User = require('../models/User');
const { getIO } = require('../socket');

exports.createTicket = async (req, res) => {
  try {
    const { subject, description, category, priority } = req.body;
    const ticket = await SupportTicket.create({
      user: req.user._id,
      subject,
      description,
      category: category || 'other',
      priority: priority || 'medium',
      status: 'open'
    });
    await ticket.populate('user', 'name email');

    // Notify admins
    try {
      const admins = await User.find({ role: 'admin' }).select('_id');
      const io = getIO();
      admins.forEach(admin => {
        io.to(`user_${admin._id}`).emit('new_ticket', { ticket });
      });
    } catch (e) { /* ignore socket errors */ }

    res.status(201).json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, tickets });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTicketById = async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email')
      .populate('responses.user', 'name email');
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    const isAuthorized =
      ticket.user._id.toString() === req.user._id.toString() ||
      req.user.role === 'admin' ||
      (ticket.assignedTo && ticket.assignedTo._id.toString() === req.user._id.toString());

    if (!isAuthorized) return res.status(403).json({ message: 'Not authorized' });

    res.json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addResponse = async (req, res) => {
  try {
    const { message } = req.body;
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    const isAuthorized =
      ticket.user.toString() === req.user._id.toString() ||
      req.user.role === 'admin' ||
      (ticket.assignedTo && ticket.assignedTo.toString() === req.user._id.toString());

    if (!isAuthorized) return res.status(403).json({ message: 'Not authorized' });

    const isAdmin = req.user.role === 'admin';
    ticket.responses.push({
      user: req.user._id,
      message,
      isAdmin
    });

    // If admin responds and ticket is open, mark in_progress
    if (isAdmin && ticket.status === 'open') {
      ticket.status = 'in_progress';
    }

    await ticket.save();
    await ticket.populate('responses.user', 'name email');

    // Emit real-time update
    try {
      const io = getIO();
      io.to(`user_${ticket.user}`).emit('ticket_update', { ticketId: ticket._id, message });
      if (ticket.assignedTo) {
        io.to(`user_${ticket.assignedTo}`).emit('ticket_update', { ticketId: ticket._id, message });
      }
    } catch (e) { /* ignore */ }

    res.json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateTicketStatus = async (req, res) => {
  try {
    const { status, assignedTo } = req.body;
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    if (req.user.role !== 'admin' && ticket.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (status) ticket.status = status;
    if (assignedTo) ticket.assignedTo = assignedTo;
    if (status === 'resolved' || status === 'closed') {
      ticket.resolvedAt = new Date();
    }

    await ticket.save();
    await ticket.populate('user', 'name email');
    await ticket.populate('assignedTo', 'name email');

    // Emit update
    try {
      const io = getIO();
      io.to(`user_${ticket.user}`).emit('ticket_status_change', { ticketId: ticket._id, status: ticket.status });
    } catch (e) { /* ignore */ }

    res.json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllTickets = async (req, res) => {
  try {
    const { status, category, priority, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { subject: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const tickets = await SupportTicket.find(filter)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    const total = await SupportTicket.countDocuments(filter);

    // Statistics
    const stats = {
      total: await SupportTicket.countDocuments(),
      open: await SupportTicket.countDocuments({ status: 'open' }),
      inProgress: await SupportTicket.countDocuments({ status: 'in_progress' }),
      resolved: await SupportTicket.countDocuments({ status: 'resolved' }),
      closed: await SupportTicket.countDocuments({ status: 'closed' })
    };

    // Average resolution time (for resolved/closed)
    const resolvedTickets = await SupportTicket.find({ status: { $in: ['resolved', 'closed'] }, resolvedAt: { $exists: true } }).select('createdAt resolvedAt');
    let avgResolutionTime = 0;
    if (resolvedTickets.length > 0) {
      const totalHours = resolvedTickets.reduce((sum, t) => {
        return sum + ((new Date(t.resolvedAt) - new Date(t.createdAt)) / (1000 * 60 * 60));
      }, 0);
      avgResolutionTime = Math.round(totalHours / resolvedTickets.length);
    }
    stats.avgResolutionTime = avgResolutionTime;

    // Category distribution
    const categoryDist = await SupportTicket.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    stats.categoryDistribution = categoryDist.reduce((acc, c) => { acc[c._id] = c.count; return acc; }, {});

    res.json({ success: true, tickets, total, page: Number(page), pages: Math.ceil(total / limit), stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
