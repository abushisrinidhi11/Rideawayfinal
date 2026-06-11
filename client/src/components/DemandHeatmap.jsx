import { motion } from 'framer-motion';
import { MapPin, Flame, DollarSign, BarChart3 } from 'lucide-react';

export default function DemandHeatmap({ data, loading }) {
  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1,2,3,4,5,6].map(i => (
          <div key={i} className="h-32 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) return null;

  const maxDemand = Math.max(...data.map(d => d.demandScore), 1);

  const getHeatColor = (score) => {
    const pct = score / maxDemand;
    if (pct >= 0.8) return 'bg-gradient-to-br from-red-500 to-rose-600 text-white';
    if (pct >= 0.6) return 'bg-gradient-to-br from-orange-400 to-amber-500 text-white';
    if (pct >= 0.4) return 'bg-gradient-to-br from-yellow-400 to-amber-400 text-white';
    if (pct >= 0.2) return 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white';
    return 'bg-gradient-to-br from-blue-400 to-indigo-500 text-white';
  };

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {data.map((loc, i) => (
        <motion.div
          key={loc.location}
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06 }}
          className={`rounded-xl p-5 ${getHeatColor(loc.demandScore)} shadow-lg`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 opacity-80" />
              <span className="font-bold text-sm">{loc.location}</span>
            </div>
            <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm rounded-lg px-2 py-1">
              <Flame className="w-3 h-3" />
              <span className="text-xs font-bold">{loc.demandScore}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 opacity-80" />
              <span className="text-xs">{loc.bookings} bookings</span>
            </div>
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 opacity-80" />
              <span className="text-xs">${loc.revenue?.toLocaleString()}</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
