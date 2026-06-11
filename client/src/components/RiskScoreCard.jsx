import { motion } from 'framer-motion';
import { ShieldCheck, AlertTriangle, AlertOctagon, CheckCircle, Calendar, BookOpen, XCircle, CreditCard, TrendingUp, UserCheck } from 'lucide-react';

function CircularScore({ score, size = 80 }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const color = score <= 30 ? '#10B981' : score <= 70 ? '#F59E0B' : '#EF4444';
  const glowColor = score <= 30 ? 'rgba(16,185,129,0.3)' : score <= 70 ? 'rgba(245,158,11,0.3)' : 'rgba(239,68,68,0.3)';

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#E5E7EB" strokeWidth={6} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{ strokeDasharray: circumference, filter: `drop-shadow(0 0 6px ${glowColor})` }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-extrabold" style={{ color }}>{score}</span>
      </div>
    </div>
  );
}

function FactorRow({ icon: Icon, label, value, status }) {
  const colorMap = {
    good: 'text-emerald-600 bg-emerald-50',
    warning: 'text-amber-600 bg-amber-50',
    bad: 'text-red-600 bg-red-50'
  };
  const badge = colorMap[status] || colorMap.warning;

  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Icon className="w-4 h-4 text-gray-400" />
        <span>{label}</span>
      </div>
      <span className={`text-xs font-bold px-2 py-0.5 rounded ${badge}`}>{value}</span>
    </div>
  );
}

export default function RiskScoreCard({ risk, loading }) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse">
        <div className="h-6 bg-gray-100 rounded w-1/2 mb-4" />
        <div className="h-24 bg-gray-100 rounded-lg mb-4" />
        <div className="space-y-2">
          {[1,2,3,4,5].map(i => <div key={i} className="h-8 bg-gray-100 rounded" />)}
        </div>
      </div>
    );
  }

  if (!risk) return null;

  const { score, level, recommendation, factors, alerts } = risk;
  const isLow = score <= 30;
  const isMedium = score <= 70 && !isLow;

  const headerGradient = isLow ? 'from-emerald-50 to-teal-50 border-emerald-100' :
    isMedium ? 'from-amber-50 to-yellow-50 border-amber-100' : 'from-red-50 to-rose-50 border-red-100';

  const riskIcon = isLow ? ShieldCheck : isMedium ? AlertTriangle : AlertOctagon;
  const riskColor = isLow ? 'text-emerald-600' : isMedium ? 'text-amber-600' : 'text-red-600';
  const riskBg = isLow ? 'bg-emerald-100' : isMedium ? 'bg-amber-100' : 'bg-red-100';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-br ${headerGradient} rounded-xl border p-5`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg ${riskBg} flex items-center justify-center`}>
            <riskIcon className={`w-4 h-4 ${riskColor}`} />
          </div>
          <div>
            <h3 className="font-bold text-sm text-[#0F172A]">Trust & Safety Report</h3>
            <p className="text-[10px] text-gray-500">Renter risk evaluation</p>
          </div>
        </div>
        <div className={`text-xs font-bold px-2 py-1 rounded ${riskBg} ${riskColor}`}>
          {level} Risk
        </div>
      </div>

      <div className="flex items-center gap-4 mb-5">
        <CircularScore score={score} size={80} />
        <div>
          <p className="text-2xl font-extrabold text-[#0F172A]">{score}/100</p>
          <p className={`text-xs font-bold ${riskColor} mb-1`}>{recommendation}</p>
          {alerts?.length > 0 && (
            <div className="flex items-center gap-1 text-[10px] text-red-500">
              <AlertOctagon className="w-3 h-3" />
              {alerts.length} active alert{alerts.length > 1 ? 's' : ''}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white/70 rounded-lg p-3">
        <FactorRow icon={BookOpen} label="Completed Bookings" value={factors?.completedBookings || 0} status={factors?.completedBookings >= 5 ? 'good' : factors?.completedBookings >= 1 ? 'warning' : 'bad'} />
        <FactorRow icon={XCircle} label="Cancellation Rate" value={`${factors?.cancellationRate || 0}%`} status={(factors?.cancellationRate || 0) <= 10 ? 'good' : (factors?.cancellationRate || 0) <= 30 ? 'warning' : 'bad'} />
        <FactorRow icon={CreditCard} label="Payment Success" value={`${factors?.paymentSuccessRate || 100}%`} status={(factors?.paymentSuccessRate || 100) >= 90 ? 'good' : (factors?.paymentSuccessRate || 100) >= 70 ? 'warning' : 'bad'} />
        <FactorRow icon={Calendar} label="Account Age" value={`${factors?.accountAge || 0} days`} status={(factors?.accountAge || 0) >= 30 ? 'good' : (factors?.accountAge || 0) >= 7 ? 'warning' : 'bad'} />
        <FactorRow icon={TrendingUp} label="Booking Frequency" value={`${factors?.bookingFrequency || 0}/mo`} status={(factors?.bookingFrequency || 0) <= 5 ? 'good' : (factors?.bookingFrequency || 0) <= 10 ? 'warning' : 'bad'} />
        <FactorRow icon={UserCheck} label="Verified" value={factors?.verificationStatus ? 'Yes' : 'No'} status={factors?.verificationStatus ? 'good' : 'bad'} />
      </div>
    </motion.div>
  );
}
