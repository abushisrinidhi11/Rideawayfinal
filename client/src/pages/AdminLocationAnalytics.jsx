import { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, TrendingUp, BarChart3, Search, DollarSign, Activity,
  Globe, Lightbulb, Calendar, Filter, Download, ChevronRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import DemandHeatmapMap from '../components/DemandHeatmapMap';
import LocationLeaderboard from '../components/LocationLeaderboard';
import SearchIntelligenceCards from '../components/SearchIntelligenceCards';

const tabs = [
  { key: 'heatmap', label: 'Demand Heatmap', icon: MapPin },
  { key: 'leaderboard', label: 'Top Locations', icon: TrendingUp },
  { key: 'trends', label: 'Demand Trends', icon: BarChart3 },
  { key: 'revenue', label: 'Revenue Map', icon: DollarSign },
  { key: 'insights', label: 'AI Insights', icon: Lightbulb },
];

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export default function AdminLocationAnalytics() {
  const [activeTab, setActiveTab] = useState('heatmap');
  const [leaderboard, setLeaderboard] = useState([]);
  const [revenueHeatmap, setRevenueHeatmap] = useState([]);
  const [trends, setTrends] = useState([]);
  const [searchIntel, setSearchIntel] = useState(null);
  const [insights, setInsights] = useState([]);
  const [categoryDemand, setCategoryDemand] = useState([]);
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState({});

  useEffect(() => {
    setLoading(l => ({ ...l, leaderboard: true }));
    api.get('/location-analytics/leaderboard').then(r => {
      setLeaderboard(r.data);
      setLoading(l => ({ ...l, leaderboard: false }));
    }).catch(() => setLoading(l => ({ ...l, leaderboard: false })));

    setLoading(l => ({ ...l, revenue: true }));
    api.get('/location-analytics/revenue-heatmap').then(r => {
      setRevenueHeatmap(r.data);
      setLoading(l => ({ ...l, revenue: false }));
    }).catch(() => setLoading(l => ({ ...l, revenue: false })));

    setLoading(l => ({ ...l, intel: true }));
    api.get('/location-analytics/search-intelligence').then(r => {
      setSearchIntel(r.data);
      setLoading(l => ({ ...l, intel: false }));
    }).catch(() => setLoading(l => ({ ...l, intel: false })));

    setLoading(l => ({ ...l, insights: true }));
    api.get('/location-analytics/insights').then(r => {
      setInsights(r.data);
      setLoading(l => ({ ...l, insights: false }));
    }).catch(() => setLoading(l => ({ ...l, insights: false })));

    setLoading(l => ({ ...l, category: true }));
    api.get('/location-analytics/category-demand').then(r => {
      setCategoryDemand(r.data);
      setLoading(l => ({ ...l, category: false }));
    }).catch(() => setLoading(l => ({ ...l, category: false })));
  }, []);

  useEffect(() => {
    setLoading(l => ({ ...l, trends: true }));
    api.get('/location-analytics/demand-trends', { params: { period } }).then(r => {
      setTrends(r.data);
      setLoading(l => ({ ...l, trends: false }));
    }).catch(() => setLoading(l => ({ ...l, trends: false })));
  }, [period]);

  const exportCSV = () => {
    const rows = leaderboard.map(l => `${l.locationName},${l.city},${l.demandScore},${l.revenue},${l.bookings}`).join('\n');
    const csv = `Location,City,Demand Score,Revenue,Bookings\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'location-demand.csv';
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#0F172A]">Location Intelligence</h1>
                <p className="text-sm text-gray-500">Demand heatmap, revenue maps, and growth analytics</p>
              </div>
            </div>
          </div>
          <button onClick={exportCSV} className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-gray-50 transition">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>

        {/* Search Intelligence Cards */}
        <div className="mb-8">
          <SearchIntelligenceCards data={searchIntel} loading={loading.intel} />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                activeTab === tab.key ? 'bg-[#2563EB] text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'heatmap' && (
            <motion.div key="heatmap" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-red-500" /> Live Demand Heatmap
                  </h3>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500" /> Low</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-500" /> Medium</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-orange-500" /> High</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500" /> Very High</span>
                  </div>
                </div>
                <DemandHeatmapMap data={leaderboard} height="500px" />
              </div>
            </motion.div>
          )}

          {activeTab === 'leaderboard' && (
            <motion.div key="leaderboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="grid lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-amber-500" /> Most Demanded Areas
                  </h3>
                  <LocationLeaderboard data={leaderboard} loading={loading.leaderboard} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-500" /> Demand by Category
                  </h3>
                  {loading.category ? (
                    <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
                  ) : categoryDemand.length > 0 ? (
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={categoryDemand} dataKey="revenue" nameKey="category" cx="50%" cy="50%" outerRadius={90} label>
                              {categoryDemand.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-3 space-y-2">
                        {categoryDemand.map((c, i) => (
                          <div key={c.category} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <span className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                              <span>{c.category}</span>
                            </div>
                            <span className="text-gray-500">{c.bookings} bookings</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border p-8 text-center text-gray-500">
                      <BarChart3 className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No category data yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'trends' && (
            <motion.div key="trends" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-500" /> Demand Trends
                  </h3>
                  <select value={period} onChange={(e) => setPeriod(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-[#2563EB]">
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                {loading.trends ? (
                  <div className="h-80 bg-gray-100 rounded-xl animate-pulse" />
                ) : trends.length > 0 ? (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trends}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                        <Bar dataKey="bookings" fill="#6366F1" radius={[4, 4, 0, 0]} name="Bookings" />
                        <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} name="Revenue" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No trend data available for this period.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'revenue' && (
            <motion.div key="revenue" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                  <h3 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-500" /> Revenue by Area
                  </h3>
                  {loading.revenue ? (
                    <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
                  ) : revenueHeatmap.length > 0 ? (
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueHeatmap} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                          <XAxis type="number" tick={{ fontSize: 11 }} />
                          <YAxis dataKey="location" type="category" width={100} tick={{ fontSize: 11 }} />
                          <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                          <Bar dataKey="revenue" fill="#10B981" radius={[0, 4, 4, 0]} name="Revenue ($)" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-8">No revenue data yet.</p>
                  )}
                </div>
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                  <h3 className="text-lg font-bold text-[#0F172A] mb-4">Revenue Intensity</h3>
                  <div className="space-y-3">
                    {revenueHeatmap.map((loc, i) => (
                      <motion.div
                        key={loc.location}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-3"
                      >
                        <span className="text-sm font-medium w-28 truncate">{loc.location}</span>
                        <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${loc.intensity}%` }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2, duration: 0.8 }}
                            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600"
                          />
                        </div>
                        <span className="text-xs font-bold w-16 text-right">${loc.revenue?.toLocaleString()}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'insights' && (
            <motion.div key="insights" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="grid md:grid-cols-2 gap-4">
                {loading.insights ? (
                  [1,2,3].map(i => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)
                ) : insights.length > 0 ? (
                  insights.map((ins, i) => {
                    const colorMap = {
                      hot: 'bg-gradient-to-br from-red-50 to-orange-50 border-red-100',
                      opportunity: 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100',
                      alert: 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-100'
                    };
                    const iconMap = {
                      hot: <MapPin className="w-5 h-5 text-red-500" />,
                      opportunity: <TrendingUp className="w-5 h-5 text-emerald-500" />,
                      alert: <Activity className="w-5 h-5 text-amber-500" />
                    };
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`p-5 rounded-xl border ${colorMap[ins.type] || colorMap.opportunity}`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                            {iconMap[ins.type] || iconMap.opportunity}
                          </div>
                          <h4 className="font-bold text-[#0F172A]">{ins.title}</h4>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">{ins.description}</p>
                      </motion.div>
                    );
                  })
                ) : (
                  <div className="col-span-2 text-center py-8 text-gray-500 bg-white rounded-xl border border-gray-100">
                    <Lightbulb className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">Not enough data for insights yet.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
