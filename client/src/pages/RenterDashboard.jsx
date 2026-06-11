import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion, useInView } from 'framer-motion';
import {
  Car, CalendarDays, Heart, ShieldCheck, Bell, Sparkles, Flame, TrendingUp,
  Clock, Wallet, MapPin, Star, Zap, Award, Crown, ArrowRight, CheckCircle2,
  BadgeCheck, Trophy, Target, Navigation, Sun, BarChart3, Activity, Compass,
  Lightbulb, Send, ChevronRight, LineChart, MessageSquare
} from 'lucide-react';
import RecommendationCard from '../components/RecommendationCard';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import EmptyState from '../components/EmptyState';
import Container from '../components/Container';

function useCountUp(target, duration = 1500) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView || typeof target !== 'number') return;
    let s = 0;
    const step = (ts) => {
      if (!s) s = ts;
      const p = Math.min((ts - s) / duration, 1);
      setVal(Math.floor(p * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target, duration]);
  return [val, ref];
}

function useGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
}

function CircularScore({ score = 94, size = 80, stroke = 6, label = 'Trust' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444';
  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size/2} cy={size/2} r={r} stroke="#E5E7EB" strokeWidth={stroke} fill="none" className="dark:stroke-gray-700" />
        <motion.circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: offset }} transition={{ duration: 1.5, ease: 'easeOut' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-base font-bold text-white">{score}</span>
        <span className="text-[9px] text-gray-300">{label}</span>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, color, delay = 0 }) {
  const numVal = typeof value === 'number' ? value : 0;
  const [count, ref] = useCountUp(numVal);
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }} whileHover={{ y: -4, boxShadow: '0 20px 40px -12px rgba(0,0,0,0.1)' }}
      className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 p-5 backdrop-blur-sm">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{typeof value === 'number' ? count : value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{sub}</p>}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/40 to-transparent dark:from-white/5 rounded-bl-full pointer-events-none" />
    </motion.div>
  );
}

function TrendingCard({ rank, car, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
      transition={{ delay, duration: 0.4 }} whileHover={{ scale: 1.02 }}
      className="flex items-center gap-4 p-3 rounded-xl bg-white dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/40 hover:shadow-md transition">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
        rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white' :
        rank === 2 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white' :
        rank === 3 ? 'bg-gradient-to-br from-orange-300 to-orange-400 text-white' :
        'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
      }`}>#{rank}</div>
      <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/400x250'} alt="" className="w-14 h-10 object-cover rounded-lg shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[#0F172A] dark:text-white truncate">{car.name}</p>
        <p className="text-[11px] text-gray-500 dark:text-gray-400">{car.brand} {car.model}</p>
      </div>
      <div className="text-right shrink-0">
        <div className="flex items-center gap-1 text-xs text-yellow-600 dark:text-yellow-400">
          {car.averageRating > 0 && <><Star className="w-3 h-3 fill-yellow-500" /> {car.averageRating}</>}
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{car.bookingCount || 0} bookings</p>
      </div>
    </motion.div>
  );
}

function TripCard({ booking, index }) {
  const b = booking;
  const statusColor = { active: 'bg-green-500', paid: 'bg-purple-500', approved: 'bg-blue-500', pending: 'bg-yellow-500', completed: 'bg-emerald-500', cancelled: 'bg-red-500' }[b.status] || 'bg-gray-400';
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5 }} className="relative pl-6 pb-6 last:pb-0">
      <div className={`absolute left-0 top-1 w-3 h-3 rounded-full ${statusColor} ring-4 ring-white dark:ring-gray-800`} />
      {index !== 0 && <div className="absolute left-[5px] -top-4 bottom-full w-0.5 bg-gray-200 dark:bg-gray-700" />}
      <div className="bg-white dark:bg-gray-800/40 rounded-xl border border-gray-100 dark:border-gray-700/40 p-4 hover:shadow-md transition">
        <div className="flex items-start gap-3">
          <img src={b.car?.images?.[0]?.url || b.car?.images?.[0] || 'https://via.placeholder.com/400x250'} alt="" className="w-16 h-12 object-cover rounded-lg shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="font-bold text-[#0F172A] dark:text-white text-sm">{b.car?.name}</p>
              <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize font-medium ${
                b.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                b.status === 'active' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' :
                b.status === 'approved' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                b.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
              }`}>{b.status}</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
              <CalendarDays className="w-3 h-3" /> {new Date(b.pickupDate).toLocaleDateString()} → {new Date(b.returnDate).toLocaleDateString()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" /> {b.pickupLocation || b.car?.location}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-sm font-bold text-[#2563EB]">₹{b.totalAmount || b.totalPrice}</span>
              <Link to={`/bookings/${b._id}`} className="text-xs text-[#2563EB] hover:underline font-medium">View Details</Link>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AchievementBadge({ icon: Icon, title, unlocked, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
      transition={{ delay, duration: 0.4 }}
      className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition ${
        unlocked ? 'bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800/40'
          : 'bg-gray-50 dark:bg-gray-800/30 border-gray-200 dark:border-gray-700/40 opacity-60'
      }`}>
      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
        unlocked ? 'bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] text-white shadow-lg shadow-blue-500/25' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
      }`}><Icon className="w-5 h-5" /></div>
      <p className={`text-xs font-bold text-center ${unlocked ? 'text-[#0F172A] dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>{title}</p>
      {unlocked && <div className="w-2 h-2 rounded-full bg-green-500" />}
    </motion.div>
  );
}

function ActivityItem({ icon: Icon, text, time, color, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
      transition={{ delay, duration: 0.3 }} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/30 transition">
      <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center shrink-0`}><Icon className="w-4 h-4 text-white" /></div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-[#0F172A] dark:text-gray-200 truncate">{text}</p>
        <p className="text-[11px] text-gray-400 dark:text-gray-500">{time}</p>
      </div>
    </motion.div>
  );
}

function NotificationCard({ n, index }) {
  const colors = { booking: 'bg-blue-500', payment: 'bg-green-500', message: 'bg-purple-500', system: 'bg-gray-500' };
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/40 hover:shadow-sm transition">
      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${colors[n.type] || 'bg-gray-400'}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-[#0F172A] dark:text-gray-200 truncate">{n.message || n.title}</p>
        <p className="text-[11px] text-gray-400 dark:text-gray-500">{new Date(n.createdAt).toLocaleDateString()}</p>
      </div>
    </motion.div>
  );
}

function WishlistPreviewCard({ car, index }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.4 }} whileHover={{ scale: 1.03 }}
      className="group relative rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700/40 bg-white dark:bg-gray-800/40 hover:shadow-xl transition">
      <div className="relative h-32 overflow-hidden">
        <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/400x250'} alt={car.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-2 left-2 right-2">
          <p className="text-white font-bold text-sm truncate">{car.name}</p>
          <p className="text-white/80 text-xs">₹{car.pricePerDay}<span className="text-white/60">/day</span></p>
        </div>
      </div>
    </motion.div>
  );
}

