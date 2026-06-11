import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Heart, X, Car, MapPin, DollarSign } from 'lucide-react';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    api.get('/wishlist').then(res => { setItems(res.data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const remove = async (carId) => {
    try { await api.delete(`/wishlist/${carId}`); toast.success('Removed from wishlist'); fetch(); }
    catch { toast.error('Failed to remove'); }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-[#0F172A] mb-6">My Wishlist</h1>
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">{[1,2,3,4].map(i => <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse" />)}</div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <Heart className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">Your wishlist is empty.</p>
            <Link to="/cars" className="text-[#2563EB] font-medium hover:underline mt-2 inline-block">Browse vehicles</Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item, i) => (
              <motion.div key={item._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group">
                <div className="relative h-48">
                  <img src={item.car?.images?.[0]?.url || item.car?.images?.[0] || 'https://via.placeholder.com/400x250'} alt={item.car?.name} className="w-full h-full object-cover" />
                  <button onClick={() => remove(item.car._id)} className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 transition">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-[#0F172A] mb-1">{item.car?.name}</h3>
                  <p className="text-sm text-gray-500 mb-3">{item.car?.brand} {item.car?.model}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[#2563EB] font-bold">₹{item.car?.pricePerDay}<span className="text-sm text-gray-400 font-normal">/day</span></span>
                    <span className="text-xs text-gray-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> {item.car?.location}</span>
                  </div>
                  <Link to={`/cars/${item.car?._id}`} className="mt-3 block w-full bg-[#2563EB] text-white text-center py-2 rounded-lg font-medium hover:bg-blue-700 transition text-sm">Book Now</Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
