import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { ClipboardList, Check, X, Calendar, DollarSign, MapPin, User, Shield } from 'lucide-react';
import RiskScoreCard from '../components/RiskScoreCard';

const tabs = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'paid', label: 'Paid' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'rejected', label: 'Rejected' },
];

export default function OwnerBookings() {
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [riskData, setRiskData] = useState({}); // bookingId -> risk info

  const fetch = () => {
    api.get('/bookings/owner').then(res => { setBookings(res.data); setLoading(false); }).catch(() => setLoading(false));
  };

  const fetchRisk = async (bookingId) => {
    if (riskData[bookingId]) return;
    try {
      const res = await api.get(`/trust-safety/booking/${bookingId}`);
      setRiskData(prev => ({ ...prev, [bookingId]: res.data }));
    } catch { /* silently ignore */ }
  };

  useEffect(() => { fetch(); }, []);

  const handleApprove = async (id) => {
    try { await api.patch(`/bookings/${id}/approve`); toast.success('Booking approved'); fetch(); }
    catch { toast.error('Approval failed'); }
  };

  const handleReject = async (id) => {
    try { await api.patch(`/bookings/${id}/reject`); toast.success('Booking rejected'); fetch(); }
    catch { toast.error('Rejection failed'); }
  };

  const filtered = bookings.filter(b => b.status === activeTab);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <ClipboardList className="w-8 h-8 text-[#2563EB]" />
          <h1 className="text-2xl font-bold text-[#0F172A]">Booking Requests</h1>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${activeTab === t.key ? 'bg-[#2563EB] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
            <ClipboardList className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">No {activeTab} bookings.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((b, i) => (
              <div key={b._id}>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col md:flex-row gap-4 items-start md:items-center">
                <img src={b.car?.images?.[0]?.url || b.car?.images?.[0] || 'https://via.placeholder.com/400x250'} alt="" className="w-full md:w-24 h-16 object-cover rounded-lg" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-bold text-[#0F172A]">{b.car?.name}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                      b.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      b.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                      b.status === 'paid' ? 'bg-purple-100 text-purple-700' :
                      b.status === 'active' ? 'bg-indigo-100 text-indigo-700' :
                      b.status === 'completed' ? 'bg-green-100 text-green-700' :
                      b.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>{b.status}</span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {b.renter?.name}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {b.pickupLocation}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(b.pickupDate).toLocaleDateString()} → {new Date(b.returnDate).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> ${b.totalAmount}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {b.status === 'pending' && (
                    <>
                      <button onClick={() => handleApprove(b._id)} className="px-3 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition flex items-center gap-1">
                        <Check className="w-4 h-4" /> Approve
                      </button>
                      <button onClick={() => handleReject(b._id)} className="px-3 py-2 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition flex items-center gap-1">
                        <X className="w-4 h-4" /> Reject
                      </button>
                    </>
                  )}
                  <Link to={`/bookings/${b._id}`} className="px-3 py-2 rounded-lg border text-sm font-medium hover:bg-gray-50 transition">View</Link>
                </div>
              </motion.div>
              {/* Risk Panel for Pending Bookings */}
              {b.status === 'pending' && (
                <div className="ml-0 md:ml-28">
                  {!riskData[b._id] ? (
                    <button
                      onClick={() => fetchRisk(b._id)}
                      className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition"
                    >
                      <Shield className="w-3.5 h-3.5" /> Check Trust Score
                    </button>
                  ) : (
                    <div className="max-w-md">
                      <RiskScoreCard
                        risk={{
                          score: riskData[b._id].risk.score,
                          level: riskData[b._id].risk.level,
                          recommendation: riskData[b._id].risk.recommendation,
                          factors: riskData[b._id].factors,
                          alerts: riskData[b._id].alerts
                        }}
                        loading={false}
                      />
                    </div>
                  )}
                </div>
              )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
