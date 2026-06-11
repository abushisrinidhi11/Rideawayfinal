import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ReviewSection from '../components/ReviewSection';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Star, Heart, MapPin, Shield, CheckCircle, XCircle, Clock, Calendar, Users, Fuel, Gauge, Palette, Zap, MessageSquare, Navigation } from 'lucide-react';
import MapDisplay from '../components/MapDisplay';
import SimilarVehicles from '../components/SimilarVehicles';
import LocationSearch from '../components/LocationSearch';
import AvailabilityCalendar from '../components/AvailabilityCalendar';
import CompareButton from '../components/CompareButton';

const CarDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingForm, setBookingForm] = useState({
    pickupLocation: '', pickupDate: '', returnDate: ''
  });
  const [inWishlist, setInWishlist] = useState(false);
  const [selectedDates, setSelectedDates] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [numReviews, setNumReviews] = useState(0);
  const [notFound, setNotFound] = useState(false);
  const [userLocation, setUserLocation] = useState(null);

  // Get user's current location for distance calculation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  const haversine = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const distanceKm = (() => {
    if (!userLocation || !car?.coordinates?.lat || !car?.coordinates?.lng) return null;
    return haversine(userLocation.lat, userLocation.lng, car.coordinates.lat, car.coordinates.lng).toFixed(1);
  })();

  useEffect(() => {
    api.get(`/cars/${id}`)
      .then((res) => { setCar(res.data); setLoading(false); })
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
        setLoading(false);
      });
    api.get(`/reviews/car/${id}`).then((res) => { setAvgRating(res.data.averageRating); setNumReviews(res.data.reviews.length); }).catch(() => {});
    if (user) {
      api.get(`/wishlist/check/${id}`).then(r => setInWishlist(r.data.isInWishlist)).catch(() => {});
      api.post(`/recommendations/track/view/${id}`).catch(() => {});
    }
  }, [id, user]);

  const toggleWishlist = async () => {
    if (!user) { toast.error('Login to save to wishlist'); navigate('/login'); return; }
    try {
      if (inWishlist) {
        await api.delete(`/wishlist/${id}`);
        setInWishlist(false);
        toast.success('Removed from wishlist');
      } else {
        await api.post(`/wishlist/${id}`);
        setInWishlist(true);
        toast.success('Added to wishlist');
        // Track for AI recommendations (fire-and-forget)
        api.post(`/recommendations/track/wishlist/${id}`).catch(() => {});
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Wishlist action failed');
    }
  };

  const contactOwner = async () => {
    if (!user) { toast.error('Login to contact owner'); navigate('/login'); return; }
    try {
      const res = await api.get(`/chats/vehicle/${id}`);
      if (res.data.success) {
        navigate(`/chat/${res.data.chat._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to open chat');
    }
  };

  const handleBookingChange = (e) => setBookingForm({ ...bookingForm, [e.target.name]: e.target.value });

  const handleDateSelect = (date) => {
    setSelectedDates(prev => {
      const dateStr = date.toISOString();
      if (prev.includes(dateStr)) {
        return prev.filter(d => d !== dateStr);
      } else {
        return [...prev, dateStr].sort();
      }
    });
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    if (!bookingForm.pickupLocation || !bookingForm.pickupDate || !bookingForm.returnDate) {
      toast.error('Please fill all booking fields'); return;
    }
    try {
      const res = await api.post('/bookings', {
        car: id, pickupLocation: bookingForm.pickupLocation,
        pickupDate: bookingForm.pickupDate, returnDate: bookingForm.returnDate
      });
      await api.post('/recommendations/track/booking', {
        carId: id, bookingId: res.data._id, amount: res.data.totalAmount
      }).catch(() => {});
      toast.success('Booking request sent! Awaiting owner approval.');
      navigate(`/bookings/${res.data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed. Please try again.');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-64" />
        <div className="h-64 bg-gray-200 rounded w-full max-w-2xl" />
      </div>
    </div>
  );
  if (notFound || !car) return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
      <div className="text-center p-8">
        <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#0F172A] mb-2">Vehicle Not Found</h2>
        <p className="text-gray-500 mb-6">This vehicle may have been removed or is no longer available.</p>
        <button onClick={() => navigate('/cars')} className="bg-[#2563EB] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition">
          Browse Vehicles
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid lg:grid-cols-3 gap-8">
          {/* Left: Images + Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 mb-6">
              <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/800x450'} alt={car.name} className="w-full h-80 md:h-96 object-cover" />
            </div>
            {car.images?.length > 1 && (
              <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {car.images.map((img, idx) => (
                  <img key={idx} src={img.url || img} alt="" className="w-20 h-20 object-cover rounded-lg cursor-pointer border-2 border-transparent hover:border-[#2563EB] transition" />
                ))}
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-[#0F172A] mb-1">{car.name}</h1>
                  <p className="text-gray-500">{car.brand} {car.model} • {car.year}</p>
                </div>
                <div className="flex items-center gap-2">
                  {numReviews > 0 ? (
                    <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1.5 rounded-lg">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold text-sm">{avgRating}</span>
                      <span className="text-xs text-gray-500">({numReviews})</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 bg-gray-50 px-3 py-1.5 rounded-lg">
                      <Star className="w-4 h-4 text-gray-300" />
                      <span className="text-xs text-gray-400">No reviews</span>
                    </div>
                  )}
                  <button onClick={contactOwner} title="Contact Owner" className="w-9 h-9 rounded-lg border flex items-center justify-center hover:bg-blue-50 transition">
                    <MessageSquare className="w-5 h-5 text-[#2563EB]" />
                  </button>
                  <CompareButton car={car} className="!px-2 !py-1.5 !rounded-lg" />
                  <button onClick={toggleWishlist} className="w-9 h-9 rounded-lg border flex items-center justify-center hover:bg-red-50 transition">
                    <Heart className={`w-5 h-5 ${inWishlist ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {[
                  { label: 'Fuel', value: car.fuelType, icon: Fuel },
                  { label: 'Transmission', value: car.transmission, icon: Zap },
                  { label: 'Seats', value: `${car.seats} Seats`, icon: Users },
                  { label: 'Location', value: car.location, icon: MapPin },
                  ...(distanceKm ? [{ label: 'Distance', value: `${distanceKm} km away`, icon: Navigation, highlight: true }] : []),
                ].map((item, i) => (
                  <div key={i} className={`p-3 rounded-xl ${item.highlight ? 'bg-emerald-50 border border-emerald-100' : 'bg-[#F8FAFC] dark:bg-gray-800'}`}>
                    <span className={`text-xs flex items-center gap-1 ${item.highlight ? 'text-emerald-600 font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
                      {item.icon && <item.icon className={`w-3 h-3 ${item.highlight ? 'text-emerald-500' : ''}`} />}
                      {item.label}
                    </span>
                    <p className={`font-semibold text-sm mt-0.5 ${item.highlight ? 'text-emerald-700' : 'text-[#0F172A] dark:text-white'}`}>{item.value}</p>
                  </div>
                ))}
              </div>

              {/* Specifications Card */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6">
                <h3 className="font-bold text-[#0F172A] dark:text-white mb-4 flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-blue-600" /> Specifications
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Vehicle Type</p>
                    <p className="font-semibold text-[#0F172A] dark:text-white mt-1">{car.vehicleType}</p>
                  </div>
                  {car.mileage && (
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Mileage</p>
                      <p className="font-semibold text-[#0F172A] dark:text-white mt-1">{car.mileage} km/l</p>
                    </div>
                  )}
                  {car.engineCapacity && (
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Engine</p>
                      <p className="font-semibold text-[#0F172A] dark:text-white mt-1">{car.engineCapacity} CC</p>
                    </div>
                  )}
                  {car.color && (
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1">
                        <Palette className="w-3 h-3" /> Color
                      </p>
                      <p className="font-semibold text-[#0F172A] dark:text-white mt-1">{car.color}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Features Section */}
              {car.features && car.features.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6">
                  <h3 className="font-bold text-[#0F172A] dark:text-white mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-blue-600" /> Features & Amenities
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {car.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
                      </div>
                    ))}
                  </div>
                  {car.customFeatures && car.customFeatures.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Custom Features</p>
                      <div className="flex flex-wrap gap-2">
                        {car.customFeatures.map((feature, idx) => (
                          <span key={idx} className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full">
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Document Verification Section */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6">
                <h3 className="font-bold text-[#0F172A] dark:text-white mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-600" /> Document Verification
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* RC Status */}
                  <div className={`p-4 rounded-lg border ${car.rcExpiryDate && new Date(car.rcExpiryDate) > new Date() ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      {car.rcExpiryDate && new Date(car.rcExpiryDate) > new Date() ? (
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-gray-400" />
                      )}
                      <span className="font-medium text-[#0F172A] dark:text-white">RC Book</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {car.rcExpiryDate ? (new Date(car.rcExpiryDate) > new Date() ? 'Valid' : 'Expired') : 'Not Provided'}
                      {car.rcExpiryDate && ` • Exp: ${new Date(car.rcExpiryDate).toLocaleDateString()}`}
                    </p>
                  </div>

                  {/* Insurance Status */}
                  <div className={`p-4 rounded-lg border ${car.insuranceStatus === 'Valid' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : car.insuranceStatus === 'Expired' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      {car.insuranceStatus === 'Valid' ? (
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : car.insuranceStatus === 'Expired' ? (
                        <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                      ) : (
                        <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                      )}
                      <span className="font-medium text-[#0F172A] dark:text-white">Insurance</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {car.insuranceStatus}
                      {car.insuranceExpiryDate && ` • Exp: ${new Date(car.insuranceExpiryDate).toLocaleDateString()}`}
                    </p>
                  </div>

                  {/* PUC Status */}
                  <div className={`p-4 rounded-lg border ${car.pucStatus === 'Valid' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : car.pucStatus === 'Expired' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      {car.pucStatus === 'Valid' ? (
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : car.pucStatus === 'Expired' ? (
                        <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                      ) : (
                        <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                      )}
                      <span className="font-medium text-[#0F172A] dark:text-white">PUC</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {car.pucStatus}
                      {car.pucExpiryDate && ` • Exp: ${new Date(car.pucExpiryDate).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Availability Section */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6">
                <h3 className="font-bold text-[#0F172A] dark:text-white mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" /> Availability
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Min Duration</p>
                    <p className="font-semibold text-[#0F172A] dark:text-white mt-1">{car.minRentalDuration || 1} days</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Max Duration</p>
                    <p className="font-semibold text-[#0F172A] dark:text-white mt-1">{car.maxRentalDuration || 30} days</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Advance Booking</p>
                    <p className="font-semibold text-[#0F172A] dark:text-white mt-1">{car.advanceBookingWindow || 90} days</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Instant Booking</p>
                    <p className="font-semibold text-[#0F172A] dark:text-white mt-1">{car.instantBooking ? 'Yes' : 'No'}</p>
                  </div>
                </div>
                <AvailabilityCalendar
                  vehicleId={id}
                  minRentalDuration={car.minRentalDuration}
                  maxRentalDuration={car.maxRentalDuration}
                  blackoutDates={car.blackoutDates}
                  onDateSelect={handleDateSelect}
                  selectedDates={selectedDates}
                />
              </div>

              <h3 className="font-bold text-[#0F172A] mb-2">About this vehicle</h3>
              <p className="text-gray-600 leading-relaxed">{car.description}</p>
            </div>

            {car.coordinates?.lat && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                <h3 className="font-bold text-[#0F172A] mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#2563EB]" /> Vehicle Location
                </h3>
                <div className="h-64 md:h-80">
                  <MapDisplay
                    center={[car.coordinates.lat, car.coordinates.lng]}
                    zoom={14}
                    markers={[{ lat: car.coordinates.lat, lng: car.coordinates.lng, popup: car.location }]}
                  />
                </div>
              </div>
            )}

            <ReviewSection carId={id} />
            <SimilarVehicles carId={id} />
          </div>

          {/* Right: Sticky Booking */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-extrabold text-[#0F172A]">₹{car.pricePerDay}</span>
                  <span className="text-gray-500">/day</span>
                </div>

                <form onSubmit={handleBooking} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Pickup Location</label>
                    <LocationSearch
                      placeholder="Enter location"
                      defaultValue={bookingForm.pickupLocation}
                      onSelect={(place) => setBookingForm({ ...bookingForm, pickupLocation: place.address })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Pickup Date</label>
                      <input type="date" name="pickupDate" value={bookingForm.pickupDate} onChange={handleBookingChange} required className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Return Date</label>
                      <input type="date" name="returnDate" value={bookingForm.returnDate} onChange={handleBookingChange} required className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-sm" />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-[#2563EB] text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition">Request Booking</button>
                </form>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CarDetail;
