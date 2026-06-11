const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Message = require('./models/Message');
const ChatMessage = require('./models/ChatMessage');
const Chat = require('./models/Chat');
const User = require('./models/User');
const Notification = require('./models/Notification');

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userRoom = `user_${socket.userId}`;
    socket.join(userRoom);

    socket.on('send_message', async (data) => {
      try {
        const msg = await Message.create({
          sender: socket.userId,
          receiver: data.receiver,
          booking: data.booking,
          content: data.content
        });
        await msg.populate('sender', 'name');
        const receiverRoom = `user_${data.receiver}`;
        io.to(receiverRoom).emit('new_message', msg);
        io.to(userRoom).emit('new_message', msg);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('typing', (data) => {
      const receiverRoom = `user_${data.receiver}`;
      io.to(receiverRoom).emit('user_typing', { sender: socket.userId, booking: data.booking });
    });

    // ===== PRIVATE VEHICLE CHAT =====

    socket.on('join_chat', async (data) => {
      try {
        const { chatId } = data;
        const chat = await Chat.findById(chatId);
        if (!chat) return socket.emit('error', { message: 'Chat not found' });

        const isParticipant = chat.owner.toString() === socket.userId || chat.renter.toString() === socket.userId;
        if (!isParticipant) return socket.emit('error', { message: 'Access denied' });

        socket.join(`chat_${chatId}`);
        socket.emit('joined_chat', { chatId });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('send_chat_message', async (data) => {
      try {
        const { chatId, text } = data;
        const chat = await Chat.findById(chatId);
        if (!chat) return socket.emit('error', { message: 'Chat not found' });

        const isParticipant = chat.owner.toString() === socket.userId || chat.renter.toString() === socket.userId;
        if (!isParticipant) return socket.emit('error', { message: 'Access denied' });

        const message = await ChatMessage.create({
          chat: chatId,
          sender: socket.userId,
          text: text.trim()
        });

        await message.populate('sender', 'name avatar');

        // Update chat metadata
        chat.lastMessage = text.trim();
        chat.lastMessageAt = new Date();
        const receiverId = chat.owner.toString() === socket.userId ? chat.renter.toString() : chat.owner.toString();
        if (chat.owner.toString() === socket.userId) {
          chat.renterUnreadCount += 1;
        } else {
          chat.ownerUnreadCount += 1;
        }
        await chat.save();

        // Emit to chat room
        io.to(`chat_${chatId}`).emit('receive_chat_message', {
          message,
          chatId
        });

        // Emit unread update to receiver
        io.to(`user_${receiverId}`).emit('chat_unread_update', { chatId });

        // Create notification for receiver
        try {
          const sender = await User.findById(socket.userId).lean();
          const notification = await Notification.create({
            user: receiverId,
            from: socket.userId,
            title: 'New Message',
            message: `New message from ${sender?.name || 'Someone'}`,
            type: 'message',
            link: `/chat/${chatId}`,
            isRead: false
          });
          io.to(`user_${receiverId}`).emit('notification', notification);
        } catch (notifErr) {
          console.error('Chat notification failed:', notifErr.message);
        }
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('typing', (data) => {
      const { chatId } = data;
      socket.to(`chat_${chatId}`).emit('user_typing', {
        chatId,
        senderId: socket.userId
      });
    });

    socket.on('stop_typing', (data) => {
      const { chatId } = data;
      socket.to(`chat_${chatId}`).emit('user_stop_typing', {
        chatId,
        senderId: socket.userId
      });
    });

    socket.on('mark_chat_read', async (data) => {
      try {
        const { chatId } = data;
        const chat = await Chat.findById(chatId);
        if (!chat) return;

        const isParticipant = chat.owner.toString() === socket.userId || chat.renter.toString() === socket.userId;
        if (!isParticipant) return;

        await ChatMessage.updateMany(
          { chat: chatId, sender: { $ne: socket.userId }, isRead: false },
          { isRead: true }
        );

        if (chat.owner.toString() === socket.userId) {
          chat.ownerUnreadCount = 0;
        } else {
          chat.renterUnreadCount = 0;
        }
        await chat.save();

        io.to(`chat_${chatId}`).emit('messages_read', { chatId, readerId: socket.userId });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('disconnect', () => {
      socket.leave(userRoom);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

const emitNotification = (userId, notification) => {
  if (!io) return;
  io.to(`user_${userId}`).emit('notification', notification);
};

module.exports = { initSocket, getIO, emitNotification };
