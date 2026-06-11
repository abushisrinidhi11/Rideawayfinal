import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Car, Clock, CheckCircle, DollarSign } from 'lucide-react';

export default function OccupancyAnalytics({ data, loading }) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1,2,3,4].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
        <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!data) return null;

  const { vehicles, overall } = data;

  const kpiCards = [
    { label: 'Occupancy Rate', value: `${overall.occupancyRate}%`, icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Booked Days', value: overall.bookedDays, icon: Car, color: 'text-blue-600 bg-blue-50' },
    { label: 'Idle Days', value: overall.idleDays, icon: Clock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Revenue/Day', value: `$${overall.revenuePerDay}`, icon: DollarSign, color: 'text-violet-600 bg-violet-50' },
  ];

  const chartData = vehicles?.map(v => ({
    name: v.name?.split(' ').slice(0, 2).join(' ') || 'Vehicle',
    occupancy: v.occupancyRate,
    bookings: v.totalBookings
  })) || [];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpiCards.map((k, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="bg-white rounded-xl p-4 border border-gray-100"
          >
            <div className={`w-8 h-8 rounded-lg ${k.color} flex items-center justify-center mb-2`}>
              <k.icon className="w-4 h-4" />
            </div>
            <p className="text-xl font-bold text-[#0F172A]">{k.value}</p>
            <p className="text-xs text-gray-500">{k.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Occupancy Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h4 className="font-bold text-[#0F172A] mb-4 text-sm">Vehicle Occupancy Comparison</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="occupancy" fill="#6366F1" radius={[4, 4, 0, 0]} name="Occupancy %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Per-vehicle details */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {vehicles?.map((v, i) => (
          <motion.div
            key={v.carId}
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition"
          >
            <div className="flex items-center gap-3 mb-3">
              <img src={v.image || 'https://via.placeholder.com/60x45'} alt="" className="w-12 h-9 object-cover rounded-lg" />
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#0F172A] truncate">{v.name}</p>
                <p className="text-[10px] text-gray-500">${v.pricePerDay}/day</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Occupancy</span>
                <span className="text-xs font-bold text-[#0F172A]">{v.occupancyRate}%</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${v.occupancyRate}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                  className={`h-full rounded-full ${v.occupancyRate >= 70 ? 'bg-emerald-500' : v.occupancyRate >= 40 ? 'bg-amber-500' : 'bg-red-400'}`}
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">{v.bookedDays} booked / {v.idleDays} idle</span>
                <span className="font-medium text-[#0F172A]">{v.totalBookings} bookings</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
