import { motion } from 'framer-motion';
import { Star, TrendingUp, TrendingDown, Calendar, DollarSign } from 'lucide-react';

function RankBadge({ rank }) {
  const configs = [
    { bg: 'bg-gradient-to-br from-yellow-400 to-amber-500', text: 'text-white', shadow: 'shadow-yellow-200' },
    { bg: 'bg-gradient-to-br from-gray-300 to-gray-400', text: 'text-white', shadow: 'shadow-gray-200' },
    { bg: 'bg-gradient-to-br from-orange-300 to-orange-400', text: 'text-white', shadow: 'shadow-orange-200' },
    { bg: 'bg-gray-100', text: 'text-gray-600', shadow: '' }
  ];
  const c = configs[Math.min(rank - 1, 3)];
  return (
    <div className={`w-8 h-8 rounded-lg ${c.bg} ${c.text} ${c.shadow} shadow flex items-center justify-center text-sm font-bold`}>
      #{rank}
    </div>
  );
}

export default function VehiclePerformanceRanking({ vehicles, loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1,2,3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  if (!vehicles || vehicles.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <DollarSign className="w-10 h-10 mx-auto mb-2 text-gray-300" />
        <p className="text-sm">No vehicle performance data yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {vehicles.slice(0, 5).map((v, i) => (
        <motion.div
          key={v.carId}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:shadow-md transition group"
        >
          <RankBadge rank={i + 1} />
          <div className="relative w-16 h-12 rounded-lg overflow-hidden shrink-0">
            <img src={v.image || 'https://via.placeholder.com/100x70'} alt={v.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-sm text-[#0F172A] truncate">{v.name}</h4>
            <p className="text-xs text-gray-500">{v.brand} {v.model} • {v.vehicleType}</p>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">{v.totalBookings} bookings</span>
              <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded font-medium">{v.occupancyRate}% occupied</span>
              {v.averageRating > 0 && (
                <span className="text-[10px] bg-yellow-50 text-yellow-600 px-1.5 py-0.5 rounded font-medium flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" /> {v.averageRating}
                </span>
              )}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-lg font-bold text-[#0F172A]">₹{v.revenue?.toLocaleString()}</p>
            <div className={`flex items-center gap-1 text-xs ${v.revenueTrend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {v.revenueTrend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(v.revenueTrend)}%
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
