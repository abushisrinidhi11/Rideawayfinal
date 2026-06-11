import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Container from '../components/Container';
import Card from '../components/Card';
import LineChartComponent from '../components/analytics/LineChartComponent';
import PieChartComponent from '../components/analytics/PieChartComponent';
import DonutChartComponent from '../components/analytics/DonutChartComponent';
import AreaChartComponent from '../components/analytics/AreaChartComponent';
import BarChartComponent from '../components/analytics/BarChartComponent';
import AnalyticsCard from '../components/analytics/AnalyticsCard';
import DateRangeSelector from '../components/analytics/DateRangeSelector';
import { DollarSign, TrendingUp, Calendar, Star, Award, Zap } from 'lucide-react';

export default function RenterDashboardAnalytics() {
  const [dateRange, setDateRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState({
    monthlySpending: [],
    vehicleTypes: [],
    bookingStatus: [],
    favoriteVehicles: [],
    savingsAnalytics: [],
    totalSpent: 0,
    totalBookings: 0,
    averageRating: 0,
    loyaltyPoints: 0,
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/analytics-dashboard/renter?range=${dateRange}`);
      setAnalyticsData(res.data.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <Container>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                Your Travel Analytics
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                Insights into your rental patterns and spending
              </p>
            </div>
            <div className="flex items-center gap-3">
              <DateRangeSelector onRangeChange={setDateRange} />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Download className="w-4 h-4" />
                Export
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* KPI Cards */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <AnalyticsCard
            title="Total Spent"
            value={analyticsData.totalSpent}
            unit="USD"
            change={12}
            changeType="positive"
            icon={DollarSign}
            color="bg-green-50 dark:bg-green-900/20"
            iconColor="text-green-600 dark:text-green-400"
            description="Last 30 days"
            loading={loading}
          />
          <AnalyticsCard
            title="Total Bookings"
            value={analyticsData.totalBookings}
            change={8}
            changeType="positive"
            icon={Calendar}
            color="bg-blue-50 dark:bg-blue-900/20"
            iconColor="text-blue-600 dark:text-blue-400"
            description="Completed trips"
            loading={loading}
          />
          <AnalyticsCard
            title="Average Rating"
            value={analyticsData.averageRating}
            unit="/ 5"
            icon={Star}
            color="bg-yellow-50 dark:bg-yellow-900/20"
            iconColor="text-yellow-600 dark:text-yellow-400"
            description="From vehicle owners"
            loading={loading}
          />
          <AnalyticsCard
            title="Loyalty Points"
            value={analyticsData.loyaltyPoints}
            change={15}
            changeType="positive"
            icon={Award}
            color="bg-purple-50 dark:bg-purple-900/20"
            iconColor="text-purple-600 dark:text-purple-400"
            description="Redeemable rewards"
            loading={loading}
          />
        </motion.div>

        {/* Charts Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1, delayChildren: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
        >
          {/* Monthly Spending Trend */}
          <LineChartComponent
            data={analyticsData.monthlySpending}
            title="Monthly Spending Trend"
            dataKey="spending"
            stroke="#10B981"
            height={300}
            loading={loading}
          />

          {/* Vehicle Type Distribution */}
          <PieChartComponent
            data={analyticsData.vehicleTypes}
            title="Vehicle Type Distribution"
            dataKey="value"
            nameKey="name"
            height={300}
            loading={loading}
          />

          {/* Booking Status Breakdown */}
          <DonutChartComponent
            data={analyticsData.bookingStatus}
            title="Booking Status Breakdown"
            dataKey="value"
            nameKey="name"
            height={300}
            loading={loading}
          />

          {/* Savings Analytics */}
          <AreaChartComponent
            data={analyticsData.savingsAnalytics}
            title="Weekly Savings"
            dataKey="savings"
            fill="#8B5CF6"
            stroke="#7C3AED"
            height={300}
            loading={loading}
          />

          {/* Favorite Vehicles */}
          <div className="lg:col-span-2">
            <BarChartComponent
              data={analyticsData.favoriteVehicles}
              title="Your Favorite Vehicles"
              dataKey="bookings"
              fill="#2563EB"
              layout="vertical"
              height={300}
              loading={loading}
            />
          </div>
        </motion.div>

        {/* Insights Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200 dark:border-blue-800/40 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            AI Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-800/50 rounded-lg p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Top Recommendation</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                SUVs are your favorite (45% of bookings)
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800/50 rounded-lg p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Spending Pattern</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                Average ₹1,145 per booking
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800/50 rounded-lg p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Loyalty Status</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                Gold Member - 2,450 points
              </p>
            </div>
          </div>
        </motion.div>
      </Container>
    </div>
  );
}
