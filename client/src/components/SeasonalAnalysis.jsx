import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Sun, CloudRain, Snowflake, Calendar, ArrowUp, ArrowDown } from 'lucide-react';

export default function SeasonalAnalysis({ data, loading }) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="h-28 bg-gray-100 rounded-xl animate-pulse" />
          <div className="h-28 bg-gray-100 rounded-xl animate-pulse" />
        </div>
        <div className="h-56 bg-gray-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!data) return null;

  const { weekday, weekend, weekendLift, monthlyTrends, bestMonth, worstMonth, bestDay } = data;

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chartData = monthlyTrends?.map(m => ({
    month: m.month?.slice(5) || '',
    revenue: m.revenue,
    bookings: m.bookings
  })) || [];

  return (
    <div className="space-y-6">
      {/* Weekend vs Weekday */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100"
        >
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-5 h-5 text-blue-600" />
            <span className="font-bold text-sm text-[#0F172A]">Weekday Performance</span>
          </div>
          <p className="text-2xl font-bold text-[#0F172A]">₹{weekday?.revenue?.toLocaleString() || 0}</p>
          <p className="text-xs text-gray-500 mt-1">{weekday?.bookings || 0} bookings</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-5 border border-violet-100"
        >
          <div className="flex items-center gap-2 mb-3">
            <Sun className="w-5 h-5 text-violet-600" />
            <span className="font-bold text-sm text-[#0F172A]">Weekend Performance</span>
          </div>
          <p className="text-2xl font-bold text-[#0F172A]">₹{weekend?.revenue?.toLocaleString() || 0}</p>
          <div className="flex items-center gap-1 mt-1">
            <p className="text-xs text-gray-500">{weekend?.bookings || 0} bookings</p>
            {weekendLift > 0 && (
              <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-medium flex items-center gap-0.5">
                <ArrowUp className="w-3 h-3" /> {weekendLift}% lift
              </span>
            )}
          </div>
        </motion.div>
      </div>

      {/* Monthly Trends Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h4 className="font-bold text-[#0F172A] mb-1 text-sm">Monthly Revenue Trends</h4>
          <p className="text-xs text-gray-500 mb-4">Revenue and booking volume over the past 12 months</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Bar dataKey="revenue" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="Revenue ($)" />
                <Bar dataKey="bookings" fill="#06B6D4" radius={[4, 4, 0, 0]} name="Bookings" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Best/Worst insights */}
      <div className="grid md:grid-cols-3 gap-3">
        {bestMonth && (
          <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            <p className="text-[10px] text-emerald-600 uppercase font-bold tracking-wide mb-1">Best Month</p>
            <p className="text-lg font-bold text-emerald-800">{bestMonth.month}</p>
            <p className="text-xs text-emerald-700">₹{bestMonth.revenue?.toLocaleString()} revenue</p>
          </div>
        )}
        {worstMonth && (
          <div className="bg-red-50 rounded-xl p-4 border border-red-100">
            <p className="text-[10px] text-red-600 uppercase font-bold tracking-wide mb-1">Lowest Month</p>
            <p className="text-lg font-bold text-red-800">{worstMonth.month}</p>
            <p className="text-xs text-red-700">₹{worstMonth.revenue?.toLocaleString()} revenue</p>
          </div>
        )}
        {bestDay && (
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <p className="text-[10px] text-blue-600 uppercase font-bold tracking-wide mb-1">Best Day</p>
            <p className="text-lg font-bold text-blue-800">{bestDay}</p>
            <p className="text-xs text-blue-700">Most booking requests</p>
          </div>
        )}
      </div>
    </div>
  );
}
