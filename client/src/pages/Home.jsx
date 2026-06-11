import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Calendar, Search, Shield, CreditCard, Headphones, Car, Star, ChevronRight, ChevronDown, Quote, Sparkles, Zap } from 'lucide-react';
import RecommendationCard from '../components/RecommendationCard';
import TrendingSection from '../components/TrendingSection';
import FloatingOrbs from '../components/FloatingOrbs';
import LocationSearch from '../components/LocationSearch';
import GlowCard from '../components/GlowCard';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import { useAuth } from '../context/AuthContext';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.12, duration: 0.5 } })
};

const whyChoose = [
  { icon: Shield, title: 'Verified Owners', desc: 'Every vehicle owner is thoroughly vetted and verified for your safety.' },
  { icon: CreditCard, title: 'Secure Payments', desc: 'Your transactions are protected with industry-standard encryption.' },
  { icon: Shield, title: 'Insurance Protection', desc: 'Comprehensive coverage options available on every booking.' },
  { icon: Headphones, title: '24/7 Support', desc: 'Our team is always here to help, anytime you need us.' },
];

const howItWorks = [
  { step: '01', title: 'Search Vehicle', desc: 'Find the perfect vehicle for your needs from our curated fleet.' },
  { step: '02', title: 'Book Vehicle', desc: 'Select your dates, review details, and confirm your booking.' },
  { step: '03', title: 'Pickup Vehicle', desc: 'Meet the owner, inspect the vehicle, and start your journey.' },
  { step: '04', title: 'Enjoy Ride', desc: 'Drive with confidence knowing you are fully covered and supported.' },
];

const testimonials = []; // fetched from backend

