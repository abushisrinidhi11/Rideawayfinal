import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, TrendingUp, DollarSign, Calendar, Car, Star,
  Percent, Download, BarChart3, PieChart as PieIcon, Activity, Clock,
  ChevronRight, Loader2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts';

const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const sidebarItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/owner' },
  { icon: Car, label: 'My Vehicles', href: '/owner/vehicles' },
  { icon: TrendingUp, label: 'Analytics', href: '/owner/analytics' },
  { icon: DollarSign, label: 'Earnings', href: '/dashboard/owner/analytics' },
  { icon: Star, label: 'Bookings', href: '/owner/bookings' },
];

export default function OwnerEarnings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/bookings/owner'),
      api.get('/cars?owner=true'),
      api.get('/reviews/my')
    ]).then(([bRes, vRes, rRes]) => {
      setBookings(bRes.data || []);
      setVehicles(vRes.data || []);
      setReviews(rRes.data || []);
      setLoading(false);
    }).catch(() => {
      toast.error('Failed to load earnings data');
      setLoading(false);
    });
  }, []);

  const completed = useMemo(() => bookings.filter(b => b.status === 'completed'), [bookings]);
  const cancelled = useMemo(() => bookings.filter(b => b.status === 'cancelled'), [bookings]);
  const approved = useMemo(() => bookings.filter(b => b.status === 'approved'), [bookings]);
  const active = useMemo(() => bookings.filter(b => b.status === 'active'), [bookings]);

  const totalRevenue = useMemo(() => completed.reduce((s, b) => s + (b.rentalAmount || 0), 0), [completed]);
  const monthlyRevenue = useMemo(() => {
    const map = {};
    completed.forEach(b => {
      const m = new Date(b.pickupDate).toLocaleString('en-US', { month: 'short', year: 'numeric' });
      map[m] = (map[m] || 0) + (b.rentalAmount || 0);
    });
    return Object.entries(map).map(([month, amount]) => ({ month, amount })).sort((a, b) => new Date(a.month) - new Date(b.month));
  }, [completed]);

  const weeklyRevenue = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - now.getDay());
    return completed.filter(b => new Date(b.pickupDate) >= startOfWeek).reduce((s, b) => s + (b.rentalAmount || 0), 0);
  }, [completed]);

  const todayRevenue = useMemo(() => {
    const today = new Date().toDateString();
    return completed.filter(b => new Date(b.pickupDate).toDateString() === today).reduce((s, b) => s + (b.rentalAmount || 0), 0);
  }, [completed]);

  const dailyRevenue = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const map = {};
    completed.forEach(b => {
      const d = days[new Date(b.pickupDate).getDay()];
      map[d] = (map[d] || 0) + (b.rentalAmount || 0);
    });
    return days.map(d => ({ day: d, revenue: map[d] || 0 }));
  }, [completed]);

  const vehicleRevenue = useMemo(() => {
    const map = {};
    completed.forEach(b => {
      const name = b.car?.name || 'Unknown';
      map[name] = (map[name] || 0) + (b.rentalAmount || 0);
    });
    return Object.entries(map).map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue);
  }, [completed]);

  const bookingSuccess = useMemo(() => [
    { name: 'Completed', value: completed.length },
    { name: 'Approved', value: approved.length },
    { name: 'Cancelled', value: cancelled.length },
  ], [completed, approved, cancelled]);

  const avgRating = useMemo(() => {
    const vReviews = reviews.filter(r => r.rating);
    if (!vReviews.length) return 0;
    return (vReviews.reduce((s, r) => s + r.rating, 0) / vReviews.length).toFixed(1);
  }, [reviews]);

  const utilizationRate = useMemo(() => {
    if (!vehicles.length) return 0;
    const activeVehicles = vehicles.filter(v => v.available).length;
    return Math.round((activeVehicles / vehicles.length) * 100);
  }, [vehicles]);

  const topVehicle = vehicleRevenue[0]?.name || 'N/A';
  const mostBookedVehicle = useMemo(() => {
    const counts = {};
    completed.forEach(b => { counts[b.car?.name] = (counts[b.car?.name] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';
  }, [completed]);

  const avgBookingValue = completed.length ? Math.round(totalRevenue / completed.length) : 0;

  const exportCSV = () => {
    const rows = completed.map(b => ({
      ID: b._id,
      Vehicle: b.car?.name,
      Renter: b.renter?.name,
      Pickup: new Date(b.pickupDate).toLocaleDateString(),
      Return: new Date(b.returnDate).toLocaleDateString(),
      Amount: b.rentalAmount,
      Status: b.status
    }));
    const headers = Object.keys(rows[0] || {});
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${r[h]}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `earnings-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  const exportPDF = () => {
    toast.success('PDF report generated (simulated)');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:flex flex-col">
        <div className="p-6">
          <h2 className="text-xl font-bold text-[#0F172A]">RideAway</h2>
          <p className="text-xs text-gray-400 mt-1">Owner Portal</p>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {sidebarItems.map(item => (
            <Link key={item.label} to={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                item.href === '/dashboard/owner/analytics' ? 'bg-blue-50 text-[#2563EB]' : 'text-gray-600 hover:bg-blue-50 hover:text-[#2563EB]'
              }`}>
              <item.icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 bg-[#22C55E] rounded-full flex items-center justify-center text-white text-xs font-bold">
              {user?.name?.charAt(0) || 'O'}
            </div>
            <div>
              <p className="text-sm font-medium text-[#0F172A]">{user?.name}</p>
              <p className="text-xs text-gray-400">Vehicle Owner</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6 md:p-10 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">Earnings & Analytics</h1>
              <p className="text-sm text-gray-500 mt-1">Revenue insights for your vehicle fleet</p>
            </div>
            <div className="flex gap-2">
              <button onClick={exportCSV} className="px-4 py-2 rounded-lg border text-sm font-medium hover:bg-gray-50 transition flex items-center gap-1">
                <Download className="w-4 h-4" /> Export CSV
              </button>
              <button onClick={exportPDF} className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-blue-700 transition flex items-center gap-1">
                <Download className="w-4 h-4" /> Export PDF
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'bg-blue-50 text-blue-600' },
              { label: 'Monthly Revenue', value: `₹${(monthlyRevenue[monthlyRevenue.length - 1]?.amount || 0).toLocaleString()}`, icon: Calendar, color: 'bg-green-50 text-green-600' },
              { label: 'Weekly Revenue', value: `₹${weeklyRevenue.toLocaleString()}`, icon: TrendingUp, color: 'bg-amber-50 text-amber-600' },
              { label: "Today's Revenue", value: `₹${todayRevenue.toLocaleString()}`, icon: Activity, color: 'bg-purple-50 text-purple-600' },
              { label: 'Active Vehicles', value: vehicles.filter(v => v.available).length, icon: Car, color: 'bg-indigo-50 text-indigo-600' },
              { label: 'Completed Trips', value: completed.length, icon: BarChart3, color: 'bg-emerald-50 text-emerald-600' },
              { label: 'Avg Rating', value: avgRating, icon: Star, color: 'bg-yellow-50 text-yellow-600' },
              { label: 'Utilization', value: `${utilizationRate}%`, icon: Percent, color: 'bg-pink-50 text-pink-600' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-xl border border-gray-100 p-5">
                <div className={`w-9 h-9 rounded-lg ${s.color} flex items-center justify-center mb-2`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <p className="text-xl font-bold text-[#0F172A]">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Advanced Analytics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Top Vehicle', value: topVehicle, icon: Car },
              { label: 'Most Booked', value: mostBookedVehicle, icon: Calendar },
              { label: 'Avg Booking Value', value: `₹${avgBookingValue}`, icon: DollarSign },
              { label: 'Revenue Growth', value: `${monthlyRevenue.length > 1 ? Math.round(((monthlyRevenue[monthlyRevenue.length - 1]?.amount - monthlyRevenue[monthlyRevenue.length - 2]?.amount) / (monthlyRevenue[monthlyRevenue.length - 2]?.amount || 1)) * 100) : 0}%`, icon: TrendingUp },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-xl border border-gray-100 p-4">
                <p className="text-sm font-medium text-[#0F172A]">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" /> Daily Revenue
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={dailyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                  <Bar dataKey="revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" /> Monthly Revenue
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                  <Line type="monotone" dataKey="amount" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-blue-600" /> Vehicle Revenue Distribution
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={vehicleRevenue.slice(0, 6)} dataKey="revenue" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                    {vehicleRevenue.slice(0, 6).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                  <Legend fontSize={11} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" /> Booking Success Rate
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={bookingSuccess} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={70}>
                    {bookingSuccess.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend fontSize={11} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
