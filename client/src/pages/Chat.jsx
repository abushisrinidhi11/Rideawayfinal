import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Send, MoreVertical, Phone, Video, Image as ImageIcon,
  Smile, Check, CheckCheck, Loader2, Circle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const token = localStorage.getItem('token');
  const { socket, isConnected } = useSocket(token);
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const otherUser = chat ? (
    chat.owner?._id === user?._id ? chat.renter : chat.owner
  ) : null;

  // Fetch chat and messages
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [chatRes, msgRes] = await Promise.all([
          api.get(`/chats/my-chats`),
          api.get(`/chats/${chatId}/messages`)
        ]);
        if (chatRes.data.success) {
          const found = chatRes.data.chats.find(c => c._id === chatId);
          if (found) setChat(found);
        }
        if (msgRes.data.success) {
          setMessages(msgRes.data.messages);
        }
      } catch (err) {
        toast.error('Failed to load chat');
      } finally {
        setLoading(false);
      }
    };
    if (chatId) fetchData();
  }, [chatId]);

  // Socket events
  useEffect(() => {
    if (!socket || !chatId) return;

    socket.emit('join_chat', { chatId });

    const handleReceive = (data) => {
      if (data.chatId === chatId) {
        setMessages(prev => [...prev, data.message]);
      }
    };

    const handleTyping = (data) => {
      if (data.chatId === chatId) setTyping(true);
    };

    const handleStopTyping = (data) => {
      if (data.chatId === chatId) setTyping(false);
    };

    const handleRead = (data) => {
      if (data.chatId === chatId) {
        setMessages(prev => prev.map(m => ({ ...m, isRead: true })));
      }
    };

    socket.on('receive_chat_message', handleReceive);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);
    socket.on('messages_read', handleRead);

    return () => {
      socket.off('receive_chat_message', handleReceive);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
      socket.off('messages_read', handleRead);
    };
  }, [socket, chatId]);

  // Mark as read when opening
  useEffect(() => {
    if (!socket || !chatId) return;
    socket.emit('mark_chat_read', { chatId });
    api.put(`/chats/${chatId}/read`).catch(() => {});
  }, [socket, chatId]);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim() || !socket || !chatId) return;

    const tempMessage = {
      _id: `temp_${Date.now()}`,
      sender: { _id: user._id, name: user.name },
      text: input.trim(),
      createdAt: new Date().toISOString(),
      isRead: false,
      pending: true
    };

    setMessages(prev => [...prev, tempMessage]);
    setInput('');

    socket.emit('send_chat_message', { chatId, text: input.trim() });

    // Fallback HTTP
    api.post('/chats/send', { chatId, text: input.trim() })
      .then(res => {
        if (res.data.success) {
          setMessages(prev => prev.map(m =>
            m._id === tempMessage._id ? { ...res.data.message, isRead: true } : m
          ));
        }
      })
      .catch(() => {
        setMessages(prev => prev.map(m =>
          m._id === tempMessage._id ? { ...m, failed: true } : m
        ));
      });
  };

  const handleTyping = () => {
    if (!socket || !chatId) return;
    socket.emit('typing', { chatId });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('stop_typing', { chatId });
    }, 2000);
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, msg) => {
    const date = formatDate(msg.createdAt);
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center text-white font-bold">
          {otherUser?.name?.charAt(0) || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm text-gray-900 truncate">{otherUser?.name || 'Unknown'}</h3>
          <p className="text-xs text-gray-500">
            {isConnected ? (
              typing ? 'typing...' : (
                <span className="flex items-center gap-1">
                  <Circle className="w-2 h-2 text-green-500 fill-green-500" /> Online
                </span>
              )
            ) : 'Connecting...'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-gray-100 rounded-full transition text-gray-500">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition text-gray-500">
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition text-gray-500">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Vehicle Context */}
      {chat?.vehicle && (
        <div className="bg-blue-50 px-4 py-2 flex items-center gap-3 border-b border-blue-100">
          <img
            src={chat.vehicle.images?.[0]?.url || chat.vehicle.images?.[0] || 'https://via.placeholder.com/60x40'}
            alt={chat.vehicle.name}
            className="w-14 h-10 rounded object-cover"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{chat.vehicle.name}</p>
            <p className="text-xs text-gray-500">{chat.vehicle.brand} · ${chat.vehicle.pricePerDay}/day</p>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <AnimatePresence>
          {Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date} className="space-y-2">
              <div className="flex justify-center">
                <span className="text-[10px] bg-gray-200 text-gray-600 px-3 py-1 rounded-full">{date}</span>
              </div>
              {msgs.map((msg, i) => {
                const isMe = msg.sender?._id === user?._id;
                return (
                  <motion.div
                    key={msg._id || i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] ${isMe ? 'bg-[#2563EB] text-white' : 'bg-white text-gray-800'} rounded-2xl px-4 py-2 shadow-sm`}>
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      <div className={`flex items-center justify-end gap-1 mt-1 ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>
                        <span className="text-[10px]">{formatTime(msg.createdAt)}</span>
                        {isMe && (
                          msg.pending ? <Loader2 className="w-3 h-3 animate-spin" /> :
                          msg.failed ? <span className="text-red-300 text-[10px]">Failed</span> :
                          msg.isRead ? <CheckCheck className="w-3 h-3" /> : <Check className="w-3 h-3" />
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 sticky bottom-0">
        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-400 hover:text-gray-600 transition">
            <ImageIcon className="w-5 h-5" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 transition">
            <Smile className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => { setInput(e.target.value); handleTyping(); }}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim()}
            className="p-2.5 bg-[#2563EB] text-white rounded-full hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