function FaqItem({ faq, index }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
      >
        <span className="font-medium text-[#0F172A] text-sm">{faq.q}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-4 text-sm text-gray-500 leading-relaxed">{faq.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = useState({ location: '', pickupDate: '', returnDate: '' });
  const [popularCars, setPopularCars] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [recLoading, setRecLoading] = useState(true);

  useEffect(() => {
    api.get('/cars?limit=4').then((res) => setPopularCars(res.data.slice(0, 4))).catch(() => setPopularCars([]));
    api.get('/reviews/recent?limit=6').then((res) => setRecentReviews(res.data)).catch(() => setRecentReviews([]));
    if (user) {
      api.get('/recommendations?limit=8')
        .then(res => { setRecommendations(res.data); setRecLoading(false); })
        .catch(() => setRecLoading(false));
    } else {
      setRecLoading(false);
    }
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.location) params.set('location', search.location);
    if (search.pickupDate) params.set('pickupDate', search.pickupDate);
    if (search.returnDate) params.set('returnDate', search.returnDate);
    navigate(`/cars?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Hero */}
      <div className="relative bg-[#0F172A] text-white overflow-hidden min-h-[85vh] flex items-center">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1920')] bg-cover bg-center" />
        <FloatingOrbs />
        <div className="relative max-w-6xl mx-auto px-4 pt-24 pb-32 md:pt-28 md:pb-40 text-center w-full">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 rounded-full px-4 py-1.5 mb-6"
          >
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-xs font-medium text-gray-300">Trusted by 10,000+ renters</span>
          </motion.div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-6 tracking-tight leading-tight">
            <TextReveal text="Find Your Perfect" delay={0.2} className="text-white" />
            <br />
            <TextReveal text="Ride" delay={0.5} className="bg-clip-text text-transparent bg-gradient-to-r from-[#2563EB] to-[#8B5CF6]" />
          </h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.6 }} className="text-lg md:text-xl mb-10 max-w-2xl mx-auto text-gray-400">
            Thousands of verified vehicles. Transparent pricing. Instant booking.
          </motion.p>

          {/* Search Box */}
          <motion.form onSubmit={handleSearch} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0, duration: 0.6 }} className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl shadow-blue-900/20 max-w-4xl mx-auto flex flex-col md:flex-row gap-3 items-center border border-white/20">
            <div className="flex-1 w-full">
              <LocationSearch
                placeholder="Where to?"
                defaultValue={search.location}
                onSelect={(place) => setSearch({ ...search, location: place.address })}
              />
            </div>
            <div className="flex-1 w-full flex items-center gap-2 bg-gray-50/80 rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-[#2563EB]/20 transition">
              <Calendar className="w-5 h-5 text-[#2563EB] shrink-0" />
              <input type="date" value={search.pickupDate} onChange={(e) => setSearch({ ...search, pickupDate: e.target.value })} className="bg-transparent w-full outline-none text-[#0F172A]" />
            </div>
            <div className="flex-1 w-full flex items-center gap-2 bg-gray-50/80 rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-[#2563EB]/20 transition">
              <Calendar className="w-5 h-5 text-[#2563EB] shrink-0" />
              <input type="date" value={search.returnDate} onChange={(e) => setSearch({ ...search, returnDate: e.target.value })} className="bg-transparent w-full outline-none text-[#0F172A]" />
            </div>
            <MagneticButton
              strength={0.2}
              className="w-full md:w-auto bg-gradient-to-r from-[#2563EB] to-[#8B5CF6] hover:shadow-lg hover:shadow-blue-500/25 text-white px-8 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-300"
            >
              <Search className="w-5 h-5" /> Search
            </MagneticButton>
          </motion.form>

          {/* Quick stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3, duration: 0.6 }}
            className="flex items-center justify-center gap-8 mt-10 text-sm"
          >
            {[
              { label: 'Vehicles', value: '2,500+' },
              { label: 'Cities', value: '150+' },
              { label: 'Happy Renters', value: '50K+' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-xl md:text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Popular Vehicles */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-[#0F172A] dark:text-white">Popular Vehicles</h2>
          <Link to="/cars" className="text-[#2563EB] font-medium flex items-center gap-1 hover:underline">View All <ChevronRight className="w-4 h-4" /></Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularCars.map((car, i) => (
            <motion.div key={car._id} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <GlowCard className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-500 border border-gray-100/80">
                <Link to={`/cars/${car._id}`}>
                  <div className="relative h-48 overflow-hidden">
                    <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/400x250'} alt={car.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    {car.numReviews > 0 && (
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1 text-sm font-semibold shadow-sm">
                        <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" /> {car.averageRating}
                      </div>
                    )}
                  </div>
                  <div className="p-4 relative z-20">
                    <h3 className="font-bold text-[#0F172A] dark:text-white mb-1 group-hover:text-[#2563EB] transition-colors">{car.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{car.brand} {car.model} • {car.year}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-3">
                      <span className="bg-gray-100/80 dark:bg-gray-700/60 px-2.5 py-1 rounded-full">{car.fuelType}</span>
                      <span className="bg-gray-100/80 dark:bg-gray-700/60 px-2.5 py-1 rounded-full">{car.transmission}</span>
                      <span className="bg-gray-100/80 dark:bg-gray-700/60 px-2.5 py-1 rounded-full">{car.seats} Seats</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#2563EB] font-bold text-lg">₹{car.pricePerDay}<span className="text-sm text-gray-400 font-normal">/day</span></span>
                      <span className="text-xs text-gray-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> {car.location}</span>
                    </div>
                  </div>
                </Link>
              </GlowCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* AI Recommended For You */}
      {user && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-200">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-[#0F172A]">Recommended For You</h2>
                <p className="text-xs text-gray-500">Vehicles selected based on your preferences and activity</p>
              </div>
            </div>
            <Link to="/cars" className="text-sm text-[#2563EB] font-medium flex items-center gap-1 hover:underline">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {recLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-72 bg-gray-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : recommendations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <Car className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <h3 className="font-bold text-[#0F172A] mb-1">Discover Vehicles You May Love</h3>
              <p className="text-sm text-gray-500 mb-4">Browse vehicles and book your first ride to get personalized recommendations.</p>
              <Link to="/cars" className="inline-flex items-center gap-2 bg-[#2563EB] text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition">
                Browse Vehicles <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendations.slice(0, 4).map((car, i) => (
                <RecommendationCard key={car._id} car={car} index={i} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Trending */}
      <TrendingSection />

      {/* Why Choose */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs font-semibold text-[#2563EB] uppercase tracking-widest mb-3 block">Why RideAway</span>
            <h2 className="text-2xl md:text-4xl font-bold text-[#0F172A]">Built for Every Journey</h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyChoose.map((item, i) => (
              <GlowCard key={i} className="text-center p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-gray-100/80 shadow-sm hover:shadow-lg transition-shadow duration-500">
                <motion.div
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-inner">
                    <item.icon className="w-7 h-7 text-[#2563EB]" />
                  </div>
                  <h3 className="font-bold text-[#0F172A] mb-3 text-lg">{item.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                </motion.div>
              </GlowCard>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <span className="text-xs font-semibold text-[#2563EB] uppercase tracking-widest mb-3 block">Process</span>
          <h2 className="text-2xl md:text-4xl font-bold text-[#0F172A]">How It Works</h2>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connecting line */}
          <div className="hidden lg:block absolute top-12 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-[#2563EB]/20 via-[#8B5CF6]/20 to-[#2563EB]/20" />
          {howItWorks.map((item, i) => (
            <GlowCard key={i} className="bg-white rounded-3xl p-7 border border-gray-100/80 hover:shadow-lg transition-shadow duration-500 relative z-10">
              <motion.div custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center mb-5 shadow-lg shadow-blue-500/20">
                  <span className="text-white font-bold text-sm">{item.step}</span>
                </div>
                <h3 className="font-bold text-[#0F172A] text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
              </motion.div>
            </GlowCard>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-[#F8FAFC]">
        <div className="max-w-3xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <span className="text-xs font-semibold text-[#2563EB] uppercase tracking-widest mb-3 block">Support</span>
            <h2 className="text-2xl md:text-4xl font-bold text-[#0F172A]">Frequently Asked Questions</h2>
            <p className="text-gray-500 mt-2 text-sm">Everything you need to know about renting with RideAway</p>
          </motion.div>

          <div className="space-y-3">
            {[
              {
                q: 'How do I book a vehicle?',
                a: 'Browse vehicles, select your dates, and click "Request Booking". The owner will approve it, and you can complete payment. It\'s that simple!'
              },
              {
                q: 'What documents do I need?',
                a: 'A valid driver\'s license and a government-issued ID proof. Some owners may require additional documents depending on the vehicle type.'
              },
              {
                q: 'Can I cancel my booking?',
                a: 'Yes, you can cancel before the pickup time. Cancellation policies vary by owner — check the listing for specific terms.'
              },
              {
                q: 'Is insurance included?',
                a: 'Basic insurance is included with every booking. Additional coverage options are available during checkout for extra peace of mind.'
              },
              {
                q: 'How do I contact the vehicle owner?',
                a: 'Use our built-in private chat feature on any vehicle page. Click "Contact Owner" to start a conversation instantly.'
              },
              {
                q: 'What payment methods are accepted?',
                a: 'We accept UPI, credit/debit cards, net banking, and digital wallets via our secure Razorpay payment gateway.'
              }
            ].map((faq, i) => (
              <FaqItem key={i} faq={faq} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials — Real Reviews */}
      <section className="relative bg-[#0F172A] py-20 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs font-semibold text-[#2563EB] uppercase tracking-widest mb-3 block">Testimonials</span>
            <h2 className="text-2xl md:text-4xl font-bold text-white">What Our Users Say</h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {recentReviews.length === 0 ? (
              <div className="md:col-span-3 text-center text-gray-400 py-8">
                <p>No reviews yet. Be the first to review after your first ride!</p>
              </div>
            ) : (
              recentReviews.map((r, i) => (
                <GlowCard key={r._id} glowColor="rgba(37, 99, 235, 0.08)" className="bg-white/5 backdrop-blur-sm rounded-3xl p-7 border border-white/10 hover:border-white/20 transition-all duration-500">
                  <motion.div custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                    <Quote className="w-8 h-8 text-[#2563EB] mb-5" />
                    <p className="text-gray-300 mb-6 leading-relaxed italic">"{r.comment}"</p>
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, starIdx) => (
                        <Star key={starIdx} className={`w-3.5 h-3.5 ${starIdx < r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />
                      ))}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/20">
                        {r.user?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">{r.user?.name || 'User'}</p>
                        <p className="text-xs text-gray-500">{r.car?.name || ''}</p>
                      </div>
                    </div>
                  </motion.div>
                </GlowCard>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
