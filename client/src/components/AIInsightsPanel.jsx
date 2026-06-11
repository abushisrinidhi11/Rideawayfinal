import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import {
  Car, Building2, MapPin, Wallet, Calendar, Heart, Eye,
  TrendingUp, BadgeCheck, BarChart3
} from 'lucide-react';

function InsightItem({ icon: Icon, label, value, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.4 }}
      className="flex items-center gap-3 p-3 rounded-xl bg-white/60 backdrop-blur-sm border border-white/40 hover:bg-white/80 transition"
    >
      <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center shrink-0`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <p className="text-[11px] text-gray-500 uppercase tracking-wide">{label}</p>
        <p className="text-sm font-bold text-[#0F172A]">{value}</p>
      </div>
    </motion.div>
  );
}

function ProgressBar({ label, value, max, color, delay }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay }}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-600 font-medium">{label}</span>
        <span className="text-xs font-bold text-gray-800">{value}</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ delay: delay + 0.1, duration: 0.8, ease: 'easeOut' }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
    </motion.div>
  );
}

export default function AIInsightsPanel() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/recommendations/insights')
      .then(res => { setInsights(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 p-6 animate-pulse">
        <div className="h-5 bg-white/50 rounded w-1/3 mb-4" />
        <div className="grid grid-cols-2 gap-3">
          {[1,2,3,4].map(i => <div key={i} className="h-14 bg-white/50 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!insights) return null;

  const colorMap = {
    'High': 'text-emerald-600',
    'Medium': 'text-amber-600',
    'Low': 'text-gray-500'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="relative rounded-2xl overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10" />
      <div className="absolute inset-0 backdrop-blur-xl bg-white/40" />

      <div className="relative p-6 border border-white/60 rounded-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <BadgeCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-[#0F172A] text-lg">AI Insights</h3>
            <p className="text-xs text-gray-500">Personalized based on your activity</p>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
          <InsightItem icon={Car} label="Preferred Type" value={insights.preferredType} color="bg-blue-500" delay={0.1} />
          <InsightItem icon={Building2} label="Favorite Brand" value={insights.preferredBrand} color="bg-purple-500" delay={0.15} />
          <InsightItem icon={MapPin} label="Preferred Location" value={insights.preferredLocation} color="bg-pink-500" delay={0.2} />
          <InsightItem icon={Wallet} label="Avg. Budget" value={`$${insights.averageBudget}/day`} color="bg-emerald-500" delay={0.25} />
          <InsightItem icon={Calendar} label="Bookings" value={insights.totalBookings} color="bg-amber-500" delay={0.3} />
          <InsightItem icon={Heart} label="Wishlist" value={insights.totalWishlist} color="bg-rose-500" delay={0.35} />
        </div>

        {/* Frequency */}
        <div className="flex items-center gap-2 mb-4 p-3 rounded-xl bg-white/50 border border-white/40">
          <TrendingUp className="w-4 h-4 text-indigo-600" />
          <span className="text-xs text-gray-600">Booking Frequency:</span>
          <span className={`text-xs font-bold ${colorMap[insights.frequency] || 'text-gray-600'}`}>{insights.frequency}</span>
        </div>

        {/* Progress Bars */}
        {insights.budgetRange?.max > 0 && (
          <div className="space-y-3">
            <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium flex items-center gap-1">
              <BarChart3 className="w-3 h-3" /> Budget Range
            </p>
            <ProgressBar
              label="Minimum Budget"
              value={insights.budgetRange.min}
              max={insights.budgetRange.max}
              color="bg-emerald-500"
              delay={0.4}
            />
            <ProgressBar
              label="Maximum Budget"
              value={insights.budgetRange.max}
              max={insights.budgetRange.max * 1.2}
              color="bg-indigo-500"
              delay={0.5}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
