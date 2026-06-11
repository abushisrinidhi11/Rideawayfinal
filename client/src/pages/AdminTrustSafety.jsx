import { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Shield, AlertTriangle, AlertOctagon, CheckCircle, RefreshCw,
  Users, TrendingUp, BarChart3, Flag, ChevronRight, ShieldCheck, X
} from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const RISK_COLORS = { Low: '#10B981', Medium: '#F59E0B', High: '#EF4444' };
const ALERT_COLORS = { Low: '#10B981', Medium: '#F59E0B', High: '#EF4444', Critical: '#7F1D1D' };

export default function AdminTrustSafety() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    api.get('/trust-safety/admin/dashboard').then(r => {
      setData(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const resolveAlert = (alertId, status) => {
    api.patch(`/trust-safety/admin/alert/${alertId}`, { status }).then(() => fetchData());
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-10">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="h-8 bg-gray-100 rounded w-1/3 animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="h-72 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-72 bg-gray-100 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const pieData = data?.riskDistribution ? [
    { name: 'Low Risk', value: data.riskDistribution.low, color: '#10B981' },
    { name: 'Medium Risk', value: data.riskDistribution.medium, color: '#F59E0B' },
    { name: 'High Risk', value: data.riskDistribution.high, color: '#EF4444' },
  ] : [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">Trust & Safety Center</h1>
              <p className="text-sm text-gray-500">Fraud detection, risk scoring, and safety analytics</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchData} className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-50 transition">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <button onClick={() => navigate('/admin')} className="text-sm text-[#2563EB] font-medium flex items-center gap-1 hover:underline">
              Back to Admin <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: data?.stats?.totalUsers || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'High Risk Users', value: data?.stats?.totalRiskyUsers || 0, icon: AlertOctagon, color: 'text-red-600', bg: 'bg-red-50' },
            { label: 'Open Alerts', value: data?.stats?.openAlerts || 0, icon: Flag, color: 'text-orange-600', bg: 'bg-orange-50' },
            { label: 'Risk %', value: `${data?.stats?.highRiskPercentage || 0}%`, icon: TrendingUp, color: 'text-violet-600', bg: 'bg-violet-50' },
          ].map((k, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
              <div className={`w-8 h-8 rounded-lg ${k.bg} ${k.color} flex items-center justify-center mb-2`}>
                <k.icon className="w-4 h-4" />
              </div>
              <p className="text-2xl font-bold text-[#0F172A]">{k.value}</p>
              <p className="text-xs text-gray-500">{k.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Risk Distribution */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-500" /> Risk Distribution
            </h3>
            <div className="h-64">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 text-sm">No risk data yet</div>
              )}
            </div>
          </div>

          {/* Weekly Risk Trend */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" /> Weekly Risk Trend
            </h3>
            <div className="h-64">
              {data?.weeklyRisk?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.weeklyRisk}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="avgScore" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} name="Avg Risk Score" />
                    <Line type="monotone" dataKey="highRiskCount" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} name="High Risk Count" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 text-sm">No trend data yet</div>
              )}
            </div>
          </div>
        </div>

        {/* Top Risk Users */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm mb-8">
          <h3 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" /> Highest Risk Users
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-500">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Risk Score</th>
                  <th className="pb-3 font-medium">Level</th>
                  <th className="pb-3 font-medium">Bookings</th>
                  <th className="pb-3 font-medium">Cancellation</th>
                  <th className="pb-3 font-medium">Account Age</th>
                </tr>
              </thead>
              <tbody>
                {data?.topRiskUsers?.map((u, i) => (
                  <motion.tr key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    className="border-b border-gray-50 hover:bg-gray-50 transition">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${u.riskLevel === 'High' ? 'bg-red-500' : u.riskLevel === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'}`}>
                          {u.user?.name?.charAt(0) || '?'}
                        </div>
                        <span className="font-medium">{u.user?.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="py-3 font-bold">{u.riskScore}</td>
                    <td className="py-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${u.riskLevel === 'High' ? 'bg-red-100 text-red-700' : u.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {u.riskLevel}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500">{u.totalBookings}</td>
                    <td className="py-3 text-gray-500">{u.cancellationRate}%</td>
                    <td className="py-3 text-gray-500">{u.accountAge} days</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fraud Alerts */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
            <Flag className="w-5 h-5 text-orange-500" /> Fraud Alert Center
          </h3>
          {data?.recentAlerts?.length > 0 ? (
            <div className="space-y-3">
              {data.recentAlerts.map((alert, i) => (
                <motion.div key={alert._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:shadow-sm transition">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${alert.severity === 'Critical' ? 'bg-red-100' : alert.severity === 'High' ? 'bg-orange-100' : 'bg-amber-100'}`}>
                      <AlertTriangle className={`w-4 h-4 ${alert.severity === 'Critical' ? 'text-red-600' : alert.severity === 'High' ? 'text-orange-600' : 'text-amber-600'}`} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">{alert.type.replace(/_/g, ' ').toUpperCase()}</p>
                      <p className="text-xs text-gray-500">{alert.description}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">User: {alert.user?.name || 'Unknown'} • {new Date(alert.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${alert.severity === 'Critical' ? 'bg-red-100 text-red-700' : alert.severity === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'}`}>
                      {alert.severity}
                    </span>
                    <button onClick={() => resolveAlert(alert._id, 'resolved')} className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 transition" title="Resolve">
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button onClick={() => resolveAlert(alert._id, 'false_positive')} className="p-1.5 rounded-lg hover:bg-gray-50 text-gray-400 transition" title="False Positive">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <ShieldCheck className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No fraud alerts at this time. Platform looks safe.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
