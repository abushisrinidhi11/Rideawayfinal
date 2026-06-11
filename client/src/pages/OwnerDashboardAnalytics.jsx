import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Container from '../components/Container';
import LineChartComponent from '../components/analytics/LineChartComponent';
import BarChartComponent from '../components/analytics/BarChartComponent';
import DonutChartComponent from '../components/analytics/DonutChartComponent';
import GaugeChartComponent from '../components/analytics/GaugeChartComponent';
import AnalyticsCard from '../components/analytics/AnalyticsCard';
import DateRangeSelector from '../components/analytics/DateRangeSelector';
import { DollarSign, Calendar, TrendingDown, Users, AlertCircle, Zap } from 'lucide-react';

export default function OwnerDashboardAnalytics() {
  const [dateRange, setDateRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState({
    revenueData: [],
    vehiclePerformance: [],
    bookingTrends: [],
    vehicleUtilization: [],
    cancellationData: [],
    totalRevenue: 0,
    occupancyRate: 78,
    averageRating: 4.7,
    activeBookings: 12,
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/analytics-dashboard/owner?range=${dateRange}`);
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
                Business Analytics
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                Real-time insights into your fleet performance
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
                Export Report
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
            title="Total Revenue"
            value={analyticsData.totalRevenue}
            unit="USD"
            change={24}
            changeType="positive"
            icon={DollarSign}
            color="bg-green-50 dark:bg-green-900/20"
            iconColor="text-green-600 dark:text-green-400"
            description="Last 30 days"
            loading={loading}
          />
          <AnalyticsCard
            title="Active Bookings"
            value={analyticsData.activeBookings}
            change={5}
            changeType="positive"
            icon={Calendar}
            color="bg-blue-50 dark:bg-blue-900/20"
            iconColor="text-blue-600 dark:text-blue-400"
            description="In progress"
            loading={loading}
          />
          <AnalyticsCard
            title="Average Rating"
            value={analyticsData.averageRating}
            unit="/ 5"
            icon={TrendingUp}
            color="bg-yellow-50 dark:bg-yellow-900/20"
            iconColor="text-yellow-600 dark:text-yellow-400"
            description="From renters"
            loading={loading}
          />
          <AnalyticsCard
            title="Occupancy Rate"
            value={analyticsData.occupancyRate}
            unit="%"
            change={8}
            changeType="positive"
            icon={Users}
            color="bg-purple-50 dark:bg-purple-900/20"
            iconColor="text-purple-600 dark:text-purple-400"
            description="Fleet utilization"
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
          {/* Revenue Analytics */}
          <LineChartComponent
            data={analyticsData.revenueData}
            title="Daily Revenue"
            dataKey="revenue"
            stroke="#10B981"
            height={300}
            loading={loading}
          />

          {/* Occupancy Gauge */}
          <GaugeChartComponent
            value={analyticsData.occupancyRate}
            title="Fleet Occupancy"
            subtitle="Percentage of vehicles booked"
            unit="%"
            height={250}
            loading={loading}
          />

          {/* Vehicle Performance */}
          <div className="lg:col-span-2">
            <BarChartComponent
              data={analyticsData.vehiclePerformance}
              title="Revenue by Vehicle"
              dataKey="revenue"
              fill="#2563EB"
              layout="vertical"
              height={300}
              loading={loading}
            />
          </div>

          {/* Booking Trends */}
          <LineChartComponent
            data={analyticsData.bookingTrends}
            title="Weekly Booking Trends"
            dataKey="bookings"
            stroke="#8B5CF6"
            height={300}
            loading={loading}
          />

          {/* Vehicle Utilization */}
          <DonutChartComponent
            data={analyticsData.vehicleUtilization}
            title="Vehicle Utilization Rate"
            dataKey="value"
            nameKey="name"
            height={300}
            loading={loading}
          />

          {/* Cancellation Analytics */}
          <div className="lg:col-span-2">
            <DonutChartComponent
              data={analyticsData.cancellationData}
              title="Booking Status Distribution"
              dataKey="value"
              nameKey="name"
              height={300}
              loading={loading}
            />
          </div>
        </motion.div>

        {/* Business Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {/* AI Insights */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200 dark:border-blue-800/40 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              AI Business Insights
            </h3>
            <div className="space-y-3">
              <div className="bg-white dark:bg-gray-800/50 rounded-lg p-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">Top Performer</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Toyota Fortuner - ₹45,000 revenue
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800/50 rounded-lg p-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">Peak Demand</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Weekends - 40% higher bookings
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800/50 rounded-lg p-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">Recommendation</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Add 2 more SUVs for peak season
                </p>
              </div>
            </div>
          </div>

          {/* Revenue Opportunities */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-800/40 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
              Growth Opportunities
            </h3>
            <div className="space-y-3">
              <div className="bg-white dark:bg-gray-800/50 rounded-lg p-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">Untapped Market</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Luxury segment - 3x higher margins
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800/50 rounded-lg p-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">Seasonal Trend</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Summer bookings up 35% YoY
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800/50 rounded-lg p-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">Action Item</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Increase prices by 12% in peak season
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </Container>
    </div>
  );
}
