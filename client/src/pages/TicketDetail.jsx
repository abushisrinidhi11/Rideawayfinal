import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Send, Clock, CheckCircle, User, Shield, Loader2,
  AlertCircle, MessageSquare
} from 'lucide-react';

const statusColors = {
  open: 'bg-yellow-100 text-yellow-700',
  in_progress: 'bg-blue-100 text-blue-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-700'
};

export default function TicketDetail() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const fetchTicket = () => {
    api.get(`/support-tickets/${ticketId}`)
      .then(res => { setTicket(res.data.ticket); setLoading(false); })
      .catch(() => { toast.error('Failed to load ticket'); setLoading(false); });
  };

  useEffect(() => { fetchTicket(); }, [ticketId]);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [ticket?.responses]);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      await api.post(`/support-tickets/${ticketId}/response`, { message: reply });
      setReply('');
      fetchTicket();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (status) => {
    try {
      await api.put(`/support-tickets/${ticketId}/status`, { status });
      toast.success(`Ticket marked as ${status}`);
      fetchTicket();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const basePath = user?.role === 'owner' ? '/dashboard/owner/support' : '/dashboard/renter/support';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-8 text-center">
        <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
        <p className="text-gray-500">Ticket not found.</p>
        <Link to={basePath} className="text-[#2563EB] hover:underline text-sm mt-2 inline-block">Back to Support</Link>
      </div>
    );
  }

  const isAdmin = user?.role === 'admin';
  const isOwner = user?.role === 'owner';

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(basePath)} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-[#0F172A]">{ticket.subject}</h1>
            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
              <span className={`px-2 py-0.5 rounded-full capitalize ${statusColors[ticket.status] || 'bg-gray-100'}`}>{ticket.status.replace('_', ' ')}</span>
              <span>•</span>
              <span className="capitalize">{ticket.category}</span>
              <span>•</span>
              <span className="capitalize">{ticket.priority} priority</span>
            </div>
          </div>
          {(isAdmin || isOwner) && ticket.status !== 'closed' && (
            <div className="flex gap-2">
              {ticket.status === 'open' && (
                <button onClick={() => handleStatusChange('in_progress')}
                  className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition">
                  Mark In Progress
                </button>
              )}
              {ticket.status === 'in_progress' && (
                <button onClick={() => handleStatusChange('resolved')}
                  className="px-3 py-2 rounded-lg bg-green-600 text-white text-xs font-medium hover:bg-green-700 transition">
                  Resolve
                </button>
              )}
              <button onClick={() => handleStatusChange('closed')}
                className="px-3 py-2 rounded-lg border text-xs font-medium hover:bg-gray-50 transition">
                Close
              </button>
            </div>
          )}
        </div>

        {/* Conversation */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <p className="text-sm text-gray-600">{ticket.description}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
              <span className="flex items-center gap-1"><User className="w-3 h-3" /> {ticket.user?.name}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(ticket.createdAt).toLocaleString()}</span>
            </div>
          </div>

          <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
            {(ticket.responses || []).map((r, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${r.isAdmin ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  r.isAdmin ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {r.isAdmin ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>
                <div className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                  r.isAdmin ? 'bg-purple-50 text-purple-900' : 'bg-blue-50 text-blue-900'
                }`}>
                  <p>{r.message}</p>
                  <p className="text-xs mt-1 opacity-60">{r.user?.name} • {new Date(r.createdAt).toLocaleString()}</p>
                </div>
              </motion.div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Reply Input */}
          {ticket.status !== 'closed' && (
            <form onSubmit={handleSendReply} className="p-4 border-t bg-gray-50">
              <div className="flex gap-2">
                <input value={reply} onChange={e => setReply(e.target.value)}
                  placeholder="Type your reply..."
                  className="flex-1 px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                  disabled={sending} />
                <button type="submit" disabled={sending || !reply.trim()}
                  className="px-4 py-2.5 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition flex items-center gap-1 disabled:opacity-50">
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Send
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
