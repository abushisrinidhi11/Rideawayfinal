import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, MapPin, Star, Fuel, Settings2, X, Sparkles } from 'lucide-react';
import LocationSearch from '../components/LocationSearch';
import SmartSearch from '../components/SmartSearch';
import CompareButton from '../components/CompareButton';

const Cars = () => {
  const [searchParams] = useSearchParams();
  const [cars, setCars] = useState([]);
  const [filters, setFilters] = useState({
    brand: '', location: searchParams.get('location') || '', minPrice: '', maxPrice: '',
    fuelType: '', transmission: '', minSeats: '', vehicleType: '', mileage: '', color: '',
    year: '', minYear: '', maxYear: '', features: '', available: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState('newest');
  const [geo, setGeo] = useState({ lat: '', lng: '', radius: 50 });
  const [loading, setLoading] = useState(true);
  const [smartSearch, setSmartSearch] = useState('');
  const [aiResults, setAiResults] = useState(false);

  const fetchCars = async () => {
    setLoading(true);
    try {
      if (smartSearch) {
        const res = await api.get('/recommendations', { params: { search: smartSearch, limit: 20 } });
        setCars(res.data);
        setAiResults(true);
      } else {
        const params = { sort };
        Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
        if (geo.lat && geo.lng) { params.lat = geo.lat; params.lng = geo.lng; params.radiusKm = geo.radius; }
        const res = await api.get('/cars', { params });
        setCars(res.data);
        setAiResults(false);
      }
    } catch (err) {
      // silently handle
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    // Auto-fetch when filter changes
    setTimeout(() => fetchCars(), 100);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCars();
  };

  const handleSmartSearch = (query) => {
    setSmartSearch(query);
    setFilters({ brand: '', location: '', minPrice: '', maxPrice: '', fuelType: '', transmission: '', minSeats: '', vehicleType: '', mileage: '', color: '', year: '', minYear: '', maxYear: '', features: '', available: '' });
    setTimeout(() => fetchCars(), 0);
  };

  const clearFilters = () => {
    setFilters({ brand: '', location: '', minPrice: '', maxPrice: '', fuelType: '', transmission: '', minSeats: '', vehicleType: '', mileage: '', color: '', year: '', minYear: '', maxYear: '', features: '', available: '' });
    setGeo({ lat: '', lng: '', radius: 50 });
    fetchCars();
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '') || (geo.lat && geo.lng);

  const haversine = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const getDistance = (car) => {
    if (!geo.lat || !geo.lng || !car.coordinates?.lat || !car.coordinates?.lng) return null;
    return haversine(Number(geo.lat), Number(geo.lng), car.coordinates.lat, car.coordinates.lng).toFixed(1);
  };

  // Sort cars by distance when location search is active
  const sortedCars = (() => {
    if (!geo.lat || !geo.lng) return cars;
    return [...cars].sort((a, b) => {
      const da = getDistance(a);
      const db = getDistance(b);
      if (!da) return 1;
      if (!db) return -1;
      return Number(da) - Number(db);
    });
  })();

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-[#0F172A]">Browse Vehicles</h2>
            <div className="flex items-center gap-3">
              <select value={sort} onChange={(e) => { setSort(e.target.value); fetchCars(); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]">
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
              </select>
              <button onClick={() => setShowFilters(!showFilters)} className="md:hidden flex items-center gap-2 text-sm font-medium text-[#2563EB]">
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </button>
            </div>
          </div>

          {/* AI Smart Search */}
          <div className="mb-4">
            <SmartSearch onSearch={handleSmartSearch} defaultValue={smartSearch} />
          </div>
          {aiResults && (
            <div className="flex items-center gap-2 mb-3 px-1">
              <Sparkles className="w-4 h-4 text-violet-500" />
              <span className="text-xs font-medium text-violet-700 bg-violet-50 px-2 py-1 rounded-lg">AI-enhanced results for &quot;{smartSearch}&quot;</span>
              <button onClick={() => { setSmartSearch(''); setAiResults(false); fetchCars(); }} className="text-xs text-gray-500 hover:text-gray-700 underline ml-2">Clear</button>
            </div>
          )}

          {/* Top Search Bar */}
          <form onSubmit={handleSearch} className="flex gap-3 flex-wrap items-end">
            <div className="flex-1 min-w-[280px]">
              <LocationSearch
                defaultValue={filters.location}
                onSelect={(place) => {
                  setFilters({ ...filters, location: place.address });
                  setGeo({ ...geo, lat: place.lat || '', lng: place.lng || '' });
                  // Trigger search when location is selected
                  setTimeout(() => fetchCars(), 100);
                }}
              />
            </div>
            <div className="w-40">
              <label className="text-xs text-gray-500 block mb-1">Radius: {geo.radius}km</label>
              <input type="range" min="5" max="200" value={geo.radius}
                onChange={(e) => {
                  setGeo({ ...geo, radius: Number(e.target.value) });
                  // Trigger search when radius changes
                  setTimeout(() => fetchCars(), 100);
                }}
                className="w-full" />
            </div>
            <div className="w-28">
              <input type="number" name="minPrice" placeholder="Min $" value={filters.minPrice} onChange={handleFilterChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-sm" />
            </div>
            <div className="w-28">
              <input type="number" name="maxPrice" placeholder="Max $" value={filters.maxPrice} onChange={handleFilterChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-sm" />
            </div>
            <button type="submit" className="bg-[#2563EB] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition flex items-center gap-2 text-sm">
              <Search className="w-4 h-4" /> Search
            </button>
            {hasActiveFilters && (
              <button type="button" onClick={clearFilters} className="text-red-500 text-sm font-medium flex items-center gap-1 hover:underline">
                <X className="w-4 h-4" /> Clear
              </button>
            )}
          </form>

          {/* Advanced Filters */}
          <div className={`${showFilters ? 'block' : 'hidden'} md:flex mt-4 gap-3 flex-wrap`}>
            <select name="brand" value={filters.brand} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]">
              <option value="">All Brands</option>
              <option value="Toyota">Toyota</option>
              <option value="Honda">Honda</option>
              <option value="BMW">BMW</option>
              <option value="Mercedes">Mercedes</option>
              <option value="Tesla">Tesla</option>
              <option value="Hyundai">Hyundai</option>
              <option value="Kia">Kia</option>
              <option value="Ford">Ford</option>
              <option value="Chevrolet">Chevrolet</option>
            </select>
            <select name="vehicleType" value={filters.vehicleType} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]">
              <option value="">All Types</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Luxury">Luxury</option>
              <option value="Sports">Sports</option>
              <option value="Convertible">Convertible</option>
              <option value="Pickup Truck">Pickup Truck</option>
              <option value="Van">Van</option>
              <option value="EV">EV</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Motorcycle">Motorcycle</option>
            </select>
            <select name="fuelType" value={filters.fuelType} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]">
              <option value="">All Fuel Types</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Electric">Electric</option>
              <option value="Hybrid">Hybrid</option>
              <option value="CNG">CNG</option>
              <option value="Gasoline">Gasoline</option>
            </select>
            <select name="transmission" value={filters.transmission} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]">
              <option value="">All Transmissions</option>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
            </select>
            <select name="minSeats" value={filters.minSeats} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]">
              <option value="">Any Seats</option>
              <option value="2">2+ Seats</option>
              <option value="4">4+ Seats</option>
              <option value="5">5+ Seats</option>
              <option value="7">7+ Seats</option>
            </select>
            <select name="available" value={filters.available} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]">
              <option value="">Availability</option>
              <option value="true">Available Only</option>
              <option value="false">Unavailable</option>
            </select>
            <input type="number" name="mileage" placeholder="Min Mileage" value={filters.mileage} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] w-32" />
            <input type="text" name="color" placeholder="Color" value={filters.color} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] w-28" />
            <input type="number" name="minYear" placeholder="Min Year" value={filters.minYear} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] w-28" />
            <input type="number" name="maxYear" placeholder="Max Year" value={filters.maxYear} onChange={handleFilterChange} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] w-28" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-8 bg-gray-200 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : cars.length === 0 ? (
          <div className="text-center py-16">
            <Settings2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-lg">No vehicles found matching your criteria.</p>
            {geo.lat && geo.lng && (
              <p className="text-gray-400 text-sm mt-2">Try increasing the radius or searching a different location.</p>
            )}
            <button onClick={clearFilters} className="mt-3 text-[#2563EB] font-medium hover:underline">Clear all filters</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedCars.map((car, i) => (
              <motion.div key={car._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 4) * 0.08 }}>
                <Link to={`/cars/${car._id}`} className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition border border-gray-100">
                  <div className="relative h-48 overflow-hidden">
                    <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/400x250'} alt={car.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                      {car.numReviews > 0 && (
                        <div className="bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1 text-sm font-semibold">
                          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" /> {car.averageRating}
                        </div>
                      )}
                      <CompareButton car={car} />
                    </div>
                    {geo.lat && geo.lng && getDistance(car) && (
                      <div className="absolute top-3 left-3 bg-emerald-500/90 backdrop-blur-sm rounded-lg px-2 py-1 text-white text-xs font-semibold">
                        {getDistance(car)} km
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-[#0F172A] mb-1">{car.name}</h3>
                    <p className="text-sm text-gray-500 mb-3">{car.brand} {car.model} • {car.year}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                      <span className="bg-gray-100 px-2 py-0.5 rounded flex items-center gap-1"><Fuel className="w-3 h-3" /> {car.fuelType}</span>
                      <span className="bg-gray-100 px-2 py-0.5 rounded">{car.transmission}</span>
                      <span className="bg-gray-100 px-2 py-0.5 rounded">{car.seats} Seats</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#2563EB] font-bold text-lg">₹{car.pricePerDay}<span className="text-sm text-gray-400 font-normal">/day</span></span>
                      <span className="text-xs text-gray-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> {car.location}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Cars;
