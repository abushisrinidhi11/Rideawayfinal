import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Car, PlusCircle, ClipboardList, ShieldCheck, MessageSquare, Bell,
  User, BarChart3, TrendingUp, DollarSign, Percent, Calendar, MapPin, Lightbulb,
  ChevronRight, LifeBuoy
} from 'lucide-react';
import RevenueForecastHero from '../components/RevenueForecastHero';
import RevenueInsightsPanel from '../components/RevenueInsightsPanel';
import VehiclePerformanceRanking from '../components/VehiclePerformanceRanking';
import OccupancyAnalytics from '../components/OccupancyAnalytics';
import SeasonalAnalysis from '../components/SeasonalAnalysis';
import DemandHeatmap from '../components/DemandHeatmap';
import AIRecommendations from '../components/AIRecommendations';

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

const tabs = [
  { key: 'forecast', label: 'Revenue Forecast', icon: DollarSign },
  { key: 'performance', label: 'Vehicle Performance', icon: TrendingUp },
  { key: 'occupancy', label: 'Occupancy', icon: Percent },
  { key: 'seasonal', label: 'Seasonal Analysis', icon: Calendar },
  { key: 'heatmap', label: 'Demand Heatmap', icon: MapPin },
  { key: 'recommendations', label: 'AI Insights', icon: Lightbulb },
];

export default function OwnerAnalytics() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('forecast');
  const [forecast, setForecast] = useState(null);
  const [performance, setPerformance] = useState([]);
  const [occupancy, setOccupancy] = useState(null);
  const [seasonal, setSeasonal] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState({});

  useEffect(() => {
    setLoading(l => ({ ...l, forecast: true }));
    api.get('/owner-analytics/forecast').then(r => {
      setForecast(r.data);
      setLoading(l => ({ ...l, forecast: false }));
    }).catch(() => setLoading(l => ({ ...l, forecast: false })));

    setLoading(l => ({ ...l, performance: true }));
    api.get('/owner-analytics/performance').then(r => {
      setPerformance(r.data);
      setLoading(l => ({ ...l, performance: false }));
    }).catch(() => setLoading(l => ({ ...l, performance: false })));

    setLoading(l => ({ ...l, occupancy: true }));
    api.get('/owner-analytics/occupancy').then(r => {
      setOccupancy(r.data);
      setLoading(l => ({ ...l, occupancy: false }));
    }).catch(() => setLoading(l => ({ ...l, occupancy: false })));

    setLoading(l => ({ ...l, seasonal: true }));
    api.get('/owner-analytics/seasonal').then(r => {
      setSeasonal(r.data);
      setLoading(l => ({ ...l, seasonal: false }));
    }).catch(() => setLoading(l => ({ ...l, seasonal: false })));

    setLoading(l => ({ ...l, heatmap: true }));
    api.get('/owner-analytics/heatmap').then(r => {
      setHeatmap(r.data);
      setLoading(l => ({ ...l, heatmap: false }));
    }).catch(() => setLoading(l => ({ ...l, heatmap: false })));

    setLoading(l => ({ ...l, recommendations: true }));
    api.get('/owner-analytics/recommendations').then(r => {
      setRecommendations(r.data);
      // Convert recommendations to insights format
      const insightData = r.data.slice(0, 4).map(rec => ({
        title: rec.title,
        description: rec.description,
        icon: rec.icon,
        color: rec.color
      }));
      setInsights(insightData);
      setLoading(l => ({ ...l, recommendations: false }));
    }).catch(() => setLoading(l => ({ ...l, recommendations: false })));
  }, []);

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
                item.href === '/owner/analytics' ? 'bg-blue-50 text-[#2563EB]' : 'text-gray-600 hover:bg-blue-50 hover:text-[#2563EB]'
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
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">Business Intelligence</h1>
              <p className="text-sm text-gray-500 mt-1">AI-powered insights for your vehicle fleet</p>
            </div>
            <Link to="/owner" className="text-sm text-[#2563EB] font-medium flex items-center gap-1 hover:underline">
              Back to Dashboard <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                  activeTab === tab.key
                    ? 'bg-[#2563EB] text-white shadow-md'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'forecast' && (
              <motion.div
                key="forecast"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <RevenueForecastHero forecast={forecast} loading={loading.forecast} />
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-amber-500" /> Revenue Insights
                  </h3>
                  <RevenueInsightsPanel insights={insights} loading={loading.recommendations} />
                </div>
              </motion.div>
            )}

            {activeTab === 'performance' && (
              <motion.div
                key="performance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Top Performing Vehicles</h3>
                <VehiclePerformanceRanking vehicles={performance} loading={loading.performance} />
              </motion.div>
            )}

            {activeTab === 'occupancy' && (
              <motion.div
                key="occupancy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Occupancy & Utilization</h3>
                <OccupancyAnalytics data={occupancy} loading={loading.occupancy} />
              </motion.div>
            )}

            {activeTab === 'seasonal' && (
              <motion.div
                key="seasonal"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Seasonal Analysis</h3>
                <SeasonalAnalysis data={seasonal} loading={loading.seasonal} />
              </motion.div>
            )}

            {activeTab === 'heatmap' && (
              <motion.div
                key="heatmap"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Demand Heatmap</h3>
                <DemandHeatmap data={heatmap} loading={loading.heatmap} />
              </motion.div>
            )}

            {activeTab === 'recommendations' && (
              <motion.div
                key="recommendations"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">AI Business Recommendations</h3>
                <AIRecommendations recommendations={recommendations} loading={loading.recommendations} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
