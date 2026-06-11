import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Calendar, DollarSign, BarChart3, AlertCircle } from 'lucide-react';

function AnimatedCounter({ target, prefix = '', suffix = '', duration = 1500 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.max(1, Math.round(target / (duration / 16)));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(start);
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
}

export default function RevenueForecastHero({ forecast, loading }) {
  if (loading) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 md:p-8 animate-pulse">
        <div className="h-6 bg-white/20 rounded w-1/3 mb-6" />
        <div className="grid md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-20 bg-white/10 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!forecast) return null;

  const { nextWeek, nextMonth, trendDirection, trendPercent, hasEnoughData } = forecast;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative rounded-2xl overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-30" />

      <div className="relative p-6 md:p-8 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">AI Revenue Forecast</h2>
              <p className="text-xs text-indigo-200">Predicted from your booking history</p>
            </div>
          </div>
          {!hasEnoughData && (
            <div className="flex items-center gap-1.5 bg-amber-500/20 backdrop-blur-sm text-amber-100 text-xs px-3 py-1.5 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5" />
              More data needed for accuracy
            </div>
          )}
        </div>

        {/* Trend Indicator */}
        <div className="flex items-center gap-2 mb-6">
          {trendDirection === 'up' ? (
            <div className="flex items-center gap-1.5 bg-emerald-400/20 backdrop-blur-sm text-emerald-100 px-3 py-1.5 rounded-lg text-sm font-medium">
              <TrendingUp className="w-4 h-4" />
              Revenue expected to increase by {trendPercent}%
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-red-400/20 backdrop-blur-sm text-red-100 px-3 py-1.5 rounded-lg text-sm font-medium">
              <TrendingDown className="w-4 h-4" />
              Revenue trend down by {trendPercent}%
            </div>
          )}
        </div>

        {/* Forecast Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Next Week */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-indigo-200" />
              <span className="text-sm text-indigo-200 font-medium">Next Week</span>
            </div>
            <p className="text-3xl font-extrabold mb-1">
              <DollarSign className="w-6 h-6 inline -mt-1 opacity-80" />
              <AnimatedCounter target={nextWeek?.revenue || 0} />
            </p>
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-indigo-200">{nextWeek?.expectedBookings || 0} expected bookings</span>
              <div className="flex items-center gap-1.5">
                <div className="w-16 h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${nextWeek?.confidence || 0}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full bg-emerald-400 rounded-full"
                  />
                </div>
                <span className="text-xs font-medium">{nextWeek?.confidence || 0}% confidence</span>
              </div>
            </div>
          </div>

          {/* Next Month */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-indigo-200" />
              <span className="text-sm text-indigo-200 font-medium">Next Month</span>
            </div>
            <p className="text-3xl font-extrabold mb-1">
              <DollarSign className="w-6 h-6 inline -mt-1 opacity-80" />
              <AnimatedCounter target={nextMonth?.revenue || 0} />
            </p>
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-indigo-200">{nextMonth?.expectedBookings || 0} expected bookings</span>
              <div className="flex items-center gap-1.5">
                <div className="w-16 h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${nextMonth?.confidence || 0}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-emerald-400 rounded-full"
                  />
                </div>
                <span className="text-xs font-medium">{nextMonth?.confidence || 0}% confidence</span>
              </div>
            </div>
          </div>

          {/* Forecast Chart Mini */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/10">
            <span className="text-sm text-indigo-200 font-medium mb-3 block">12-Week Trend</span>
            <div className="flex items-end gap-1 h-16">
              {forecast.weeklyHistory?.map((w, i) => {
                const max = Math.max(...forecast.weeklyHistory.map(wh => wh.revenue), 1);
                const h = (w.revenue / max) * 100;
                return (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(h, 5)}%` }}
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                    className="flex-1 bg-white/30 rounded-sm hover:bg-white/50 transition"
                    title={`Week ${i + 1}: $${w.revenue}`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
