import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { XCircle, Calendar, MapPin, DollarSign, Eye, AlertTriangle, ArrowLeft, Loader2, Info } from 'lucide-react';

const tabs = [
  { key: 'upcoming', label: 'Upcoming', filter: ['pending', 'approved', 'paid'] },
  { key: 'active', label: 'Active', filter: ['active'] },
  { key: 'completed', label: 'Completed', filter: ['completed'] },
  { key: 'cancelled', label: 'Cancelled', filter: ['cancelled', 'rejected'] },
];

const cancellationReasons = [
  { key: 'change_of_plans', label: 'Change of plans' },
  { key: 'found_another', label: 'Found another vehicle' },
  { key: 'price_issue', label: 'Price issue' },
  { key: 'emergency', label: 'Emergency' },
  { key: 'vehicle_issue', label: 'Vehicle issue' },
  { key: 'other', label: 'Other' },
];

const reasonLabels = cancellationReasons.reduce((acc, r) => { acc[r.key] = r.label; return acc; }, {});

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('change_of_plans');
  const [cancelComment, setCancelComment] = useState('');
  const [cancelLoading, setCancelLoading] = useState(false);

  const fetchBookings = () => {
    api.get('/bookings/my')
      .then((res) => { setBookings(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const openCancel = (booking) => {
    setCancelModal(booking);
    setCancelReason('change_of_plans');
    setCancelComment('');
  };

  const handleCancel = async () => {
    if (!cancelModal) return;
    setCancelLoading(true);
    try {
      const res = await api.put(`/bookings/${cancelModal._id}/cancel`, { reason: cancelReason, comment: cancelComment });
      toast.success(res.data.message);
      if (res.data.refundAmount > 0) {
        toast.success(`Refund of ₹${res.data.refundAmount} (${res.data.refundPercentage}%) initiated`);
      }
      setCancelModal(null);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    } finally {
      setCancelLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-purple-100 text-purple-700';
      case 'approved': return 'bg-blue-100 text-blue-700';
      case 'active': return 'bg-indigo-100 text-indigo-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filtered = bookings.filter(b => tabs.find(t => t.key === activeTab)?.filter.includes(b.status));

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-[#0F172A] mb-6">My Bookings</h2>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${activeTab === t.key ? 'bg-[#2563EB] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
            <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">No {activeTab} bookings.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((b, i) => (
              <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col md:flex-row gap-4 items-start md:items-center">
                <img src={b.car?.images?.[0]?.url || b.car?.images?.[0] || 'https://via.placeholder.com/120x80'} alt="" className="w-full md:w-28 h-16 object-cover rounded-lg" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-bold text-[#0F172A]">{b.car?.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${getStatusColor(b.status)}`}>{b.status}</span>
                    {b.refundAmount > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                        Refund ₹{b.refundAmount}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {b.pickupLocation}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(b.pickupDate).toLocaleDateString()} → {new Date(b.returnDate).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> ₹{b.totalAmount}</span>
                  </div>
                  {b.status === 'cancelled' && b.cancellationReason && (
                    <p className="text-xs text-gray-400 mt-1">Reason: {reasonLabels[b.cancellationReason] || b.cancellationReason}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Link to={`/bookings/${b._id}`} className="px-3 py-2 rounded-lg border text-sm font-medium hover:bg-gray-50 transition flex items-center gap-1">
                    <Eye className="w-4 h-4" /> View
                  </Link>
                  {['pending', 'approved', 'paid'].includes(b.status) && (
                    <button onClick={() => openCancel(b)} className="px-3 py-2 rounded-lg border text-red-500 text-sm font-medium hover:bg-red-50 transition flex items-center gap-1">
                      <XCircle className="w-4 h-4" /> Cancel
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Cancellation Modal */}
      <AnimatePresence>
        {cancelModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => !cancelLoading && setCancelModal(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
              onClick={e => e.stopPropagation()}>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#0F172A]">Cancel Booking</h3>
                    <p className="text-sm text-gray-500">{cancelModal.car?.name}</p>
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-3 mb-4 flex items-start gap-2">
                  <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <p className="text-xs text-blue-700">
                    <strong>Cancellation Policy:</strong> Free cancellation (100% refund) if more than 24 hours before pickup. 50% refund within 24 hours. No refund if trip has started.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">Reason for cancellation</label>
                    <select value={cancelReason} onChange={(e) => setCancelReason(e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-200">
                      {cancellationReasons.map(r => <option key={r.key} value={r.key}>{r.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">Additional comments (optional)</label>
                    <textarea value={cancelComment} onChange={(e) => setCancelComment(e.target.value)}
                      placeholder="Tell us more about why you're cancelling..."
                      rows={3}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-200 resize-none" />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button onClick={() => setCancelModal(null)} disabled={cancelLoading}
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition flex items-center justify-center gap-1">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button onClick={handleCancel} disabled={cancelLoading}
                    className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition flex items-center justify-center gap-1">
                    {cancelLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                    Confirm Cancellation
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyBookings;
