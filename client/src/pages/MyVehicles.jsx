import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Car, Calendar, DollarSign, Eye, Pause, Play } from 'lucide-react';

export default function MyVehicles() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCars = () => {
    api.get('/cars/my').then(res => { setCars(res.data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchCars(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this vehicle?')) return;
    try { await api.delete(`/cars/${id}`); toast.success('Vehicle deleted'); fetchCars(); }
    catch { toast.error('Delete failed'); }
  };

  const handleToggle = async (id) => {
    try { await api.patch(`/cars/${id}/toggle`); toast.success('Status updated'); fetchCars(); }
    catch { toast.error('Toggle failed'); }
  };

  const handlePause = async (id) => {
    try { 
      await api.patch(`/cars/${id}`, { isActive: false }); 
      toast.success('Listing paused'); 
      fetchCars(); 
    } catch { toast.error('Pause failed'); }
  };

  const handleActivate = async (id) => {
    try { 
      await api.patch(`/cars/${id}`, { isActive: true }); 
      toast.success('Listing activated'); 
      fetchCars(); 
    } catch { toast.error('Activate failed'); }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-[#0F172A]">My Vehicles</h1>
          <Link to="/owner/add-vehicle" className="bg-[#2563EB] text-white px-4 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Add Vehicle
          </Link>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse" />)}
          </div>
        ) : cars.length === 0 ? (
          <div className="text-center py-16">
            <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No vehicles listed yet.</p>
            <Link to="/owner/add-vehicle" className="text-[#2563EB] font-medium hover:underline mt-2 inline-block">Add your first vehicle</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car, i) => (
              <motion.div key={car._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="relative h-44">
                  <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/400x250'} alt={car.name} className="w-full h-full object-cover" />
                  <div className="absolute top-3 right-3 flex gap-2">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${car.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {car.available ? 'Available' : 'Unavailable'}
                    </span>
                    {!car.isActive && (
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                        Paused
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-[#0F172A] mb-1">{car.name}</h3>
                  <p className="text-sm text-gray-500 mb-3">{car.brand} {car.model} • {car.year} • {car.registrationNumber || 'No Reg'}</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[#2563EB] font-bold">₹{car.pricePerDay}<span className="text-sm text-gray-400 font-normal">/day</span></span>
                    <span className="text-xs text-gray-400">{car.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Bookings</span>
                    <span className="font-medium">-</span>
                    <span className="flex items-center gap-1 ml-2"><DollarSign className="w-3 h-3" /> Earnings</span>
                    <span className="font-medium">-</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleToggle(car._id)} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border hover:bg-gray-50 text-sm font-medium transition">
                      {car.available ? <ToggleRight className="w-4 h-4 text-green-600" /> : <ToggleLeft className="w-4 h-4 text-gray-400" />}
                      {car.available ? 'Active' : 'Inactive'}
                    </button>
                    <button onClick={() => navigate(`/cars/${car._id}`)} className="p-2 rounded-lg border hover:bg-gray-50 text-gray-500 transition" title="View">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button onClick={() => navigate(`/owner/edit-vehicle/${car._id}`)} className="p-2 rounded-lg border hover:bg-gray-50 text-gray-500 transition" title="Edit">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => car.isActive ? handlePause(car._id) : handleActivate(car._id)} className="p-2 rounded-lg border hover:bg-gray-50 text-gray-500 transition" title={car.isActive ? 'Pause Listing' : 'Activate Listing'}>
                      {car.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button onClick={() => handleDelete(car._id)} className="p-2 rounded-lg border hover:bg-red-50 text-red-500 transition" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
