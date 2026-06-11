import { motion } from 'framer-motion';
import { Car, TrendingUp, MapPin, Calendar, Star, DollarSign } from 'lucide-react';

const insightIcons = {
  Car, TrendingUp, MapPin, Calendar, Star, DollarSign
};

export default function RevenueInsightsPanel({ insights, loading }) {
  if (loading) {
    return (
      <div className="grid md:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!insights || insights.length === 0) return null;

  const colorMap = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    violet: 'bg-violet-50 text-violet-700 border-violet-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
    orange: 'bg-orange-50 text-orange-700 border-orange-100'
  };

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {insights.map((insight, i) => {
        const Icon = insightIcons[insight.icon] || DollarSign;
        const colorClass = colorMap[insight.color] || colorMap.blue;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className={`p-5 rounded-xl border ${colorClass} flex items-start gap-4`}
          >
            <div className="w-10 h-10 rounded-lg bg-white/80 flex items-center justify-center shrink-0 shadow-sm">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm mb-1">{insight.title}</p>
              <p className="text-xs opacity-80 leading-relaxed">{insight.description}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
