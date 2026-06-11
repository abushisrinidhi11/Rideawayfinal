import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Upload, X, Save, Car, MapPin, CheckCircle } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';
import MapDisplay from '../components/MapDisplay';
import LocationSearch from '../components/LocationSearch';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import Container from '../components/Container';

const VEHICLE_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Truck', 'Van', 'Luxury', 'Sports', 'Convertible', 'Pickup Truck', 'EV', 'Hybrid', 'Motorcycle'];
const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'Gasoline'];
const TRANSMISSIONS = ['Manual', 'Automatic'];
const FEATURES = [
  'Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 
  'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 
  'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats', 
  'Child Seat', 'Fast Charging', 'Dash Camera', 'Tyre Pressure Monitor', 
  'Hill Assist', 'Keyless Entry'
];

const STEPS = [
  { id: 1, title: 'Basic Information', icon: Car },
  { id: 2, title: 'Pricing & Specifications', icon: Car },
  { id: 3, title: 'Location', icon: MapPin },
  { id: 4, title: 'Features', icon: CheckCircle },
  { id: 5, title: 'Documents', icon: Upload },
  { id: 6, title: 'Images', icon: Upload },
  { id: 7, title: 'Availability', icon: CheckCircle },
  { id: 8, title: 'Review & Submit', icon: CheckCircle },
];

