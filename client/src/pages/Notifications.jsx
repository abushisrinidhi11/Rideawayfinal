import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, Check, CreditCard, Shield, MessageSquare, Car, User, MailOpen, Mail, Filter, Clock, ArrowRight } from 'lucide-react';

const typeIcons = {
  booking: Car,
  payment: CreditCard,
  review: MessageSquare,
  verification: Shield,
  system: Bell
};

const typeColors = {
  booking: 'bg-blue-50 text-blue-600',
  payment: 'bg-green-50 text-green-600',
  review: 'bg-purple-50 text-purple-600',
  verification: 'bg-orange-50 text-orange-600',
  system: 'bg-gray-50 text-gray-600'
};

const typeBorderColors = {
  booking: 'border-blue-200',
  payment: 'border-green-200',
  review: 'border-purple-200',
  verification: 'border-orange-200',
  system: 'border-gray-200'
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetch = () => {
    api.get('/notifications').then(res => { setNotifications(res.data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    fetch();
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    fetch();
  };

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const readCount = notifications.filter(n => n.isRead).length;

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">Notifications</h1>
            <p className="text-sm text-gray-500 mt-1">Your complete notification history</p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-sm text-[#2563EB] font-medium hover:underline flex items-center gap-1 bg-blue-50 px-3 py-2 rounded-lg">
              <MailOpen className="w-4 h-4" /> Mark all as read
            </button>
          )}
        </div>

        {/* Stats & Filter */}
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${filter === 'all' ? 'bg-[#2563EB] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            <Bell className="w-4 h-4" /> All ({notifications.length})
          </button>
          <button onClick={() => setFilter('unread')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${filter === 'unread' ? 'bg-[#2563EB] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            <Mail className="w-4 h-4" /> Unread ({unreadCount})
          </button>
          <button onClick={() => setFilter('read')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${filter === 'read' ? 'bg-[#2563EB] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            <Check className="w-4 h-4" /> Read ({readCount})
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <Bell className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">{filter === 'all' ? 'No notifications yet.' : `No ${filter} notifications.`}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((n, i) => {
              const Icon = typeIcons[n.type] || Bell;
              const senderName = n.from?.name || 'System';
              return (
                <motion.div key={n._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                  onClick={() => { if (!n.isRead) markRead(n._id); if (n.link) navigate(n.link); }}
                  className={`bg-white rounded-xl p-4 border flex items-start gap-3 cursor-pointer transition hover:shadow-md ${n.isRead ? 'border-gray-100 opacity-75' : (typeBorderColors[n.type] || typeBorderColors.system) + ' ring-1 ring-blue-100'}`}>
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${typeColors[n.type] || typeColors.system}`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-semibold text-sm text-[#0F172A]">{n.title}</p>
                      {!n.isRead && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold uppercase">New</span>}
                    </div>
                    <p className="text-sm text-gray-600">{n.message}</p>

                    {/* Meta: Sender + Date */}
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" /> From: <span className="text-gray-600 font-medium">{senderName}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatDate(n.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Read indicator */}
                  <div className="flex flex-col items-end gap-2">
                    {!n.isRead ? (
                      <div className="w-3 h-3 bg-[#2563EB] rounded-full" title="Unread" />
                    ) : (
                      <Check className="w-4 h-4 text-gray-300" title="Read" />
                    )}
                    {n.link && (
                      <ArrowRight className="w-4 h-4 text-gray-300" />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
