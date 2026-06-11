import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, MapPin, Zap, TrendingUp, Wallet, ArrowRight } from 'lucide-react';

const badgeConfig = {
  'Best Match': { icon: Zap, color: 'bg-purple-500', text: 'text-purple-700', bg: 'bg-purple-50' },
  'Trending': { icon: TrendingUp, color: 'bg-orange-500', text: 'text-orange-700', bg: 'bg-orange-50' },
  'Budget Friendly': { icon: Wallet, color: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50' },
  'Popular': { icon: Star, color: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50' },
};

function ScoreRing({ score }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 90 ? '#8B5CF6' : score >= 75 ? '#F97316' : score >= 60 ? '#10B981' : '#3B82F6';

  return (
    <div className="relative w-11 h-11 flex items-center justify-center">
      <svg className="transform -rotate-90 w-11 h-11">
        <circle cx="22" cy="22" r={radius} stroke="#E5E7EB" strokeWidth="3" fill="none" />
        <circle cx="22" cy="22" r={radius} stroke={color} strokeWidth="3" fill="none"
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease-out' }} />
      </svg>
      <span className="absolute text-[10px] font-bold text-gray-700">{score}%</span>
    </div>
  );
}

export default function RecommendationCard({ car, index = 0, compact = false }) {
  const badge = badgeConfig[car.badge] || badgeConfig['Popular'];
  const BadgeIcon = badge.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="group relative"
    >
      <Link to={`/cars/${car._id}`} className="block h-full">
        <div className={`relative overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 ${compact ? '' : 'h-full'}`}>
          {/* Image */}
          <div className="relative h-48 md:h-56 overflow-hidden">
            <img
              src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/400x250'}
              alt={car.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              loading="lazy"
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Badge */}
            <div className={`absolute top-3 left-3 ${badge.bg} backdrop-blur-sm rounded-lg px-2.5 py-1 flex items-center gap-1.5 text-xs font-semibold ${badge.text}`}>
              <BadgeIcon className="w-3.5 h-3.5" />
              {car.badge}
            </div>

            {/* Score ring - top right */}
            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-0.5 shadow-sm">
              <ScoreRing score={car.recommendationScore || 0} />
            </div>

            {/* Hover actions */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
              <span className="text-white text-sm font-medium flex items-center gap-1">
                View Details <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-bold text-[#0F172A] text-base leading-tight group-hover:text-[#2563EB] transition-colors">{car.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{car.brand} {car.model} • {car.year}</p>
              </div>
            </div>

            {/* AI Reason */}
            {car.reasons?.length > 0 && (
              <div className="mb-3">
                <p className="text-[11px] text-gray-500 leading-relaxed italic">
                  <span className="text-[#2563EB] font-medium not-italic">AI:</span> {car.reasons[0]}
                </p>
              </div>
            )}

            {/* Tags */}
            <div className="flex items-center gap-1.5 mb-3 flex-wrap">
              <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{car.vehicleType}</span>
              <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{car.transmission}</span>
              <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{car.fuelType}</span>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-50">
              <div className="flex items-center gap-1">
                {car.numReviews > 0 && (
                  <>
                    <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm font-semibold text-[#0F172A]">{car.averageRating}</span>
                    <span className="text-[10px] text-gray-400">({car.numReviews})</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {car.location?.split(',')[0]}
                </span>
                <span className="text-[#2563EB] font-bold text-sm">
                  ${car.pricePerDay}<span className="text-xs text-gray-400 font-normal">/day</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
