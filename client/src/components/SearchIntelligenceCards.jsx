import { motion } from 'framer-motion';
import { Search, Calendar, DollarSign, TrendingUp, MapPin } from 'lucide-react';

export default function SearchIntelligenceCards({ data, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  if (!data) return null;

  const cards = [
    { title: 'Top Search', icon: Search, color: 'blue', data: data.topSearch },
    { title: 'Top Booking', icon: Calendar, color: 'emerald', data: data.topBooking },
    { title: 'Top Revenue', icon: DollarSign, color: 'violet', data: data.topRevenue },
    { title: 'Top Growth', icon: TrendingUp, color: 'amber', data: data.topGrowth }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        const top = card.data?.[0];
        const colorMap = {
          blue: { bg: 'bg-blue-50', text: 'text-blue-700', icon: 'text-blue-500' },
          emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: 'text-emerald-500' },
          violet: { bg: 'bg-violet-50', text: 'text-violet-700', icon: 'text-violet-500' },
          amber: { bg: 'bg-amber-50', text: 'text-amber-700', icon: 'text-amber-500' }
        };
        const c = colorMap[card.color];
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className={`${c.bg} rounded-xl p-5 border border-gray-100`}
          >
            <div className="flex items-center gap-2 mb-3">
              <Icon className={`w-4 h-4 ${c.icon}`} />
              <span className={`text-xs font-bold uppercase tracking-wide ${c.text}`}>{card.title}</span>
            </div>
            {top ? (
              <>
                <p className="font-bold text-[#0F172A] text-sm truncate">{top.location || top.city}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {card.title === 'Top Revenue' ? `$${top.revenue?.toLocaleString()}` :
                   card.title === 'Top Growth' ? `Score: ${top.score}` :
                   `${top.count} count`}
                </p>
              </>
            ) : (
              <p className="text-xs text-gray-400">No data</p>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
