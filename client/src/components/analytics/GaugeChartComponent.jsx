import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

export default function GaugeChartComponent({ 
  value = 75,
  title,
  subtitle,
  unit = '%',
  height = 250,
  loading = false 
}) {
  if (loading) {
    return (
      <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
    );
  }

  const data = [
    { name: 'Used', value: value },
    { name: 'Remaining', value: 100 - value }
  ];

  const getColor = (val) => {
    if (val >= 80) return '#10B981';
    if (val >= 60) return '#F59E0B';
    if (val >= 40) return '#3B82F6';
    return '#EF4444';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
    >
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {title}
        </h3>
      )}
      {subtitle && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          {subtitle}
        </p>
      )}
      
      <div className="flex flex-col items-center">
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              startAngle={180}
              endAngle={0}
              innerRadius={60}
              outerRadius={90}
              fill="#8884d8"
              dataKey="value"
            >
              <Cell fill={getColor(value)} />
              <Cell fill="#e5e7eb" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        <div className="text-center mt-4">
          <div className="text-4xl font-bold text-gray-900 dark:text-white">
            {value}{unit}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            {value >= 80 ? 'Excellent' : value >= 60 ? 'Good' : value >= 40 ? 'Fair' : 'Poor'}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
