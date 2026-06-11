import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Car, PlusCircle, ClipboardList, User, BarChart3,
  ShieldCheck, MessageSquare, Bell, MapPin, TrendingUp, DollarSign,
  ChevronRight, Star, Target
} from 'lucide-react';
import DemandHeatmapMap from '../components/DemandHeatmapMap';

const sidebarItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/owner' },
  { icon: Car, label: 'My Vehicles', href: '/owner/vehicles' },
  { icon: PlusCircle, label: 'Add Vehicle', href: '/owner/add-vehicle' },
  { icon: ClipboardList, label: 'Bookings', href: '/owner/bookings' },
  { icon: BarChart3, label: 'Analytics', href: '/owner/analytics' },
  { icon: MapPin, label: 'Opportunities', href: '/owner/location-opportunities' },
  { icon: ShieldCheck, label: 'Verification', href: '/owner/verification' },
  { icon: MessageSquare, label: 'Messages', href: '/messages' },
  { icon: Bell, label: 'Notifications', href: '/notifications' },
  { icon: User, label: 'Profile', href: '/profile' },
];

export default function OwnerLocationOpportunities() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/location-analytics/opportunities').then(r => {
      setOpportunities(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const getCompetitionColor = (level) => {
    if (level === 'Low') return 'bg-emerald-50 text-emerald-700';
    if (level === 'Medium') return 'bg-amber-50 text-amber-700';
    return 'bg-red-50 text-red-700';
  };

  const getRevenueColor = (level) => {
    if (level === 'High') return 'bg-emerald-50 text-emerald-700';
    if (level === 'Medium') return 'bg-amber-50 text-amber-700';
    return 'bg-gray-50 text-gray-600';
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:flex flex-col">
        <div className="p-6">
          <h2 className="text-xl font-bold text-[#0F172A]">RideAway</h2>
          <p className="text-xs text-gray-400 mt-1">Owner Portal</p>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {sidebarItems.map((item) => (
            <Link key={item.label} to={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                item.href === '/owner/location-opportunities' ? 'bg-blue-50 text-[#2563EB]' : 'text-gray-600 hover:bg-blue-50 hover:text-[#2563EB]'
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
      <main className="flex-1 p-6 md:p-10 bg-[#F8FAFC]">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-[#0F172A]">Location Opportunities</h1>
                  <p className="text-sm text-gray-500">Find the best areas to place your vehicles</p>
                </div>
              </div>
            </div>
            <Link to="/owner" className="text-sm text-[#2563EB] font-medium flex items-center gap-1 hover:underline">
              Back to Dashboard <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Map */}
          <div className="mb-8">
            <DemandHeatmapMap data={opportunities.map(o => ({
              locationName: o.location || o.city,
              city: o.city,
              latitude: o.latitude,
              longitude: o.longitude,
              demandScore: o.demandScore,
              revenue: o.expectedMonthlyRevenue,
              bookings: o.demandScore,
              occupancyRate: 0
            }))} height="350px" />
          </div>

          {/* Opportunity Cards */}
          <h3 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" /> Recommended Expansion Areas
          </h3>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => <div key={i} className="h-48 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : opportunities.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
              <MapPin className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p className="text-gray-500">No opportunities found. Your vehicles may already cover high-demand areas.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {opportunities.map((opp, i) => (
                <motion.div
                  key={`${opp.city}-${i}`}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-lg transition group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-violet-500" />
                      <h4 className="font-bold text-[#0F172A]">{opp.location || opp.city}</h4>
                    </div>
                    <span className="text-xs font-bold text-violet-700 bg-violet-50 px-2 py-1 rounded-lg">
                      {opp.demandScore} demand
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Competition</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${getCompetitionColor(opp.competition)}`}>
                        {opp.competition}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Revenue Potential</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${getRevenueColor(opp.revenuePotential)}`}>
                        {opp.revenuePotential}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Expected Monthly Revenue</span>
                      <span className="text-sm font-bold text-emerald-600 flex items-center gap-1">
                        <DollarSign className="w-3 h-3" /> {opp.expectedMonthlyRevenue?.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${Math.min(opp.demandScore, 100)}%` }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2, duration: 0.8 }}
                      className="h-full bg-gradient-to-r from-violet-400 to-purple-600 rounded-full"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2">Demand score: {opp.demandScore}/100</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
