import { motion } from 'framer-motion';
import { Flame, TrendingUp, TrendingDown, MapPin, DollarSign, BarChart3 } from 'lucide-react';

function RankBadge({ rank }) {
  const styles = [
    { bg: 'bg-gradient-to-br from-yellow-400 to-amber-500', text: 'text-white' },
    { bg: 'bg-gradient-to-br from-gray-300 to-gray-400', text: 'text-white' },
    { bg: 'bg-gradient-to-br from-orange-300 to-orange-400', text: 'text-white' },
    { bg: 'bg-gray-100', text: 'text-gray-600' }
  ];
  const s = styles[Math.min(rank - 1, 3)];
  return (
    <div className={`w-8 h-8 rounded-lg ${s.bg} ${s.text} flex items-center justify-center text-sm font-bold`}>
      #{rank}
    </div>
  );
}

export default function LocationLeaderboard({ data, loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1,2,3,4,5].map(i => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 bg-white rounded-xl border border-gray-100">
        <MapPin className="w-10 h-10 mx-auto mb-2 text-gray-300" />
        <p className="text-sm">No location demand data yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((loc, i) => (
        <motion.div
          key={`${loc.locationName}-${i}`}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06 }}
          className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:shadow-md transition"
        >
          <RankBadge rank={i + 1} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <h4 className="font-bold text-sm text-[#0F172A] truncate">{loc.locationName || loc.city}</h4>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-medium">
                {loc.bookings || 0} bookings
              </span>
              <span className="text-[10px] bg-violet-50 text-violet-700 px-2 py-0.5 rounded font-medium flex items-center gap-0.5">
                <DollarSign className="w-2.5 h-2.5" /> ${(loc.revenue || 0).toLocaleString()}
              </span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="flex items-center gap-1 mb-1">
              <Flame className="w-3.5 h-3.5 text-red-500" />
              <span className="text-lg font-bold text-[#0F172A]">{loc.demandScore}</span>
            </div>
            <div className={`flex items-center gap-0.5 text-xs font-medium ${loc.growth >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {loc.growth >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(loc.growth || 0)}%
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
