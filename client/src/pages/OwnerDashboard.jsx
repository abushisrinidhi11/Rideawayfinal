import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Car, PlusCircle, ClipboardList, User, DollarSign, TrendingUp,
  ShieldCheck, MessageSquare, Bell, BarChart3, MapPin, Clock, LifeBuoy
} from 'lucide-react';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import EmptyState from '../components/EmptyState';
import Container from '../components/Container';

const sidebarItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/owner' },
  { icon: Car, label: 'My Vehicles', href: '/owner/vehicles' },
  { icon: PlusCircle, label: 'Add Vehicle', href: '/owner/add-vehicle' },
  { icon: ClipboardList, label: 'Bookings', href: '/owner/bookings' },
  { icon: BarChart3, label: 'Analytics', href: '/owner/analytics' },
  { icon: DollarSign, label: 'Earnings', href: '/dashboard/owner/analytics' },
  { icon: MapPin, label: 'Opportunities', href: '/owner/location-opportunities' },
  { icon: ShieldCheck, label: 'Verification', href: '/owner/verification' },
  { icon: MessageSquare, label: 'Messages', href: '/messages' },
  { icon: Bell, label: 'Notifications', href: '/notifications' },
  { icon: LifeBuoy, label: 'Support', href: '/dashboard/owner/support' },
  { icon: User, label: 'Profile', href: '/profile' },
];

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [cars, setCars] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({ vehicles: 0, earnings: 0, pending: 0, active: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/cars/my').catch(() => ({ data: [] })),
      api.get('/bookings/owner').catch(() => ({ data: [] })),
      api.get('/notifications').catch(() => ({ data: [] })),
    ]).then(([carsRes, bookingsRes, notifRes]) => {
      setCars(carsRes.data);
      setBookings(bookingsRes.data);
      setNotifications(notifRes.data);
      setStats({
        vehicles: carsRes.data.length,
        earnings: bookingsRes.data.filter(b => b.paymentStatus === 'paid').reduce((s, b) => s + (b.totalAmount || 0), 0),
        pending: bookingsRes.data.filter(b => b.status === 'pending').length,
        active: bookingsRes.data.filter(b => ['approved','paid','active'].includes(b.status)).length,
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-white border-r hidden md:flex flex-col">
        <div className="p-6">
          <h2 className="text-xl font-bold text-[#0F172A]">RideAway</h2>
          <p className="text-xs text-gray-400 mt-1">Owner Portal</p>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {sidebarItems.map((item) => (
            <Link key={item.label} to={item.href} className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-blue-50 hover:text-[#2563EB] transition">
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

      <main className="flex-1 bg-gray-50 dark:bg-gray-900 p-6 md:p-10">
        <Container>
          <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Owner Dashboard</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your vehicles and bookings</p>
            </div>
            <Link to="/owner/dashboard-analytics" className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition w-fit">
              <BarChart3 className="w-4 h-4" />
              Business Analytics
            </Link>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Vehicles', value: stats.vehicles, icon: Car, color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' },
              { label: 'Total Earnings', value: `₹${stats.earnings}`, icon: DollarSign, color: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' },
              { label: 'Pending Requests', value: stats.pending, icon: ClipboardList, color: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400' },
              { label: 'Active Rentals', value: stats.active, icon: TrendingUp, color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <Card variant="default" padding="p-6">
                  <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center mb-3`}>
                    <s.icon className="w-5 h-5" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Vehicles, Bookings & Notifications */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent Notifications */}
            <Card variant="default" padding="p-6">
              <SectionTitle
                title="Recent Notifications"
                action={<Link to="/notifications" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm font-medium">View All</Link>}
              />
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : notifications.length === 0 ? (
                <EmptyState
                  icon={Bell}
                  title="No Notifications"
                  description="You'll see notifications here for booking requests and updates"
                />
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 4).map((n) => {
                    const senderName = n.from?.name || 'System';
                    const formatDateShort = (dateStr) => {
                      const date = new Date(dateStr);
                      const now = new Date();
                      const diffMins = Math.floor((now - date) / 60000);
                      const diffHours = Math.floor((now - date) / 3600000);
                      if (diffMins < 1) return 'Just now';
                      if (diffMins < 60) return `${diffMins}m ago`;
                      if (diffHours < 24) return `${diffHours}h ago`;
                      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                    };
                    return (
                      <motion.div
                        key={n._id}
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className={`flex items-start gap-3 p-3 rounded-lg border transition ${
                          n.isRead ? 'border-gray-100 bg-gray-50 dark:bg-gray-800/30 opacity-75' : 'border-blue-200 bg-blue-50 dark:bg-blue-900/20'
                        }`}
                      >
                        <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${n.isRead ? 'bg-gray-300' : 'bg-blue-500'}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm text-gray-900 dark:text-white">{n.title}</p>
                            {!n.isRead && <span className="text-[9px] bg-blue-100 text-blue-700 px-1 rounded font-bold uppercase">New</span>}
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{n.message}</p>
                          <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-400">
                            <span>From: <span className="text-gray-600 font-medium">{senderName}</span></span>
                            <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" /> {formatDateShort(n.createdAt)}</span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                  {notifications.length > 4 && (
                    <Link to="/notifications" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm font-medium block text-center py-2">
                      View All Notifications →
                    </Link>
                  )}
                </div>
              )}
            </Card>

            {/* My Vehicles */}
            <Card variant="default" padding="p-6">
              <SectionTitle
                title="My Vehicles"
                action={<Link to="/owner/add-vehicle" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm font-medium">Add New</Link>}
              />
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : cars.length === 0 ? (
                <EmptyState
                  icon={Car}
                  title="No Vehicles Listed"
                  description="Start earning by listing your first vehicle"
                  actionLabel="Add Vehicle"
                />
              ) : (
                <div className="space-y-3">
                  {cars.slice(0, 4).map((car) => (
                    <motion.div
                      key={car._id}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      className="flex items-center gap-4 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
                    >
                      <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/400x250'} alt={car.name} className="w-16 h-12 object-cover rounded-lg" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-white">{car.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">₹{car.pricePerDay}/day • {car.location}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        car.available
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                      }`}>
                        {car.available ? 'Available' : 'Unavailable'}
                      </span>
                    </motion.div>
                  ))}
                  {cars.length > 4 && (
                    <Link to="/owner/vehicles" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm font-medium block text-center py-2">
                      View All Vehicles →
                    </Link>
                  )}
                </div>
              )}
            </Card>

            {/* Recent Bookings */}
            <Card variant="default" padding="p-6" className="lg:col-span-2">
              <SectionTitle
                title="Recent Booking Requests"
                action={<Link to="/owner/bookings" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm font-medium">View All</Link>}
              />
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : bookings.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No Booking Requests"
                  description="Your vehicles will appear here when someone books them"
                />
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 4).map((b) => (
                    <motion.div
                      key={b._id}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
                    >
                      <div>
                        <p className="font-medium text-sm text-gray-900 dark:text-white">{b.car?.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{b.renter?.name || b.user?.name} • {new Date(b.pickupDate).toLocaleDateString()}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full capitalize font-medium ${
                        b.status === 'pending' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                        b.status === 'approved' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                        b.status === 'paid' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' :
                        b.status === 'active' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' :
                        b.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                        b.status === 'rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                        b.status === 'cancelled' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                        'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400'
                      }`}>{b.status}</span>
                    </motion.div>
                  ))}
                  {bookings.length > 4 && (
                    <Link to="/owner/bookings" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm font-medium block text-center py-2">
                      View All Bookings →
                    </Link>
                  )}
                </div>
              )}
            </Card>
          </div>
        </Container>
      </main>
    </div>
  );
}
