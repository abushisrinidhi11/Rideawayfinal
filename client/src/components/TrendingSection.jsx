import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { TrendingUp, Flame, Star, MapPin, ChevronRight } from 'lucide-react';

function RankBadge({ rank }) {
  const colors = [
    'bg-gradient-to-br from-yellow-400 to-amber-500 text-white shadow-amber-200',
    'bg-gradient-to-br from-gray-300 to-gray-400 text-white shadow-gray-200',
    'bg-gradient-to-br from-orange-300 to-orange-400 text-white shadow-orange-200',
    'bg-gray-100 text-gray-600'
  ];
  const color = colors[Math.min(rank - 1, 3)];
  return (
    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shadow ${color}`}>
      #{rank}
    </div>
  );
}

export default function TrendingSection() {
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/recommendations/trending?period=week')
      .then(res => { setTrending(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-gray-100 rounded-lg animate-pulse" />
          <div className="h-6 bg-gray-100 rounded w-40 animate-pulse" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (trending.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0F172A]">Trending This Week</h2>
            <p className="text-xs text-gray-500">Most popular vehicles on the platform</p>
          </div>
        </div>
        <Link to="/cars" className="text-sm text-[#2563EB] font-medium flex items-center gap-1 hover:underline">
          Explore <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trending.map((car, i) => (
          <motion.div
            key={car._id}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
          >
            <Link to={`/cars/${car._id}`} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:border-orange-200 hover:shadow-md transition group">
              <RankBadge rank={i + 1} />
              <div className="relative w-20 h-14 rounded-lg overflow-hidden shrink-0">
                <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/100x70'} alt={car.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-[#0F172A] text-sm truncate group-hover:text-[#2563EB] transition">{car.name}</h3>
                <p className="text-xs text-gray-500">{car.brand} {car.model}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded font-medium">{car.bookings || 0} bookings</span>
                  <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">{car.views || 0} views</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="flex items-center gap-1 text-xs">
                  {car.numReviews > 0 && (
                    <>
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold">{car.averageRating}</span>
                    </>
                  )}
                </div>
                <p className="text-[#2563EB] font-bold text-sm mt-1">₹{car.pricePerDay}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