export default function RenterDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ active: 0, completed: 0, totalSpent: 0, wishlist: 0 });
  const [recommendations, setRecommendations] = useState([]);
  const [trending, setTrending] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const greeting = useGreeting();

  useEffect(() => {
    Promise.allSettled([
      api.get('/bookings/my'),
      api.get('/recommendations?limit=6'),
      api.get('/cars?limit=5&sort=popular'),
      api.get('/wishlist'),
      api.get('/notifications?limit=5'),
    ]).then(([bRes, rRes, tRes, wRes, nRes]) => {
      const bookingsData = bRes.status === 'fulfilled' ? bRes.value.data : [];
      setBookings(bookingsData);
      setStats({
        active: bookingsData.filter(x => ['pending','approved','paid','active'].includes(x.status)).length,
        completed: bookingsData.filter(x => x.status === 'completed').length,
        totalSpent: bookingsData.filter(x => x.paymentStatus === 'paid').reduce((s, x) => s + (x.totalAmount || x.totalPrice || 0), 0),
        wishlist: wRes.status === 'fulfilled' ? wRes.value.data.length : 0,
      });
      setRecommendations(rRes.status === 'fulfilled' ? rRes.value.data : []);
      setTrending(tRes.status === 'fulfilled' ? tRes.value.data : []);
      setWishlist(wRes.status === 'fulfilled' ? wRes.value.data.slice(0, 3) : []);
      setNotifications(nRes.status === 'fulfilled' ? nRes.value.data : []);

      const completed = bookingsData.filter(x => x.status === 'completed');
      const allCars = [...bookingsData.map(b => b.car), ...(rRes.status === 'fulfilled' ? rRes.value.data : [])];
      const vehicleTypes = {}; const brands = {};
      allCars.forEach(c => {
        if (c?.vehicleType) vehicleTypes[c.vehicleType] = (vehicleTypes[c.vehicleType] || 0) + 1;
        if (c?.brand) brands[c.brand] = (brands[c.brand] || 0) + 1;
      });
      const prefType = Object.entries(vehicleTypes).sort((a,b) => b[1] - a[1])[0]?.[0] || 'SUV';
      const prefBrand = Object.entries(brands).sort((a,b) => b[1] - a[1])[0]?.[0] || 'Toyota';
      const avgBudget = completed.length ? Math.round(completed.reduce((s, b) => s + (b.totalAmount || b.totalPrice || 0), 0) / completed.length) : 2500;
      setInsights({ preferredType: prefType, favoriteBrand: prefBrand, avgBudget, bookingCount: completed.length, travelStyle: completed.length > 5 ? 'Road Trip Master' : completed.length > 2 ? 'Weekend Explorer' : 'New Traveler' });
      setLoading(false);
    });
  }, []);

  const activeBooking = bookings.find(b => ['active','paid','approved'].includes(b.status));
  const upcomingTrips = bookings.filter(b => ['pending','approved','paid'].includes(b.status) && new Date(b.pickupDate) > new Date());
  const pastTrips = bookings.filter(b => b.status === 'completed');

  if (loading) return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-3xl animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">{[1,2,3,4,5].map(i => <div key={i} className="h-28 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />)}</div>
        <div className="grid md:grid-cols-2 gap-6"><div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" /><div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" /></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#2563EB]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-[#8B5CF6]/10 rounded-full blur-[100px]" />
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14 relative z-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center text-white text-2xl font-bold shadow-xl shadow-blue-500/30">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-[#0F172A] flex items-center justify-center">
                  <BadgeCheck className="w-3 h-3 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-white">{greeting}, {user?.name?.split(' ')[0] || 'Traveler'} 👋</h1>
                <p className="text-gray-400 mt-1">Ready for your next adventure?</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-[11px] bg-white/10 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-green-400" /> Verified Traveler
                  </span>
                  <span className="text-[11px] bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 px-2.5 py-1 rounded-full border border-yellow-500/20 flex items-center gap-1">
                    <Crown className="w-3 h-3" /> Gold Member
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <Link to="/renter/analytics" className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
                <LineChart className="w-4 h-4" />
                <span className="hidden sm:inline">Analytics</span>
              </Link>
              <Link to="/dashboard/renter/trips" className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition border border-white/10">
                <Car className="w-4 h-4" />
                <span className="hidden sm:inline">Trip History</span>
              </Link>
              <Link to="/dashboard/renter/support" className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition border border-white/10">
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Support</span>
              </Link>
              <div className="text-right hidden md:block">
                <div className="flex items-center justify-end gap-1 text-gray-400 text-sm"><MapPin className="w-4 h-4" /> Hyderabad</div>
                <div className="flex items-center justify-end gap-1 text-gray-500 text-xs mt-1"><Sun className="w-3 h-3" /> 32°C Sunny</div>
              </div>
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-3">
                <CircularScore score={94} size={80} stroke={6} label="Trust" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-6 relative z-20 space-y-10">
        {/* QUICK STATS */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <KpiCard icon={Car} label="Active Rentals" value={stats.active} sub="Current trips" color="bg-gradient-to-br from-blue-500 to-blue-600" delay={0} />
          <KpiCard icon={CalendarDays} label="Upcoming Trips" value={upcomingTrips.length} sub="Scheduled" color="bg-gradient-to-br from-emerald-500 to-emerald-600" delay={0.1} />
          <KpiCard icon={Heart} label="Wishlist" value={stats.wishlist} sub="Saved" color="bg-gradient-to-br from-rose-500 to-rose-600" delay={0.2} />
          <KpiCard icon={Wallet} label="Total Spent" value={`₹${stats.totalSpent}`} sub="Lifetime" color="bg-gradient-to-br from-violet-500 to-violet-600" delay={0.3} />
          <KpiCard icon={ShieldCheck} label="Trust Score" value={94} sub="94/100" color="bg-gradient-to-br from-amber-500 to-orange-500" delay={0.4} />
        </div>

        {/* AI INSIGHTS + TRUST */}
        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="lg:col-span-2 rounded-3xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] border border-gray-700/50 p-6 md:p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#2563EB]/5 rounded-full blur-[80px]" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center"><Zap className="w-4 h-4 text-white" /></div>
                <h2 className="text-xl font-bold text-white">RideAway AI Insights</h2>
              </div>
              {insights ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Preferred Type', value: insights.preferredType, icon: Car, color: 'from-blue-500/20 to-blue-600/20' },
                    { label: 'Favorite Brand', value: insights.favoriteBrand, icon: Award, color: 'from-purple-500/20 to-purple-600/20' },
                    { label: 'Avg Budget', value: `₹${insights.avgBudget}/day`, icon: Wallet, color: 'from-emerald-500/20 to-emerald-600/20' },
                    { label: 'Bookings', value: insights.bookingCount, icon: Target, color: 'from-amber-500/20 to-orange-500/20' },
                    { label: 'Travel Style', value: insights.travelStyle, icon: Navigation, color: 'from-rose-500/20 to-rose-600/20' },
                    { label: 'Savings', value: '₹420', icon: TrendingUp, color: 'from-cyan-500/20 to-cyan-600/20' },
                  ].map((item, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.4 }}
                      className={`p-4 rounded-xl bg-gradient-to-br ${item.color} border border-white/5`}>
                      <item.icon className="w-4 h-4 text-gray-400 mb-2" />
                      <p className="text-lg font-bold text-white">{item.value}</p>
                      <p className="text-[11px] text-gray-400">{item.label}</p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">Book vehicles to unlock personalized AI insights.</p>
              )}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
            className="rounded-3xl bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 p-6 flex flex-col items-center justify-center">
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-white mb-4">Trust & Safety</h3>
            <CircularScore score={94} size={110} stroke={8} label="Trust Score" />
            <div className="mt-4 space-y-2 w-full">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Risk Level</span>
                <span className="text-green-500 font-bold">Low Risk</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Verification</span>
                <span className="text-green-500 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Verified</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Reliability</span>
                <span className="text-[#2563EB] font-bold">98%</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* RECOMMENDED */}
        <section>
          <SectionTitle icon={Sparkles} title="Recommended For You" subtitle="Selected using RideAway AI"
            action={<Link to="/cars" className="text-sm text-[#2563EB] hover:underline font-medium flex items-center gap-1">View All <ArrowRight className="w-4 h-4" /></Link>} />
          {recommendations.length > 0 ? (
            <div className="flex gap-4 overflow-x-auto pb-4" style={{ scrollbarWidth: 'none' }}>
              {recommendations.map((car, i) => (
                <div key={car._id} className="shrink-0 w-72">
                  <RecommendationCard car={car} index={i} />
                </div>
              ))}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="bg-white dark:bg-gray-800/40 rounded-2xl border border-gray-100 dark:border-gray-700/40 p-8 text-center">
              <Sparkles className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500 dark:text-gray-400">Browse and book vehicles to get personalized recommendations.</p>
              <Link to="/cars" className="text-sm text-[#2563EB] font-medium mt-3 inline-block hover:underline">Browse Vehicles</Link>
            </motion.div>
          )}
        </section>

        {/* TRENDING */}
        {trending.length > 0 && (
          <section>
            <SectionTitle icon={Flame} title="Trending This Week" subtitle="Most booked vehicles" />
            <div className="space-y-2">
              {trending.slice(0, 5).map((car, i) => (
                <TrendingCard key={car._id} rank={i + 1} car={car} delay={i * 0.05} />
              ))}
            </div>
          </section>
        )}

        {/* UPCOMING + ACTIVE */}
        <div className="grid lg:grid-cols-2 gap-6">
          {activeBooking && (
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800/40 p-6 md:p-8">
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" /> Active Rental
              </h3>
              <div className="flex gap-4 mb-4">
                <img src={activeBooking.car?.images?.[0]?.url || activeBooking.car?.images?.[0] || 'https://via.placeholder.com/400x250'} alt="" className="w-20 h-16 object-cover rounded-lg" />
                <div className="flex-1">
                  <p className="font-bold text-[#0F172A] dark:text-white">{activeBooking.car?.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{activeBooking.pickupLocation}</p>
                  <p className="text-sm font-bold text-blue-600 dark:text-blue-400 mt-2">₹{activeBooking.totalAmount || activeBooking.totalPrice}</p>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Return Date</span>
                  <span className="font-bold text-[#0F172A] dark:text-white">{new Date(activeBooking.returnDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Days Remaining</span>
                  <span className="font-bold text-[#0F172A] dark:text-white">{Math.ceil((new Date(activeBooking.returnDate) - new Date()) / (1000 * 60 * 60 * 24))} days</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Link to={`/bookings/${activeBooking._id}`} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition text-center">
                  View Details
                </Link>
                <button className="flex-1 border border-blue-600 text-blue-600 dark:text-blue-400 py-2 rounded-lg text-sm font-medium hover:bg-blue-50 dark:hover:bg-blue-900/20 transition">
                  Contact Owner
                </button>
              </div>
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: activeBooking ? 0.1 : 0 }}
            className="rounded-3xl bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 p-6 md:p-8">
            <SectionTitle icon={CalendarDays} title="Upcoming Trips" subtitle={`${upcomingTrips.length} scheduled`} />
            {upcomingTrips.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No upcoming trips. <Link to="/cars" className="text-[#2563EB] hover:underline">Book now</Link></p>
            ) : (
              <div className="space-y-3">
                {upcomingTrips.slice(0, 3).map((trip, i) => (
                  <TripCard key={trip._id} booking={trip} index={i} />
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* SPENDING */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="rounded-3xl bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 p-6 md:p-8">
          <SectionTitle icon={BarChart3} title="Spending Insights" subtitle="Your travel budget" />
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-800/40">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Spent</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">₹{stats.totalSpent}</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Lifetime</p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-200 dark:border-blue-800/40">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Avg Booking</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">₹{stats.totalSpent > 0 ? Math.round(stats.totalSpent / (stats.completed || 1)) : 0}</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Per trip</p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800/40">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Completed Trips</p>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.completed}</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Total journeys</p>
            </div>
          </div>
        </motion.div>

        {/* ACHIEVEMENTS */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="rounded-3xl bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 p-6 md:p-8">
            <SectionTitle icon={Trophy} title="Achievements" subtitle="Unlock badges" />
            <div className="grid grid-cols-3 gap-3">
              <AchievementBadge icon={CheckCircle2} title="First Booking" unlocked delay={0} />
              <AchievementBadge icon={Car} title="SUV Lover" unlocked delay={0.1} />
              <AchievementBadge icon={TrendingUp} title="Road Trip Master" unlocked={stats.completed >= 5} delay={0.2} />
              <AchievementBadge icon={CalendarDays} title="Weekend Traveler" unlocked={stats.completed >= 3} delay={0.3} />
              <AchievementBadge icon={Star} title="5-Star Renter" unlocked={false} delay={0.4} />
              <AchievementBadge icon={Crown} title="Platinum Member" unlocked={false} delay={0.5} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            className="rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800/40 p-6 md:p-8">
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-white mb-4 flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-600" /> Gold Member
            </h3>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">1250 Points</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">250 to Platinum</p>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full" style={{ width: '83%' }} />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-gray-700 dark:text-gray-300">Free cancellation</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-gray-700 dark:text-gray-300">Priority support</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-gray-700 dark:text-gray-300">5% discount</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* WISHLIST + NOTIFICATIONS */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="rounded-3xl bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 p-6 md:p-8">
            <SectionTitle icon={Heart} title="Wishlist" subtitle={`${stats.wishlist} saved`}
              action={<Link to="/wishlist" className="text-sm text-[#2563EB] hover:underline font-medium">View All</Link>} />
            {wishlist.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No saved vehicles yet.</p>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {wishlist.map((car, i) => (
                  <WishlistPreviewCard key={car._id} car={car} index={i} />
                ))}
              </div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.05 }}
            className="rounded-3xl bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 p-6 md:p-8">
            <SectionTitle icon={MessageSquare} title="Messages" subtitle="Chat with owners"
              action={<Link to="/messages" className="text-sm text-[#2563EB] hover:underline font-medium">View All</Link>} />
            <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center text-white">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#0F172A] dark:text-white">Private Vehicle Chat</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Message vehicle owners directly</p>
              </div>
              <Link to="/messages" className="ml-auto text-xs bg-[#2563EB] text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition">Open</Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            className="rounded-3xl bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 p-6 md:p-8">
            <SectionTitle icon={Bell} title="Notifications" subtitle={`${notifications.length} recent`}
              action={<Link to="/notifications" className="text-sm text-[#2563EB] hover:underline font-medium">View All</Link>} />
            {notifications.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No notifications yet.</p>
            ) : (
              <div className="space-y-2">
                {notifications.slice(0, 4).map((n, i) => (
                  <NotificationCard key={n._id} n={n} index={i} />
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* ACTIVITY FEED */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="rounded-3xl bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 p-6 md:p-8">
          <SectionTitle icon={Activity} title="Recent Activity" subtitle="Your journey" />
          <div className="space-y-1">
            <ActivityItem icon={Heart} text="Added Mahindra XUV700 to wishlist" time="2 hours ago" color="bg-rose-500" delay={0} />
            <ActivityItem icon={CheckCircle2} text="Booking approved for Toyota Fortuner" time="5 hours ago" color="bg-green-500" delay={0.1} />
            <ActivityItem icon={Wallet} text="Payment completed - $2,500" time="1 day ago" color="bg-blue-500" delay={0.2} />
            <ActivityItem icon={Star} text="Review submitted for Tata Safari" time="2 days ago" color="bg-yellow-500" delay={0.3} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
