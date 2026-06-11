import { motion } from 'framer-motion';
import { TrendingUp, Plus, MapPin, Sun, Car, AlertTriangle, Zap } from 'lucide-react';

const iconMap = {
  trending: TrendingUp,
  plus: Plus,
  map: MapPin,
  sun: Sun,
  car: Car,
  alert: AlertTriangle,
  zap: Zap
};

const priorityStyles = {
  High: { badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
  Medium: { badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  Low: { badge: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' }
};

export default function AIRecommendations({ recommendations, loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 bg-white rounded-xl border border-gray-100">
        <Zap className="w-10 h-10 mx-auto mb-2 text-gray-300" />
        <p className="text-sm">More booking data needed to generate recommendations.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recommendations.map((rec, i) => {
        const Icon = iconMap[rec.icon] || Zap;
        const style = priorityStyles[rec.priority] || priorityStyles.Medium;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition group"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shrink-0 group-hover:scale-105 transition">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-bold text-sm text-[#0F172A]">{rec.title}</h4>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${style.badge}`}>
                    {rec.priority}
                  </span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed mb-2">{rec.description}</p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-medium">
                    Expected: {rec.impact}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
