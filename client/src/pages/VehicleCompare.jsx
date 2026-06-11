import { useCompare } from '../context/CompareContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X, Star, Fuel, Settings, MapPin, ChevronRight, Check, XCircle, Scale } from 'lucide-react';

const featureRows = [
  { key: 'pricePerDay', label: 'Price / Day', format: (v) => `₹${v}`, best: 'min' },
  { key: 'vehicleType', label: 'Vehicle Type', format: (v) => v || '-' },
  { key: 'seats', label: 'Seats', format: (v) => v || '-', best: 'max' },
  { key: 'mileage', label: 'Mileage', format: (v) => v ? `${v} km/l` : '-', best: 'max' },
  { key: 'transmission', label: 'Transmission', format: (v) => v || '-' },
  { key: 'fuelType', label: 'Fuel Type', format: (v) => v || '-' },
  { key: 'averageRating', label: 'Rating', format: (v) => v ? `${v} ★` : 'No rating', best: 'max' },
  { key: 'location', label: 'Location', format: (v) => v || '-' },
  { key: 'year', label: 'Year', format: (v) => v || '-', best: 'max' },
];

function getBestValue(cars, key, type) {
  const values = cars.map(c => Number(c[key])).filter(v => !isNaN(v) && v !== 0);
  if (!values.length) return null;
  if (type === 'min') return Math.min(...values);
  if (type === 'max') return Math.max(...values);
  return null;
}

export default function VehicleCompare() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();

  if (compareList.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <Scale className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-[#0F172A] mb-2">No vehicles to compare</h2>
          <p className="text-gray-500 mb-4">Browse vehicles and add them to compare.</p>
          <Link to="/cars" className="bg-[#2563EB] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
            Browse Vehicles
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#0F172A]">Compare Vehicles</h1>
          <div className="flex gap-2">
            <Link to="/cars" className="px-4 py-2 rounded-lg border text-sm font-medium hover:bg-gray-50 transition">
              Back to Vehicles
            </Link>
            <button onClick={clearCompare} className="px-4 py-2 rounded-lg border text-red-500 text-sm font-medium hover:bg-red-50 transition">
              Clear All
            </button>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-4 py-3 font-medium text-gray-600 bg-gray-50 w-40">Feature</th>
                {compareList.map(car => (
                  <th key={car._id} className="text-left px-4 py-3 bg-gray-50 min-w-[200px]">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-[#0F172A]">{car.name}</p>
                        <p className="text-xs text-gray-500">{car.brand} {car.model}</p>
                      </div>
                      <button onClick={() => removeFromCompare(car._id)} className="text-gray-400 hover:text-red-500">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Image Row */}
              <tr className="border-b border-gray-100">
                <td className="px-4 py-3 text-gray-500 font-medium bg-gray-50/50">Image</td>
                {compareList.map(car => (
                  <td key={car._id} className="px-4 py-3">
                    <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/300x180'} alt="" className="w-full h-32 object-cover rounded-xl" />
                  </td>
                ))}
              </tr>
              {featureRows.map(row => {
                const best = row.best ? getBestValue(compareList, row.key, row.best) : null;
                return (
                  <tr key={row.key} className="border-b border-gray-50">
                    <td className="px-4 py-3 text-gray-500 font-medium bg-gray-50/50">{row.label}</td>
                    {compareList.map(car => {
                      const val = car[row.key];
                      const isBest = row.best && best !== null && Number(val) === best && val !== undefined && val !== 0;
                      return (
                        <td key={car._id} className={`px-4 py-3 ${isBest ? 'bg-green-50/60 font-semibold text-green-800' : 'text-gray-700'}`}>
                          <div className="flex items-center gap-1">
                            {isBest && <Check className="w-3.5 h-3.5 text-green-600" />}
                            {row.format(val)}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {/* Features row */}
              <tr>
                <td className="px-4 py-3 text-gray-500 font-medium bg-gray-50/50">Features</td>
                {compareList.map(car => (
                  <td key={car._id} className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {(car.features || []).slice(0, 6).map((f, i) => (
                        <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{f}</span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              {/* Action row */}
              <tr>
                <td className="px-4 py-3 bg-gray-50/50"></td>
                {compareList.map(car => (
                  <td key={car._id} className="px-4 py-3">
                    <Link to={`/cars/${car._id}`} className="bg-[#2563EB] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition inline-flex items-center gap-1">
                      View Details <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-6">
          {compareList.map(car => (
            <motion.div key={car._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="relative">
                <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/300x180'} alt="" className="w-full h-48 object-cover" />
                <button onClick={() => removeFromCompare(car._id)} className="absolute top-2 right-2 bg-white rounded-full p-1 shadow">
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-[#0F172A] text-lg">{car.name}</h3>
                <p className="text-sm text-gray-500 mb-4">{car.brand} {car.model}</p>
                <div className="space-y-3">
                  {featureRows.map(row => (
                    <div key={row.key} className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">{row.label}</span>
                      <span className="font-medium text-[#0F172A]">{row.format(car[row.key])}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Link to={`/cars/${car._id}`} className="block w-full text-center bg-[#2563EB] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
                    View Details
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
