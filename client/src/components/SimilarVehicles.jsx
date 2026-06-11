import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { Star, MapPin, ChevronLeft, ChevronRight, Car } from 'lucide-react';

export default function SimilarVehicles({ carId }) {
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollPos, setScrollPos] = useState(0);

  useEffect(() => {
    if (!carId) return;
    api.get(`/recommendations/similar/${carId}`)
      .then(res => { setSimilar(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [carId]);

  if (loading) {
    return (
      <div className="mt-8">
        <div className="h-5 bg-gray-100 rounded w-32 animate-pulse mb-4" />
        <div className="flex gap-4 overflow-hidden">
          {[1,2,3,4].map(i => <div key={i} className="w-64 h-48 bg-gray-100 rounded-xl animate-pulse shrink-0" />)}
        </div>
      </div>
    );
  }

  if (similar.length === 0) return null;

  const scroll = (dir) => {
    const el = document.getElementById('similar-scroll');
    if (!el) return;
    const amount = 300;
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
          <Car className="w-5 h-5 text-[#2563EB]" /> You May Also Like
        </h3>
        <div className="flex items-center gap-2">
          <button onClick={() => scroll('left')} className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => scroll('right')} className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div id="similar-scroll" className="flex gap-4 overflow-x-auto pb-4 scroll-smooth hide-scrollbar" style={{ scrollbarWidth: 'none' }}>
        {similar.map((car, i) => (
          <motion.div
            key={car._id}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className="shrink-0 w-64"
          >
            <Link to={`/cars/${car._id}`} className="block group">
              <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition">
                <div className="h-36 overflow-hidden">
                  <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/300x200'} alt={car.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                </div>
                <div className="p-3">
                  <h4 className="font-bold text-sm text-[#0F172A] truncate group-hover:text-[#2563EB] transition">{car.name}</h4>
                  <p className="text-xs text-gray-500">{car.brand} {car.model}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1">
                      {car.numReviews > 0 && (
                        <>
                          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          <span className="text-xs font-semibold">{car.averageRating}</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <MapPin className="w-3 h-3" /> {car.location?.split(',')[0]}
                    </div>
                    <span className="text-[#2563EB] font-bold text-sm">₹{car.pricePerDay}</span>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