export default function EditVehicle() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  
  const [form, setForm] = useState({
    name: '',
    registrationNumber: '',
    brand: '',
    model: '',
    year: '',
    vehicleType: 'Sedan',
    pricePerDay: '',
    deposit: '',
    fuelType: 'Petrol',
    transmission: 'Automatic',
    seats: '',
    mileage: '',
    engineCapacity: '',
    color: '',
    location: '',
    pickupLocation: '',
    coordinates: { lat: '', lng: '' },
    features: [],
    customFeatures: [],
    customFeatureInput: '',
    rcBookNumber: '',
    rcUpload: '',
    rcExpiryDate: '',
    insuranceStatus: 'Pending',
    insuranceNumber: '',
    insuranceExpiryDate: '',
    insuranceUpload: '',
    pucStatus: 'Pending',
    pucExpiryDate: '',
    pucUpload: '',
    additionalDocuments: [],
    images: [],
    available: true,
    minRentalDuration: 1,
    maxRentalDuration: 30,
    advanceBookingWindow: 90,
    instantBooking: false,
    ownerApprovalRequired: true,
    blackoutDates: [],
    description: '',
  });

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        const res = await api.get(`/cars/${id}`);
        const car = res.data;
        setForm({
          name: car.name || '',
          registrationNumber: car.registrationNumber || '',
          brand: car.brand || '',
          model: car.model || '',
          year: car.year || '',
          vehicleType: car.vehicleType || 'Sedan',
          pricePerDay: car.pricePerDay || '',
          deposit: car.deposit || '',
          fuelType: car.fuelType || 'Petrol',
          transmission: car.transmission || 'Automatic',
          seats: car.seats || '',
          mileage: car.mileage || '',
          engineCapacity: car.engineCapacity || '',
          color: car.color || '',
          location: car.location || '',
          pickupLocation: car.pickupLocation || '',
          coordinates: car.coordinates || { lat: '', lng: '' },
          features: car.features || [],
          customFeatures: car.customFeatures || [],
          customFeatureInput: '',
          rcBookNumber: car.rcBookNumber || '',
          rcUpload: car.rcUpload || '',
          rcExpiryDate: car.rcExpiryDate ? car.rcExpiryDate.split('T')[0] : '',
          insuranceStatus: car.insuranceStatus || 'Pending',
          insuranceNumber: car.insuranceNumber || '',
          insuranceExpiryDate: car.insuranceExpiryDate ? car.insuranceExpiryDate.split('T')[0] : '',
          insuranceUpload: car.insuranceUpload || '',
          pucStatus: car.pucStatus || 'Pending',
          pucExpiryDate: car.pucExpiryDate ? car.pucExpiryDate.split('T')[0] : '',
          pucUpload: car.pucUpload || '',
          additionalDocuments: car.additionalDocuments || [],
          images: car.images || [],
          available: car.available !== undefined ? car.available : true,
          minRentalDuration: car.minRentalDuration || 1,
          maxRentalDuration: car.maxRentalDuration || 30,
          advanceBookingWindow: car.advanceBookingWindow || 90,
          instantBooking: car.instantBooking || false,
          ownerApprovalRequired: car.ownerApprovalRequired !== false,
          blackoutDates: car.blackoutDates || [],
          description: car.description || '',
        });
      } catch (err) {
        toast.error('Failed to load vehicle');
        navigate('/owner/vehicles');
      } finally {
        setFetchLoading(false);
      }
    };
    fetchVehicle();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleMapClick = (lat, lng) => {
    setForm(prev => ({ ...prev, coordinates: { lat, lng } }));
  };

  const handleLocationSelect = (place) => {
    setForm(prev => ({
      ...prev,
      location: place.address,
      coordinates: { lat: place.lat, lng: place.lng }
    }));
  };

  const handleFeatureToggle = (feature) => {
    setForm(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const handleAddCustomFeature = () => {
    if (form.customFeatureInput.trim()) {
      setForm(prev => ({
        ...prev,
        customFeatures: [...prev.customFeatures, form.customFeatureInput.trim()],
        customFeatureInput: ''
      }));
    }
  };

  const handleRemoveCustomFeature = (index) => {
    setForm(prev => ({
      ...prev,
      customFeatures: prev.customFeatures.filter((_, i) => i !== index)
    }));
  };

  const handleImageUpload = (url) => {
    setForm(prev => ({
      ...prev,
      images: [...prev.images, { url, category: 'Other', isCover: prev.images.length === 0, order: prev.images.length }]
    }));
  };

  const removeImage = (idx) => {
    setForm(prev => {
      const newImages = prev.images.filter((_, i) => i !== idx);
      if (newImages.length > 0 && !newImages.some(img => img.isCover)) {
        newImages[0].isCover = true;
      }
      return { ...prev, images: newImages };
    });
  };

  const setCoverImage = (idx) => {
    setForm(prev => ({
      ...prev,
      images: prev.images.map((img, i) => ({
        ...img,
        isCover: i === idx
      }))
    }));
  };

  const handleImageCategoryChange = (idx, category) => {
    setForm(prev => ({
      ...prev,
      images: prev.images.map((img, i) => ({
        ...img,
        category: i === idx ? category : img.category
      }))
    }));
  };

  const handleAddBlackoutDate = (date) => {
    setForm(prev => ({
      ...prev,
      blackoutDates: [...prev.blackoutDates, date]
    }));
  };

  const handleRemoveBlackoutDate = (index) => {
    setForm(prev => ({
      ...prev,
      blackoutDates: prev.blackoutDates.filter((_, i) => i !== index)
    }));
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!form.name || !form.brand || !form.model || !form.year || !form.vehicleType) {
          toast.error('Please fill all required fields');
          return false;
        }
        break;
      case 2:
        if (!form.pricePerDay || !form.fuelType || !form.transmission || !form.seats) {
          toast.error('Please fill all required fields');
          return false;
        }
        break;
      case 3:
        if (!form.location) {
          toast.error('Please select a location');
          return false;
        }
        break;
      case 6:
        if (form.images.length === 0) {
          toast.error('Please upload at least one image');
          return false;
        }
        if (form.images.length > 15) {
          toast.error('Maximum 15 images allowed');
          return false;
        }
        break;
      case 8:
        if (form.description && (form.description.length < 20 || form.description.length > 1000)) {
          toast.error('Description must be between 20 and 1000 characters');
          return false;
        }
        break;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, STEPS.length));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(8)) return;
    
    setLoading(true);
    try {
      const payload = {
        ...form,
        year: Number(form.year),
        pricePerDay: Number(form.pricePerDay),
        deposit: Number(form.deposit) || 0,
        seats: Number(form.seats),
        mileage: form.mileage ? Number(form.mileage) : undefined,
        engineCapacity: form.engineCapacity ? Number(form.engineCapacity) : undefined,
        minRentalDuration: Number(form.minRentalDuration),
        maxRentalDuration: Number(form.maxRentalDuration),
        advanceBookingWindow: Number(form.advanceBookingWindow),
      };
      
      await api.put(`/cars/${id}`, payload);
      toast.success('Vehicle updated successfully!');
      navigate('/owner/vehicles');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update vehicle');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-64" />
          <div className="h-64 bg-gray-200 rounded w-full max-w-2xl" />
        </div>
      </div>
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Basic Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                type="text"
                name="name"
                label="Vehicle Name *"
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
                label="Brand *"
                placeholder="e.g. Toyota"
                value={form.brand}
                onChange={handleChange}
                required
              />
              <Input
                type="text"
                name="model"
                label="Model *"
                placeholder="e.g. Camry"
                value={form.model}
                onChange={handleChange}
                required
              />
              <Input
                type="number"
                name="year"
                label="Year *"
                placeholder="2024"
                value={form.year}
                onChange={handleChange}
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Vehicle Type *</label>
                <select
                  name="vehicleType"
                  value={form.vehicleType}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {VEHICLE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Pricing & Specifications</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                type="number"
                name="pricePerDay"
                label="Price Per Day ($) *"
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
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Fuel Type *</label>
                <select
                  name="fuelType"
                  value={form.fuelType}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {FUEL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Transmission *</label>
                <select
                  name="transmission"
                  value={form.transmission}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {TRANSMISSIONS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <Input
                type="number"
                name="seats"
                label="Seats *"
                placeholder="5"
                value={form.seats}
                onChange={handleChange}
                required
              />
              <Input
                type="number"
                name="mileage"
                label="Mileage (km/l or km/kWh)"
                placeholder="15"
                value={form.mileage}
                onChange={handleChange}
              />
              <Input
                type="number"
                name="engineCapacity"
                label="Engine Capacity (CC)"
                placeholder="2000"
                value={form.engineCapacity}
                onChange={handleChange}
              />
              <Input
                type="text"
                name="color"
                label="Color"
                placeholder="e.g. Black"
                value={form.color}
                onChange={handleChange}
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Location</h3>
            <LocationSearch onSelect={handleLocationSelect} defaultValue={form.location} />
            <Input
              type="text"
              name="pickupLocation"
              label="Pickup Location (Specific Address)"
              placeholder="e.g. 123 Main Street, Building A"
              value={form.pickupLocation}
              onChange={handleChange}
            />
            <div className="space-y-4">
              <h4 className="text-md font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" /> Pick Location on Map
              </h4>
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
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Features & Amenities</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {FEATURES.map(feature => (
                <label key={feature} className="flex items-center gap-2 p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                  <input
                    type="checkbox"
                    checked={form.features.includes(feature)}
                    onChange={() => handleFeatureToggle(feature)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
                </label>
              ))}
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Add Custom Feature</label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  name="customFeatureInput"
                  placeholder="e.g. Heated Seats"
                  value={form.customFeatureInput}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={handleAddCustomFeature}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Add
                </button>
              </div>
              {form.customFeatures.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.customFeatures.map((feature, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {feature}
                      <button type="button" onClick={() => handleRemoveCustomFeature(idx)} className="hover:text-blue-600">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Documents</h3>
            
            <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white">RC Information</h4>
              <Input
                type="text"
                name="rcBookNumber"
                label="RC Book Number"
                value={form.rcBookNumber}
                onChange={handleChange}
              />
              <Input
                type="date"
                name="rcExpiryDate"
                label="RC Expiry Date"
                value={form.rcExpiryDate}
                onChange={handleChange}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">RC Upload</label>
                <ImageUploader folder="/car-rental/documents/rc" onUpload={(url) => setForm(prev => ({ ...prev, rcUpload: url }))} />
                {form.rcUpload && (
                  <div className="mt-2 relative inline-block">
                    <img src={form.rcUpload} alt="RC" className="h-20 rounded" />
                    <button type="button" onClick={() => setForm(prev => ({ ...prev, rcUpload: '' }))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white">Insurance Information</h4>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Insurance Status</label>
                <select
                  name="insuranceStatus"
                  value={form.insuranceStatus}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Valid">Valid</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>
              <Input
                type="text"
                name="insuranceNumber"
                label="Insurance Number"
                value={form.insuranceNumber}
                onChange={handleChange}
              />
              <Input
                type="date"
                name="insuranceExpiryDate"
                label="Insurance Expiry Date"
                value={form.insuranceExpiryDate}
                onChange={handleChange}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Insurance Upload</label>
                <ImageUploader folder="/car-rental/documents/insurance" onUpload={(url) => setForm(prev => ({ ...prev, insuranceUpload: url }))} />
                {form.insuranceUpload && (
                  <div className="mt-2 relative inline-block">
                    <img src={form.insuranceUpload} alt="Insurance" className="h-20 rounded" />
                    <button type="button" onClick={() => setForm(prev => ({ ...prev, insuranceUpload: '' }))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white">PUC Information</h4>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">PUC Status</label>
                <select
                  name="pucStatus"
                  value={form.pucStatus}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Valid">Valid</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>
              <Input
                type="date"
                name="pucExpiryDate"
                label="PUC Expiry Date"
                value={form.pucExpiryDate}
                onChange={handleChange}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">PUC Upload</label>
                <ImageUploader folder="/car-rental/documents/puc" onUpload={(url) => setForm(prev => ({ ...prev, pucUpload: url }))} />
                {form.pucUpload && (
                  <div className="mt-2 relative inline-block">
                    <img src={form.pucUpload} alt="PUC" className="h-20 rounded" />
                    <button type="button" onClick={() => setForm(prev => ({ ...prev, pucUpload: '' }))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Vehicle Images</h3>
            <p className="text-sm text-gray-500">Upload at least 1 image, maximum 15 images. Set one as cover image.</p>
            <ImageUploader folder="/car-rental/cars" onUpload={handleImageUpload} />
            
            {form.images.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  {form.images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img src={img.url} alt={`Vehicle ${idx + 1}`} className={`w-24 h-24 object-cover rounded-lg shadow-sm cursor-pointer border-2 ${img.isCover ? 'border-blue-500' : 'border-transparent'}`} onClick={() => setCoverImage(idx)} />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md transition opacity-0 group-hover:opacity-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      {img.isCover && (
                        <span className="absolute bottom-1 left-1 bg-blue-500 text-white text-xs px-1 rounded">Cover</span>
                      )}
                    </div>
                  ))}
                </div>
                
                {form.images.length > 0 && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Image Categories</label>
                    {form.images.map((img, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <img src={img.url} alt="" className="w-12 h-12 object-cover rounded" />
                        <select
                          value={img.category}
                          onChange={(e) => handleImageCategoryChange(idx, e.target.value)}
                          className="flex-1 px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded text-sm bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white"
                        >
                          <option value="Front View">Front View</option>
                          <option value="Rear View">Rear View</option>
                          <option value="Left Side View">Left Side View</option>
                          <option value="Right Side View">Right Side View</option>
                          <option value="Interior Dashboard">Interior Dashboard</option>
                          <option value="Seats">Seats</option>
                          <option value="Engine">Engine</option>
                          <option value="Trunk">Trunk</option>
                          <option value="Sunroof">Sunroof</option>
                          <option value="Charging Port">Charging Port</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case 7:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Availability Settings</h3>
            <div className="space-y-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="available"
                  checked={form.available}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Vehicle Available for Booking</span>
              </label>
              
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  type="number"
                  name="minRentalDuration"
                  label="Minimum Rental Duration (days)"
                  value={form.minRentalDuration}
                  onChange={handleChange}
                  min="1"
                />
                <Input
                  type="number"
                  name="maxRentalDuration"
                  label="Maximum Rental Duration (days)"
                  value={form.maxRentalDuration}
                  onChange={handleChange}
                  min="1"
                />
                <Input
                  type="number"
                  name="advanceBookingWindow"
                  label="Advance Booking Window (days)"
                  value={form.advanceBookingWindow}
                  onChange={handleChange}
                  min="1"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="instantBooking"
                  checked={form.instantBooking}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Enable Instant Booking (Skip owner approval)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="ownerApprovalRequired"
                  checked={form.ownerApprovalRequired}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Require Owner Approval for Bookings</span>
              </label>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Blackout Dates (Unavailable Dates)</label>
                <Input
                  type="date"
                  onChange={(e) => {
                    if (e.target.value) handleAddBlackoutDate(e.target.value);
                  }}
                  className="mb-2"
                />
                {form.blackoutDates.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.blackoutDates.map((date, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                        {new Date(date).toLocaleDateString()}
                        <button type="button" onClick={() => handleRemoveBlackoutDate(idx)} className="hover:text-red-600">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 8:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Review & Submit</h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Basic Information</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">{form.name} - {form.brand} {form.model} ({form.year})</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{form.vehicleType} • {form.registrationNumber || 'No registration number'}</p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Pricing & Specifications</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">₹{form.pricePerDay}/day • Deposit: ₹{form.deposit || 0}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{form.fuelType} • {form.transmission} • {form.seats} Seats</p>
                {form.mileage && <p className="text-sm text-gray-600 dark:text-gray-400">Mileage: {form.mileage} km/l</p>}
                {form.engineCapacity && <p className="text-sm text-gray-600 dark:text-gray-400">Engine: {form.engineCapacity} CC</p>}
                {form.color && <p className="text-sm text-gray-600 dark:text-gray-400">Color: {form.color}</p>}
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Location</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">{form.location}</p>
                {form.pickupLocation && <p className="text-sm text-gray-600 dark:text-gray-400">Pickup: {form.pickupLocation}</p>}
              </div>

              {form.features.length > 0 && (
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Features</h4>
                  <div className="flex flex-wrap gap-2">
                    {form.features.map(f => (
                      <span key={f} className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">{f}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Images</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">{form.images.length} image(s) uploaded</p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Availability</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {form.available ? 'Available' : 'Unavailable'} • 
                  Min: {form.minRentalDuration} days • Max: {form.maxRentalDuration} days
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Instant Booking: {form.instantBooking ? 'Yes' : 'No'} • 
                  Owner Approval: {form.ownerApprovalRequired ? 'Required' : 'Not Required'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description (20-1000 characters)</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe the vehicle condition, features, and any special notes..."
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">{form.description.length}/1000 characters</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <Container>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <button
            onClick={() => navigate('/owner/vehicles')}
            className="flex items-center gap-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 mb-6 text-sm font-medium transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Vehicles
          </button>

          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Car className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Edit Vehicle</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Update your vehicle details</p>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {STEPS.map((step, idx) => (
                <div key={step.id} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition ${
                      currentStep > step.id ? 'bg-green-500 text-white' :
                      currentStep === step.id ? 'bg-blue-600 text-white' :
                      'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    }`}>
                      {currentStep > step.id ? <CheckCircle className="w-5 h-5" /> : step.id}
                    </div>
                    <span className={`text-xs mt-2 text-center ${
                      currentStep === step.id ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div className={`flex-1 h-1 mx-2 transition ${
                      currentStep > step.id ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <Card variant="default" padding="p-6 md:p-8">
            <form onSubmit={handleSubmit}>
              {renderStep()}

              <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="flex items-center gap-2 px-6 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>

                {currentStep < STEPS.length ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                  >
                    Next <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading}
                  >
                    {!loading && <Save className="w-4 h-4" />}
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                )}
              </div>
            </form>
          </Card>
        </motion.div>
      </Container>
    </div>
  );
}
