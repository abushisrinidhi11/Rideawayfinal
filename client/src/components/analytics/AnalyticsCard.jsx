import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

export default function AnalyticsCard({ 
  title,
  value,
  unit = '',
  change,
  changeType = 'positive', // 'positive', 'negative', 'neutral'
  icon: Icon,
  color = 'bg-blue-50 dark:bg-blue-900/20',
  iconColor = 'text-blue-600 dark:text-blue-400',
  description,
  action,
  loading = false
}) {
  if (loading) {
    return (
      <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
    );
  }

  const changeColor = changeType === 'positive' 
    ? 'text-green-600 dark:text-green-400' 
    : changeType === 'negative'
    ? 'text-red-600 dark:text-red-400'
    : 'text-gray-600 dark:text-gray-400';

  const TrendIcon = changeType === 'positive' ? TrendingUp : TrendingDown;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
      className="bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-lg ${color} flex items-center justify-center`}>
          {Icon && <Icon className={`w-6 h-6 ${iconColor}`} />}
        </div>
        {change && (
          <div className={`flex items-center gap-1 ${changeColor}`}>
            <TrendIcon className="w-4 h-4" />
            <span className="text-sm font-semibold">{Math.abs(change)}%</span>
          </div>
        )}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
        {title}
      </p>

      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-3xl font-bold text-gray-900 dark:text-white">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>
        {unit && (
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {unit}
          </span>
        )}
      </div>

      {description && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          {description}
        </p>
      )}

      {action && (
        <motion.button
          whileHover={{ x: 4 }}
          className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
        >
          {action}
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      )}
    </motion.div>
  );
}
