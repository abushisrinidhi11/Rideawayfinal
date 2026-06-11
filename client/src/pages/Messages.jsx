import { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { MessageSquare, User, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Messages() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchChats();
    fetchUnread();
  }, []);

  const fetchChats = async () => {
    try {
      const res = await api.get('/chats/my-chats');
      if (res.data.success) setChats(res.data.chats);
    } catch (err) {
      console.error('Failed to fetch chats:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnread = async () => {
    try {
      const res = await api.get('/chats/unread');
      if (res.data.success) setUnreadTotal(res.data.unreadCount);
    } catch (err) {
      console.error('Failed to fetch unread:', err);
    }
  };

  const getOtherUser = (chat) => {
    return chat.owner?._id === user?._id ? chat.renter : chat.owner;
  };

  const getUnreadCount = (chat) => {
    if (!user) return 0;
    return chat.owner?._id === user._id ? chat.ownerUnreadCount : chat.renterUnreadCount;
  };

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#0F172A]">Messages</h1>
          <p className="text-sm text-gray-500 mt-1">
            {unreadTotal > 0 ? `${unreadTotal} unread message${unreadTotal > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl p-4 h-20 animate-pulse" />
            ))}
          </div>
        ) : chats.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No conversations yet</h3>
            <p className="text-sm text-gray-500 mb-4">Start a conversation by contacting a vehicle owner from the vehicle details page.</p>
            <button onClick={() => navigate('/cars')} className="bg-[#2563EB] text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
              Browse Vehicles
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {chats.map((chat) => {
              const other = getOtherUser(chat);
              const unread = getUnreadCount(chat);
              return (
                <motion.button
                  key={chat._id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => navigate(`/chat/${chat._id}`)}
                  className="w-full bg-white rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition border border-gray-100 text-left"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center text-white font-bold text-lg shrink-0">
                    {other?.name?.charAt(0) || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-[#0F172A] text-sm">{other?.name || 'Unknown'}</h3>
                      <span className="text-[10px] text-gray-400">{formatTime(chat.lastMessageAt)}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <p className={`text-xs truncate ${unread > 0 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                        {chat.lastMessage || 'No messages yet'}
                      </p>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">{chat.vehicle?.name || ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {unread > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center">
                        {unread}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
