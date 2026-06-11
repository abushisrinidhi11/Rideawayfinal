import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Star, Send, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const ReviewSection = ({ carId }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchReviews(); }, [carId]);

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/car/${carId}`);
      setReviews(res.data.reviews);
      setAvgRating(res.data.averageRating);
    } catch (err) { /* ignore */ }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to review');
    try {
      await api.post('/reviews', { car: carId, rating, comment });
      toast.success('Review submitted');
      setComment(''); setRating(5); fetchReviews();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit review'); }
  };

  if (loading) return <div className="py-4 text-gray-500 flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Loading reviews...</div>;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare className="w-5 h-5 text-[#2563EB]" />
        <h3 className="text-xl font-bold text-[#0F172A]">Reviews</h3>
        {avgRating > 0 && (
          <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded-lg ml-2">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="text-sm font-bold text-[#0F172A]">{avgRating}</span>
            <span className="text-xs text-gray-500">/5</span>
          </div>
        )}
        <span className="text-sm text-gray-400 ml-1">({reviews.length})</span>
      </div>

      {user && (
        <form onSubmit={handleSubmit} className="bg-[#F8FAFC] p-4 rounded-xl mb-6">
          <div className="mb-3">
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">Your Rating</label>
            <div className="flex gap-1">
              {[1,2,3,4,5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} className="focus:outline-none transition hover:scale-110">
                  <Star className={`w-7 h-7 ${n <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
          </div>
          <div className="mb-3">
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write your review..." required
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] resize-none text-sm" rows={3} />
          </div>
          <button type="submit" className="bg-[#2563EB] text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm font-semibold">
            <Send className="w-4 h-4" /> Submit Review
          </button>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-sm">No reviews yet. Be the first to review!</div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r, i) => (
            <motion.div key={r._id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="border border-gray-100 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {r.user?.avatar ? <img src={r.user.avatar} alt="" className="w-6 h-6 rounded-full object-cover" /> :
                    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs text-[#2563EB] font-bold">{r.user?.name?.charAt(0)}</div>}
                  <span className="font-semibold text-sm text-[#0F172A]">{r.user?.name}</span>
                </div>
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map((n) => (
                    <Star key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">{r.comment}</p>
              <p className="text-xs text-gray-400 mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewSection;
