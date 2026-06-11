import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { ArrowLeft, Upload, X, Save, Car, MapPin } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';
import MapDisplay from '../components/MapDisplay';
import LocationSearch from '../components/LocationSearch';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import Container from '../components/Container';

export default function AddVehicle() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', brand: '', model: '', year: '', registrationNumber: '',
    vehicleType: 'Sedan', pricePerDay: '', deposit: '', fuelType: 'Gasoline',
    transmission: 'Automatic', seats: '', location: '', description: '', images: [],
    coordinates: { lat: '', lng: '' }
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleMapClick = (lat, lng) => {
    setForm({ ...form, coordinates: { lat, lng } });
  };
  const handleLocationSelect = (place) => {
    setForm({ ...form, location: place.address, coordinates: { lat: place.lat, lng: place.lng } });
  };

  const handleImageUpload = (url) => setForm({ ...form, images: [...form.images, { url, category: 'Other', isCover: form.images.length === 0, order: form.images.length }] });
  const removeImage = (idx) => setForm({ ...form, images: form.images.filter((_, i) => i !== idx) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        year: Number(form.year),
        pricePerDay: Number(form.pricePerDay),
        deposit: Number(form.deposit) || 0,
        seats: Number(form.seats),
      };
      await api.post('/cars', payload);
      toast.success('Vehicle listed successfully!');
      navigate('/owner/vehicles');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add vehicle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <Container>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 mb-6 text-sm font-medium transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Car className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Add New Vehicle</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">List your vehicle and start earning</p>
            </div>
          </div>

          <Card variant="default" padding="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Vehicle Basic Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Basic Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    type="text"
                    name="name"
                    label="Vehicle Name"
                    placeholder="e.g. Toyota Camry"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    type="text"
                    name="registrationNumber"
                    label="Registration Number"
                    placeholder="e.g. ABC-1234"
                    value={form.registrationNumber}
                    onChange={handleChange}
                  />
                  <Input
                    type="text"
                    name="brand"
                    label="Brand"
                    placeholder="e.g. Toyota"
                    value={form.brand}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    type="text"
                    name="model"
                    label="Model"
                    placeholder="e.g. Camry"
                    value={form.model}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    type="number"
                    name="year"
                    label="Year"
                    placeholder="2024"
                    value={form.year}
                    onChange={handleChange}
                    required
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Vehicle Type</label>
                    <select
                      name="vehicleType"
                      value={form.vehicleType}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {['Sedan', 'SUV', 'Hatchback', 'Truck', 'Van', 'Luxury', 'Sports'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Pricing & Specs */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Pricing & Specifications</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    type="number"
                    name="pricePerDay"
                    label="Price Per Day ($)"
                    placeholder="50"
                    value={form.pricePerDay}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    type="number"
                    name="deposit"
                    label="Security Deposit ($)"
                    placeholder="200"
                    value={form.deposit}
                    onChange={handleChange}
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Fuel Type</label>
                    <select
                      name="fuelType"
                      value={form.fuelType}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {['Gasoline', 'Diesel', 'Electric', 'Hybrid'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Transmission</label>
                    <select
                      name="transmission"
                      value={form.transmission}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Automatic">Automatic</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>
                  <Input
                    type="number"
                    name="seats"
                    label="Seats"
                    placeholder="5"
                    value={form.seats}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Location */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Location</h3>
                <LocationSearch onSelect={handleLocationSelect} defaultValue={form.location} />
              </div>

              {/* Map */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-600" /> Pick Location on Map
                </h3>
                <div className="h-64 md:h-80 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                  <MapDisplay
                    center={form.coordinates.lat ? [form.coordinates.lat, form.coordinates.lng] : [20.5937, 78.9629]}
                    zoom={form.coordinates.lat ? 14 : 5}
                    onMapClick={handleMapClick}
                    markers={form.coordinates.lat ? [{ lat: form.coordinates.lat, lng: form.coordinates.lng, popup: form.location || 'Selected location' }] : []}
                  />
                </div>
                {form.coordinates.lat && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    📍 Lat: {form.coordinates.lat.toFixed(4)}, Lng: {form.coordinates.lng.toFixed(4)}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Additional Details</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Describe the vehicle condition, features, and any special notes..."
                    className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Vehicle Images</h3>
                <ImageUploader folder="/car-rental/cars" onUpload={handleImageUpload} />
                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {form.images.map((img, idx) => (
                      <div key={idx} className="relative group">
                        <img src={img} alt={`Vehicle ${idx + 1}`} className="w-24 h-24 object-cover rounded-lg shadow-sm" />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md transition opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full"
              >
                {!loading && <Save className="w-4 h-4" />}
                {loading ? 'Listing Vehicle...' : 'List Vehicle'}
              </Button>
            </form>
          </Card>
        </motion.div>
      </Container>
    </div>
  );
}
