import { useState, useEffect } from 'react';
import api from '../api/axios';
import ImageUploader from '../components/ImageUploader';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Users, Car, Calendar, DollarSign, Settings, FileText,
  TrendingUp, ShieldCheck, Menu, X, Shield, Download, BrainCircuit, Globe, MapPin,
  AlertTriangle, Trash2, Clock, Database, RefreshCw, CheckCircle, XCircle,
  RefreshCcw
} from 'lucide-react';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import EmptyState from '../components/EmptyState';
import Container from '../components/Container';

const sidebarItems = [
  { icon: LayoutDashboard, label: 'Dashboard', key: 'dashboard' },
  { icon: Users, label: 'Users', key: 'users' },
  { icon: Car, label: 'Vehicles', key: 'cars' },
  { icon: Calendar, label: 'Bookings', key: 'bookings' },
  { icon: RefreshCcw, label: 'Refunds', key: 'refunds' },
  { icon: ShieldCheck, label: 'Verification', key: 'verification' },
  { icon: FileText, label: 'Reports', key: 'reports' },
  { icon: BrainCircuit, label: 'AI Analytics', key: 'ai-analytics' },
  { icon: Globe, label: 'Platform Forecast', key: 'platform-forecast' },
  { icon: Settings, label: 'System Maintenance', key: 'maintenance' },
  { icon: Settings, label: 'Settings', key: 'settings' },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0, totalCars: 0, totalBookings: 0, pendingBookings: 0,
    confirmedBookings: 0, completedBookings: 0, cancelledBookings: 0,
    totalRevenue: 0, monthlyBookings: []
  });
  const [bookings, setBookings] = useState([]);
  const [cars, setCars] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [carForm, setCarForm] = useState({
    name: '', brand: '', model: '', year: '', pricePerDay: '', fuelType: '', seats: '', transmission: '', location: '', description: '', images: []
  });
  const [msg, setMsg] = useState('');
  const [recAnalytics, setRecAnalytics] = useState(null);
  const [platformForecast, setPlatformForecast] = useState(null);
  const [cleanupData, setCleanupData] = useState(null);
  const [cleanupLoading, setCleanupLoading] = useState(false);
  const [cleanupRunning, setCleanupRunning] = useState(false);
  const [refunds, setRefunds] = useState([]);
  const [cancellationAnalytics, setCancellationAnalytics] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then((res) => setStats(res.data));
    api.get('/bookings/all').then((res) => setBookings(res.data));
    api.get('/cars').then((res) => setCars(res.data));
    api.get('/auth/verifications/pending').then((res) => setVerifications(res.data)).catch(() => {});
    api.get('/recommendations/analytics').then((res) => setRecAnalytics(res.data)).catch(() => {});
    api.get('/owner-analytics/platform').then((res) => setPlatformForecast(res.data)).catch(() => {});
    api.get('/bookings/admin/refunds').then((res) => setRefunds(res.data.refunds || [])).catch(() => {});
    api.get('/bookings/admin/cancellation-analytics').then((res) => setCancellationAnalytics(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTab === 'maintenance') {
      fetchCleanupData();
    }
  }, [activeTab]);

  const fetchCleanupData = async () => {
    setCleanupLoading(true);
    try {
      const res = await api.get('/admin/cleanup/dashboard');
      setCleanupData(res.data);
    } catch (err) {
      console.error('Failed to fetch cleanup data:', err);
    } finally {
      setCleanupLoading(false);
    }
  };

  const runCleanup = async (service = null) => {
    setCleanupRunning(true);
    try {
      const res = await api.post('/admin/cleanup/run', service ? { service } : {});
      await fetchCleanupData();
      alert(service ? `${service} cleanup completed` : 'All cleanup services completed');
    } catch (err) {
      alert('Cleanup failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setCleanupRunning(false);
    }
  };

  const handleCarChange = (e) => setCarForm({ ...carForm, [e.target.name]: e.target.value });

  const handleAddCar = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...carForm, year: Number(carForm.year), pricePerDay: Number(carForm.pricePerDay), seats: Number(carForm.seats), images: carForm.images };
      await api.post('/cars', payload);
      setMsg('Car added successfully');
      setCarForm({ name: '', brand: '', model: '', year: '', pricePerDay: '', fuelType: '', seats: '', transmission: '', location: '', description: '', images: [] });
      const res = await api.get('/cars');
      setCars(res.data);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to add car');
    }
  };

  const handleImageUpload = (url) => {
    setCarForm({ ...carForm, images: [...carForm.images, url] });
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/bookings/${id}/status`, { status });
      const res = await api.get('/bookings/all');
      setBookings(res.data);
    } catch (err) { /* ignore */ }
  };

  const handleVerification = async (userId, status) => {
    try {
      await api.patch(`/auth/verifications/${userId}`, { status });
      setVerifications(verifications.filter((v) => v._id !== userId));
    } catch (err) { /* ignore */ }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside className={`${mobileSidebar ? 'fixed inset-0 z-50 bg-white w-64 border-r' : 'hidden'} md:flex md:static md:w-64 flex-col border-r bg-white`}>
        <div className="p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">RideAway</h2>
            <p className="text-xs text-gray-400 mt-1">Admin Portal</p>
          </div>
          <button onClick={() => setMobileSidebar(false)} className="md:hidden"><X className="w-5 h-5" /></button>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {sidebarItems.map((item) => (
            <button key={item.key} onClick={() => { setActiveTab(item.key); setMobileSidebar(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${activeTab === item.key ? 'bg-blue-50 text-[#2563EB]' : 'text-gray-600 hover:bg-gray-50 hover:text-[#2563EB]'}`}>
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t space-y-1">
          <Link to="/admin/location-analytics" className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-[#2563EB] transition">
            <MapPin className="w-5 h-5" /> Location Analytics
          </Link>
          <Link to="/admin/trust-safety" className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-[#2563EB] transition">
            <AlertTriangle className="w-5 h-5" /> Trust & Safety
          </Link>
          <Link to="/" className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-gray-500 hover:text-[#2563EB]">Back to Site</Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6 md:p-10 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-[#0F172A]">Admin Dashboard</h1>
            <button onClick={() => setMobileSidebar(true)} className="md:hidden p-2 border rounded-lg"><Menu className="w-5 h-5" /></button>
          </div>

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { label: 'Users', value: stats.totalUsers, icon: Users, color: 'text-blue-600' },
              { label: 'Cars', value: stats.totalCars, icon: Car, color: 'text-green-600' },
              { label: 'Bookings', value: stats.totalBookings, icon: Calendar, color: 'text-purple-600' },
              { label: 'Revenue', value: `$${stats.totalRevenue}`, icon: DollarSign, color: 'text-orange-600' }
            ].map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white p-6 rounded-lg shadow flex items-center gap-4">
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-gray-600 text-sm">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="font-semibold mb-4">Monthly Bookings</h3>
              <LineChart width={400} height={200} data={stats.monthlyBookings}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#2563eb" />
              </LineChart>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="font-semibold mb-4">Booking Status</h3>
              <PieChart width={400} height={200}>
                <Pie data={[
                  { name: 'Pending', value: stats.pendingBookings },
                  { name: 'Confirmed', value: stats.confirmedBookings },
                  { name: 'Completed', value: stats.completedBookings },
                  { name: 'Cancelled', value: stats.cancelledBookings }
                ]} cx={200} cy={100} outerRadius={80} fill="#8884d8" label>
                  <Cell fill="#fbbf24" />
                  <Cell fill="#10b981" />
                  <Cell fill="#6366f1" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip />
              </PieChart>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="font-semibold mb-4">Monthly Revenue</h3>
            <BarChart width={800} height={300} data={stats.monthlyBookings}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="revenue" fill="#10b981" />
            </BarChart>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-[#0F172A] mb-4">User Management</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC]">
                <tr><th className="px-4 py-3 rounded-l-lg">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3 rounded-r-lg">Status</th></tr>
              </thead>
              <tbody>
                <tr className="border-t"><td className="px-4 py-3">Admin User</td><td className="px-4 py-3 text-gray-500">admin@rideaway.com</td><td className="px-4 py-3"><span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs">Admin</span></td><td className="px-4 py-3 text-gray-500">Jun 2024</td><td className="px-4 py-3"><span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">Active</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#0F172A]">All Bookings</h3>
            <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/export/bookings`} target="_blank" rel="noreferrer"
              className="text-sm text-[#2563EB] font-medium flex items-center gap-1 hover:underline">
              <Download className="w-4 h-4" /> Export CSV
            </a>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC]">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">User</th>
                <th className="px-4 py-3">Car</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 rounded-r-lg">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id} className="border-t">
                  <td className="px-4 py-3">{b.renter?.name || b.user?.name}</td>
                  <td className="px-4 py-3">{b.car?.name}</td>
                  <td className="px-4 py-3">{b.pickupLocation}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(b.pickupDate).toLocaleDateString()} → {new Date(b.returnDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-semibold">${b.totalAmount || b.totalPrice}</td>
                  <td className="px-4 py-3 capitalize"><span className={`text-xs px-2 py-0.5 rounded-full ${
                    b.status === 'paid' ? 'bg-purple-100 text-purple-700' :
                    b.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                    b.status === 'active' ? 'bg-indigo-100 text-indigo-700' :
                    b.status === 'completed' ? 'bg-green-100 text-green-700' :
                    b.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    b.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    b.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>{b.status}</span></td>
                  <td className="px-4 py-3">
                    <select value={b.status} onChange={(e) => handleUpdateStatus(b._id, e.target.value)} className="border rounded px-2 py-1 text-xs">
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="paid">Paid</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'cars' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#0F172A]">All Vehicles</h3>
            <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/export/vehicles`} target="_blank" rel="noreferrer"
              className="text-sm text-[#2563EB] font-medium flex items-center gap-1 hover:underline">
              <Download className="w-4 h-4" /> Export CSV
            </a>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {cars.map((car) => (
              <div key={car._id} className="bg-white p-4 rounded-lg shadow">
                <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/300x180'} alt="" className="w-full h-40 object-cover rounded mb-3" />
                <h3 className="font-bold">{car.name}</h3>
                <p className="text-sm text-gray-600">{car.brand} {car.model}</p>
                <p className="text-blue-600 font-semibold mt-1">${car.pricePerDay}/day</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'add-car' && (
        <div className="bg-white p-6 rounded-lg shadow max-w-2xl">
          {msg && <p className="mb-4 text-sm text-green-600">{msg}</p>}
          <form onSubmit={handleAddCar} className="grid md:grid-cols-2 gap-4">
            <input name="name" placeholder="Car Name" value={carForm.name} onChange={handleCarChange} required className="border px-3 py-2 rounded" />
            <input name="brand" placeholder="Brand" value={carForm.brand} onChange={handleCarChange} required className="border px-3 py-2 rounded" />
            <input name="model" placeholder="Model" value={carForm.model} onChange={handleCarChange} required className="border px-3 py-2 rounded" />
            <input name="year" placeholder="Year" type="number" value={carForm.year} onChange={handleCarChange} required className="border px-3 py-2 rounded" />
            <input name="pricePerDay" placeholder="Price Per Day" type="number" value={carForm.pricePerDay} onChange={handleCarChange} required className="border px-3 py-2 rounded" />
            <input name="fuelType" placeholder="Fuel Type" value={carForm.fuelType} onChange={handleCarChange} required className="border px-3 py-2 rounded" />
            <input name="seats" placeholder="Seats" type="number" value={carForm.seats} onChange={handleCarChange} required className="border px-3 py-2 rounded" />
            <input name="transmission" placeholder="Transmission" value={carForm.transmission} onChange={handleCarChange} required className="border px-3 py-2 rounded" />
            <input name="location" placeholder="Location" value={carForm.location} onChange={handleCarChange} required className="border px-3 py-2 rounded md:col-span-2" />
            <textarea name="description" placeholder="Description" value={carForm.description} onChange={handleCarChange} className="border px-3 py-2 rounded md:col-span-2" rows="3"></textarea>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Car Images</label>
              <ImageUploader 
                folder="/car-rental/cars" 
                onUpload={handleImageUpload}
              />
              {carForm.images.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {carForm.images.map((img, idx) => (
                    <div key={idx} className="relative">
                      <img src={img} alt={`Car ${idx + 1}`} className="w-20 h-20 object-cover rounded" />
                      <button
                        type="button"
                        onClick={() => setCarForm({ ...carForm, images: carForm.images.filter((_, i) => i !== idx) })}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 md:col-span-2">Add Car</button>
          </form>
        </div>
      )}

      {activeTab === 'verification' && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-[#0F172A] mb-4">Owner Verification Requests</h3>
          {verifications.length === 0 ? (
            <p className="text-gray-500">No pending verification requests.</p>
          ) : (
            <div className="space-y-3">
              {verifications.map((v) => (
                <div key={v._id} className="border rounded-xl p-4 flex flex-col md:flex-row gap-4 items-start md:items-center">
                  <div className="flex-1">
                    <p className="font-bold text-[#0F172A]">{v.name}</p>
                    <p className="text-sm text-gray-500">{v.email}</p>
                    <p className="text-xs text-gray-400 mt-1">Submitted {new Date(v.updatedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleVerification(v._id, 'approved')} className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition">Approve</button>
                    <button onClick={() => handleVerification(v._id, 'rejected')} className="px-3 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'refunds' && (
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-[#0F172A] mb-4">Refund Management</h3>
          {cancellationAnalytics && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Cancellations', value: cancellationAnalytics.totalCancellations || 0 },
                { label: 'Recent (30d)', value: cancellationAnalytics.recentCancellations || 0 },
                { label: 'Total Refund Amount', value: `₹${(cancellationAnalytics.totalRefundAmount || 0).toLocaleString()}` },
                { label: 'Avg/Refund', value: cancellationAnalytics.totalCancellations ? `₹${Math.round((cancellationAnalytics.totalRefundAmount || 0) / cancellationAnalytics.totalCancellations)}` : '₹0' },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="bg-white rounded-xl border border-gray-100 p-4">
                  <p className="text-xl font-bold text-[#0F172A]">{s.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                </motion.div>
              ))}
            </div>
          )}
          <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC]">
                <tr>
                  <th className="px-4 py-3 rounded-l-lg">Booking ID</th>
                  <th className="px-4 py-3">Renter</th>
                  <th className="px-4 py-3">Car</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Refund</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 rounded-r-lg">Date</th>
                </tr>
              </thead>
              <tbody>
                {refunds.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-8 text-gray-400">No refunds found.</td></tr>
                ) : refunds.map(r => (
                  <tr key={r._id} className="border-t">
                    <td className="px-4 py-3 font-mono text-xs">#{r._id?.slice(-6)}</td>
                    <td className="px-4 py-3">{r.renter?.name}</td>
                    <td className="px-4 py-3">{r.car?.name}</td>
                    <td className="px-4 py-3">₹{r.totalAmount}</td>
                    <td className="px-4 py-3 font-semibold text-green-600">₹{r.refundAmount}</td>
                    <td className="px-4 py-3 capitalize text-xs">{r.cancellationReason?.replace(/_/g, ' ') || '-'}</td>
                    <td className="px-4 py-3 capitalize">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        r.refundStatus === 'processed' ? 'bg-green-100 text-green-700' :
                        r.refundStatus === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        r.refundStatus === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>{r.refundStatus}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{r.cancelledAt ? new Date(r.cancelledAt).toLocaleDateString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-[#0F172A] mb-4">Reports</h3>
          <p className="text-gray-500">Downloadable reports and analytics export will be available here.</p>
        </div>
      )}

      {activeTab === 'ai-analytics' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <BrainCircuit className="w-6 h-6 text-violet-600" />
            <h2 className="text-xl font-bold text-[#0F172A]">AI Recommendation Analytics</h2>
          </div>

          {recAnalytics ? (
            <>
              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Views', value: recAnalytics.totalViews, color: 'bg-blue-50 text-blue-600' },
                  { label: 'Total Bookings', value: recAnalytics.totalBookings, color: 'bg-emerald-50 text-emerald-600' },
                  { label: 'Total Wishlist', value: recAnalytics.totalWishlist, color: 'bg-rose-50 text-rose-600' },
                  { label: 'Wishlist Conversion', value: `${recAnalytics.wishlistConversionRate}%`, color: 'bg-amber-50 text-amber-600' },
                ].map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className="bg-white rounded-xl p-5 shadow-sm border">
                    <p className="text-sm text-gray-500 mb-1">{s.label}</p>
                    <p className={`text-2xl font-bold ${s.color.split(' ')[1]}`}>{s.value}</p>
                  </motion.div>
                ))}
              </div>

              {/* Top Viewed Chart */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Most Viewed Vehicles</h3>
                <div className="h-64">
                  <BarChart width={700} height={250} data={recAnalytics.topViewed} className="mx-auto">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </div>
              </div>

              {/* Top Booked Chart */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Most Booked Vehicles</h3>
                <div className="h-64">
                  <BarChart width={700} height={250} data={recAnalytics.topBooked} className="mx-auto">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl border p-8 text-center">
              <BrainCircuit className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p className="text-gray-500">No recommendation data available yet.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'platform-forecast' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <Globe className="w-6 h-6 text-emerald-600" />
            <h2 className="text-xl font-bold text-[#0F172A]">Platform Revenue Forecast</h2>
          </div>

          {platformForecast ? (
            <>
              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', value: `$${platformForecast.totalRevenue?.toLocaleString()}`, color: 'bg-emerald-50 text-emerald-600' },
                  { label: 'Total Bookings', value: platformForecast.totalBookings, color: 'bg-blue-50 text-blue-600' },
                  { label: 'Next Week', value: `$${platformForecast.nextWeekRevenue?.toLocaleString()}`, color: 'bg-violet-50 text-violet-600' },
                  { label: 'Growth Rate', value: `${platformForecast.growthRate}%`, color: platformForecast.growthRate >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600' },
                ].map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className="bg-white rounded-xl p-5 shadow-sm border">
                    <p className="text-sm text-gray-500 mb-1">{s.label}</p>
                    <p className={`text-2xl font-bold ${s.color.split(' ')[1]}`}>{s.value}</p>
                  </motion.div>
                ))}
              </div>

              {/* Weekly Trend Chart */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">12-Week Revenue Trend</h3>
                <div className="h-64">
                  <LineChart width={750} height={250} data={platformForecast.weeklyTrend} className="mx-auto">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </div>
              </div>

              {/* Top Owners */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="text-lg font-bold text-[#0F172A] mb-4">Top Revenue Owners</h3>
                  <div className="space-y-3">
                    {platformForecast.topOwners?.map((o, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">{i + 1}</span>
                          <span className="text-sm font-medium text-[#0F172A]">Owner {o.ownerId?.slice(-6)}</span>
                        </div>
                        <span className="text-sm font-bold text-[#0F172A]">${o.revenue?.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="text-lg font-bold text-[#0F172A] mb-4">Top Revenue Vehicles</h3>
                  <div className="space-y-3">
                    {platformForecast.topVehicles?.map((v, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">{i + 1}</span>
                          <span className="text-sm font-medium text-[#0F172A]">Vehicle {v.carId?.slice(-6)}</span>
                        </div>
                        <span className="text-sm font-bold text-[#0F172A]">${v.revenue?.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl border p-8 text-center">
              <Globe className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p className="text-gray-500">No platform forecast data available yet.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-white rounded-xl shadow-sm border p-6 max-w-2xl">
          <h3 className="text-lg font-bold text-[#0F172A] mb-4">Settings</h3>
          <p className="text-gray-500">Platform settings will be available here.</p>
        </div>
      )}

      {activeTab === 'maintenance' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <Trash2 className="w-6 h-6 text-red-600" />
            <h2 className="text-xl font-bold text-[#0F172A]">System Maintenance</h2>
          </div>

          {cleanupLoading ? (
            <div className="bg-white rounded-xl border p-8 text-center">
              <RefreshCw className="w-10 h-10 mx-auto mb-2 text-gray-300 animate-spin" />
              <p className="text-gray-500">Loading cleanup data...</p>
            </div>
          ) : cleanupData ? (
            <>
              {/* Scheduler Status */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Scheduler Status</h3>
                <div className="flex items-center gap-2 mb-4">
                  {cleanupData.schedulerStatus.isRunning ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                  <span className={`font-medium ${cleanupData.schedulerStatus.isRunning ? 'text-green-600' : 'text-red-600'}`}>
                    {cleanupData.schedulerStatus.isRunning ? 'Running' : 'Stopped'}
                  </span>
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  {cleanupData.schedulerStatus.tasks.map((task, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                      <span className="text-sm font-medium text-[#0F172A]">{task.name}</span>
                      <span className="text-xs text-gray-500">{task.schedule}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aggregate Statistics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Runs', value: cleanupData.aggregateStats.totalRuns, icon: Clock, color: 'bg-blue-50 text-blue-600' },
                  { label: 'Records Deleted', value: cleanupData.aggregateStats.totalRecordsDeleted, icon: Trash2, color: 'bg-red-50 text-red-600' },
                  { label: 'Records Archived', value: cleanupData.aggregateStats.totalRecordsArchived, icon: Database, color: 'bg-purple-50 text-purple-600' },
                  { label: 'Cache Removed', value: cleanupData.aggregateStats.totalCacheRemoved, icon: RefreshCw, color: 'bg-green-50 text-green-600' },
                ].map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className="bg-white rounded-xl p-5 shadow-sm border">
                    <s.icon className={`w-6 h-6 ${s.color.split(' ')[1]} mb-2`} />
                    <p className="text-sm text-gray-500 mb-1">{s.label}</p>
                    <p className={`text-2xl font-bold ${s.color.split(' ')[1]}`}>{s.value.toLocaleString()}</p>
                  </motion.div>
                ))}
              </div>

              {/* Last Cleanup Info */}
              {cleanupData.lastCleanupLog && (
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="text-lg font-bold text-[#0F172A] mb-4">Last Cleanup</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Service</p>
                      <p className="font-medium text-[#0F172A]">{cleanupData.lastCleanupLog.serviceName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        cleanupData.lastCleanupLog.status === 'completed' ? 'bg-green-100 text-green-700' :
                        cleanupData.lastCleanupLog.status === 'failed' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {cleanupData.lastCleanupLog.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                        {cleanupData.lastCleanupLog.status === 'failed' && <XCircle className="w-3 h-3" />}
                        {cleanupData.lastCleanupLog.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Records Processed</p>
                      <p className="font-medium text-[#0F172A]">{cleanupData.lastCleanupLog.recordsProcessed}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Records Deleted</p>
                      <p className="font-medium text-[#0F172A]">{cleanupData.lastCleanupLog.recordsDeleted}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Service Statistics */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Service Statistics</h3>
                <div className="space-y-3">
                  {cleanupData.serviceStats.map((stat, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${stat.lastStatus === 'completed' ? 'bg-green-500' : stat.lastStatus === 'failed' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                        <span className="font-medium text-[#0F172A]">{stat._id}</span>
                      </div>
                      <div className="flex items-center gap-6 text-sm">
                        <span className="text-gray-500">Runs: {stat.totalRuns}</span>
                        <span className="text-gray-500">Deleted: {stat.totalDeleted}</span>
                        <span className="text-gray-500">Last: {stat.lastRun ? new Date(stat.lastRun).toLocaleString() : 'Never'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Manual Cleanup Controls */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Manual Cleanup</h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => runCleanup()}
                    disabled={cleanupRunning}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <RefreshCw className={`w-4 h-4 ${cleanupRunning ? 'animate-spin' : ''}`} />
                    Run All Cleanup
                  </button>
                  <button
                    onClick={() => runCleanup('booking')}
                    disabled={cleanupRunning}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <Calendar className="w-4 h-4" />
                    Booking Cleanup
                  </button>
                  <button
                    onClick={() => runCleanup('notification')}
                    disabled={cleanupRunning}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <FileText className="w-4 h-4" />
                    Notification Cleanup
                  </button>
                  <button
                    onClick={() => runCleanup('vehicle')}
                    disabled={cleanupRunning}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <Car className="w-4 h-4" />
                    Vehicle Cleanup
                  </button>
                  <button
                    onClick={() => runCleanup('otp')}
                    disabled={cleanupRunning}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <Shield className="w-4 h-4" />
                    OTP Cleanup
                  </button>
                  <button
                    onClick={() => runCleanup('session')}
                    disabled={cleanupRunning}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <Users className="w-4 h-4" />
                    Session Cleanup
                  </button>
                </div>
              </div>

              {/* Recent Logs */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-[#0F172A]">Recent Cleanup Logs</h3>
                  <button
                    onClick={fetchCleanupData}
                    className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                  </button>
                </div>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {cleanupData.recentLogs.map((log, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${log.status === 'completed' ? 'bg-green-500' : log.status === 'failed' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                        <span className="font-medium text-[#0F172A] text-sm">{log.serviceName}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-500">Deleted: {log.recordsDeleted}</span>
                        <span className="text-gray-500">{new Date(log.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl border p-8 text-center">
              <Trash2 className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p className="text-gray-500">No cleanup data available.</p>
            </div>
          )}
        </div>
      )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
