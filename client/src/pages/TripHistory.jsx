import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  Car, DollarSign, Route, Award, Star, XCircle, Calendar,
  Search, ArrowUpDown, Eye, TrendingUp, BarChart3
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts';

const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function TripHistory() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortKey, setSortKey] = useState('pickupDate');
  const [sortDir, setSortDir] = useState('desc');

  // Debounced search: triggers 500ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    api.get('/bookings/trip-history')
      .then(res => { setData(res.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load trip history'); setLoading(false); });
  }, []);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filtered = (data?.trips || []).filter(t =>
    (t.car?.name || '').toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    (t.car?.brand || '').toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    (t.owner?.name || '').toLowerCase().includes(debouncedSearch.toLowerCase())
  ).sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'pickupDate') return dir * (new Date(a.pickupDate) - new Date(b.pickupDate));
    if (sortKey === 'totalAmount') return dir * ((a.totalAmount || 0) - (b.totalAmount || 0));
    if (sortKey === 'status') return dir * (a.status || '').localeCompare(b.status || '');
    return 0;
  });

  const stats = data?.stats || {};

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse mb-6" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-[#0F172A] mb-6">Trip History</h2>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {[
            { label: 'Total Trips', value: stats.totalTrips || 0, icon: Car, color: 'bg-blue-50 text-blue-600' },
            { label: 'Total Spent', value: `₹${(stats.totalSpent || 0).toLocaleString()}`, icon: DollarSign, color: 'bg-green-50 text-green-600' },
            { label: 'Est. Distance', value: `${(stats.totalDistanceKm || 0).toLocaleString()} km`, icon: Route, color: 'bg-indigo-50 text-indigo-600' },
            { label: 'Favourite Type', value: stats.favoriteVehicleType || 'N/A', icon: Award, color: 'bg-purple-50 text-purple-600' },
            { label: 'Cancelled', value: stats.cancelledTrips || 0, icon: XCircle, color: 'bg-red-50 text-red-600' },
            { label: 'Avg/Trip', value: stats.totalTrips ? `₹${Math.round((stats.totalSpent || 0) / stats.totalTrips)}` : '₹0', icon: TrendingUp, color: 'bg-amber-50 text-amber-600' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-xl border border-gray-100 p-4">
              <div className={`w-9 h-9 rounded-lg ${s.color} flex items-center justify-center mb-2`}>
                <s.icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-[#0F172A]">{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        {(data?.monthlySpending?.length > 0 || data?.vehicleTypeDistribution?.length > 0) && (
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {data?.monthlySpending?.length > 0 && (
              <div className="md:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
                <h3 className="font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" /> Monthly Spending
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data.monthlySpending}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                    <Bar dataKey="amount" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            {data?.vehicleTypeDistribution?.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <h3 className="font-semibold text-[#0F172A] mb-4">Vehicle Categories</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={data.vehicleTypeDistribution} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={70}>
                      {data.vehicleTypeDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend fontSize={11} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {data?.bookingTrend?.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-5 mb-8">
            <h3 className="font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" /> Booking Trend
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data.bookingTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="trips" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Search */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by vehicle, brand, owner..."
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
        </div>

        {/* Trip Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Vehicle</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Owner</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer" onClick={() => toggleSort('pickupDate')}>
                    <span className="flex items-center gap-1">Dates <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer" onClick={() => toggleSort('totalAmount')}>
                    <span className="flex items-center gap-1">Amount <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer" onClick={() => toggleSort('status')}>
                    <span className="flex items-center gap-1">Status <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-400">
                    <Calendar className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    No trips found.
                  </td></tr>
                ) : filtered.map(t => (
                  <tr key={t._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={t.car?.images?.[0]?.url || t.car?.images?.[0] || 'https://via.placeholder.com/60x40'} alt="" className="w-12 h-8 object-cover rounded" />
                        <div>
                          <p className="font-medium text-[#0F172A]">{t.car?.name}</p>
                          <p className="text-xs text-gray-500">{t.car?.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{t.owner?.name}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(t.pickupDate).toLocaleDateString()} → {new Date(t.returnDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#0F172A]">₹{t.totalAmount}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                        t.status === 'completed' ? 'bg-green-100 text-green-700' :
                        t.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        t.status === 'active' ? 'bg-indigo-100 text-indigo-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>{t.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/bookings/${t._id}`} className="text-blue-600 hover:underline text-xs flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
