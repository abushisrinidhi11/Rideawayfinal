const Car = require('../models/Car');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const { vehicleSearchTrie, vehicleCache } = require('../utils/dataStructures');
const { asyncHandler } = require('../middleware/errorHandler');
const { getOrSet, generateKey, delete: deleteKey, deletePattern } = require('../services/cacheService');

// Haversine distance in km
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

exports.getCars = async (req, res) => {
  try {
    const { brand, location, minPrice, maxPrice, fuelType, transmission, minSeats, vehicleType, sort, lat, lng, radiusKm, mileage, color, year, minYear, maxYear, features, available } = req.query;
    
    // Generate cache key based on filters
    const cacheKey = generateKey('cars:all', { brand, location, minPrice, maxPrice, fuelType, transmission, minSeats, vehicleType, sort, lat, lng, radiusKm, mileage, color, year, minYear, maxYear, features, available });
    
    // Try to get from cache
    const cached = await getOrSet(cacheKey, async () => {
      const filter = { isActive: true };
      if (brand) filter.brand = new RegExp(brand, 'i');
      if (location) filter.location = new RegExp(location, 'i');
      if (fuelType) filter.fuelType = fuelType;
      if (transmission) filter.transmission = transmission;
      if (vehicleType) filter.vehicleType = vehicleType;
      if (minSeats) filter.seats = { $gte: Number(minSeats) };
      if (minPrice || maxPrice) {
        filter.pricePerDay = {};
        if (minPrice) filter.pricePerDay.$gte = Number(minPrice);
        if (maxPrice) filter.pricePerDay.$lte = Number(maxPrice);
      }
      if (mileage) filter.mileage = { $gte: Number(mileage) };
      if (color) filter.color = new RegExp(color, 'i');
      if (year) filter.year = Number(year);
      if (minYear || maxYear) {
        filter.year = {};
        if (minYear) filter.year.$gte = Number(minYear);
        if (maxYear) filter.year.$lte = Number(maxYear);
      }
      if (features) filter.features = { $in: features.split(',') };
      if (available !== undefined) filter.available = available === 'true';

      let sortOption = {};
      if (sort === 'price-asc') sortOption = { pricePerDay: 1 };
      else if (sort === 'price-desc') sortOption = { pricePerDay: -1 };
      else if (sort === 'newest') sortOption = { createdAt: -1 };
      else sortOption = { createdAt: -1 };

      let cars = await Car.find(filter).sort(sortOption).populate('owner', 'name email phone').lean();

      // Radius filter using haversine (coordinates stored as {lat, lng})
      if (lat && lng && radiusKm) {
        const centerLat = Number(lat);
        const centerLng = Number(lng);
        const r = Number(radiusKm);
        cars = cars.filter(c => {
          if (!c.coordinates?.lat || !c.coordinates?.lng) return false;
          const d = haversine(centerLat, centerLng, c.coordinates.lat, c.coordinates.lng);
          return d <= r;
        });
      }

      // Compute average ratings from real reviews
      const carIds = cars.map(c => c._id);
      const reviewStats = await Review.aggregate([
        { $match: { car: { $in: carIds } } },
        { $group: { _id: '$car', avgRating: { $avg: '$rating' }, numReviews: { $sum: 1 } } }
      ]);
      const statsMap = {};
      reviewStats.forEach(s => { statsMap[s._id.toString()] = { avgRating: parseFloat(s.avgRating.toFixed(1)), numReviews: s.numReviews }; });
      cars = cars.map(c => {
        const stats = statsMap[c._id.toString()];
        return { ...c, averageRating: stats?.avgRating || 0, numReviews: stats?.numReviews || 0 };
      });

      return cars;
    }, 900); // 15 minutes TTL

    res.json(cached);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Haversine distance in km
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

exports.getMyCars = async (req, res) => {
  try {
    const cars = await Car.find({ owner: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCarById = asyncHandler(async (req, res) => {
  const vehicleId = req.params.id;

  // Bypass cache - fetch directly from database for edit functionality
  const car = await Car.findById(vehicleId).populate('owner', 'name email phone').lean();
  
  if (!car) {
    return res.status(404).json({
      success: false,
      message: 'Car not found'
    });
  }

  // Compute average rating from real reviews
  const reviews = await Review.find({ car: vehicleId }).lean();
  const avgRating = reviews.length ? parseFloat((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)) : 0;
  car.averageRating = avgRating;
  car.numReviews = reviews.length;

  // Update in-memory cache for backward compatibility
  vehicleCache.setVehicle(vehicleId, car);

  res.json(car);
});

exports.createCar = asyncHandler(async (req, res) => {
  const { name, brand, model, year, registrationNumber, vehicleType, pricePerDay, deposit, fuelType, seats, transmission, location, pickupLocation, coordinates, description, mileage, engineCapacity, color, features, customFeatures, images, rcBookNumber, rcUpload, rcExpiryDate, insuranceStatus, insuranceNumber, insuranceExpiryDate, insuranceUpload, pucStatus, pucExpiryDate, pucUpload, additionalDocuments, minRentalDuration, maxRentalDuration, advanceBookingWindow, instantBooking, ownerApprovalRequired, blackoutDates } = req.body;
  
  // Validation
  if (!name || !brand || !model || !year || !vehicleType || !pricePerDay || !fuelType || !seats || !transmission || !location) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: name, brand, model, year, vehicleType, pricePerDay, fuelType, seats, transmission, location'
    });
  }
  
  // Description validation
  if (description && (description.length < 20 || description.length > 1000)) {
    return res.status(400).json({
      success: false,
      message: 'Description must be between 20 and 1000 characters'
    });
  }
  
  // Image validation
  if (!images || images.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'At least one vehicle image is required'
    });
  }
  
  if (images && images.length > 15) {
    return res.status(400).json({
      success: false,
      message: 'Maximum 15 images allowed'
    });
  }
  
  // Ensure only one cover image
  if (images) {
    let hasCover = false;
    images.forEach((img, index) => {
      if (img.isCover) {
        if (hasCover) img.isCover = false;
        hasCover = true;
      }
      img.order = img.order || index;
    });
    if (!hasCover && images.length > 0) {
      images[0].isCover = true;
    }
  }
  
  const car = await Car.create({
    owner: req.user._id,
    name,
    brand,
    model,
    year,
    registrationNumber: registrationNumber || '',
    vehicleType,
    pricePerDay,
    deposit: deposit || 0,
    fuelType,
    seats,
    transmission,
    location,
    pickupLocation,
    coordinates,
    description,
    mileage,
    engineCapacity,
    color,
    features: features || [],
    customFeatures: customFeatures || [],
    images: images || [],
    rcBookNumber,
    rcUpload,
    rcExpiryDate,
    insuranceStatus: insuranceStatus || 'Pending',
    insuranceNumber,
    insuranceExpiryDate,
    insuranceUpload,
    pucStatus: pucStatus || 'Pending',
    pucExpiryDate,
    pucUpload,
    additionalDocuments: additionalDocuments || [],
    minRentalDuration: minRentalDuration || 1,
    maxRentalDuration: maxRentalDuration || 30,
    advanceBookingWindow: advanceBookingWindow || 90,
    instantBooking: instantBooking || false,
    ownerApprovalRequired: ownerApprovalRequired !== false,
    blackoutDates: blackoutDates || []
  });
  
  // Add to search Trie
  vehicleSearchTrie.insert(car.name, car.toObject());
  vehicleSearchTrie.insert(car.brand, car.toObject());
  vehicleSearchTrie.insert(car.model, car.toObject());

  // Invalidate vehicle-related caches
  await deletePattern('cars:all:*');
  await deletePattern('search:autocomplete:*');
  await deletePattern('recommendations:*');
  await deletePattern('trending:*');

  res.status(201).json({
    success: true,
    data: car,
    message: 'Vehicle created successfully'
  });
});

exports.updateCar = asyncHandler(async (req, res) => {
  const car = await Car.findOne({ _id: req.params.id, owner: req.user._id });
  
  if (!car) {
    return res.status(404).json({
      success: false,
      message: 'Car not found or not authorized'
    });
  }

  const { description, images, features, customFeatures, additionalDocuments, blackoutDates } = req.body;
  
  // Description validation
  if (description !== undefined && description !== null && description !== '' && (description.length < 20 || description.length > 1000)) {
    return res.status(400).json({
      success: false,
      message: 'Description must be between 20 and 1000 characters'
    });
  }
  
  // Image validation
  if (images !== undefined) {
    if (images.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one vehicle image is required'
      });
    }
    
    if (images.length > 15) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 15 images allowed'
      });
    }
    
    // Ensure only one cover image
    let hasCover = false;
    images.forEach((img, index) => {
      if (img.isCover) {
        if (hasCover) img.isCover = false;
        hasCover = true;
      }
      img.order = img.order || index;
    });
    if (!hasCover && images.length > 0) {
      images[0].isCover = true;
    }
  }

  Object.assign(car, req.body);
  await car.save();

  // Invalidate caches
  await deleteKey(`car:${car._id}`);
  vehicleCache.invalidateVehicle(car._id);

  // Invalidate vehicle-related caches
  await deletePattern('cars:all:*');
  await deletePattern('search:autocomplete:*');
  await deletePattern('recommendations:*');
  await deletePattern('trending:*');
  await deletePattern(`similar:${car._id}`);

  // Update Trie if name/brand/model changed
  if (req.body.name || req.body.brand || req.body.model) {
    vehicleSearchTrie.insert(car.name, car.toObject());
    vehicleSearchTrie.insert(car.brand, car.toObject());
    vehicleSearchTrie.insert(car.model, car.toObject());
  }

  res.json({
    success: true,
    data: car,
    message: 'Vehicle updated successfully'
  });
});

exports.deleteCar = async (req, res) => {
  try {
    const car = await Car.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!car) return res.status(404).json({ message: 'Car not found or not authorized' });

    // Remove from Trie
    vehicleSearchTrie.delete(car.name, car._id);
    vehicleSearchTrie.delete(car.brand, car._id);
    vehicleSearchTrie.delete(car.model, car._id);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleCarStatus = async (req, res) => {
  try {
    const car = await Car.findOne({ _id: req.params.id, owner: req.user._id });
    if (!car) return res.status(404).json({ message: 'Car not found or not authorized' });
    car.available = !car.available;
    await car.save();

    // Invalidate caches
    await deleteKey(`car:${car._id}`);
    await deletePattern('cars:all:*');

    res.json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.checkAvailability = async (req, res) => {
  try {
    const { carId, pickupDate, returnDate } = req.query;
    const overlap = await Booking.findOne({
      car: carId,
      status: { $nin: ['cancelled', 'rejected'] },
      pickupDate: { $lte: new Date(returnDate) },
      returnDate: { $gte: new Date(pickupDate) }
    });
    res.json({ available: !overlap });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Search vehicles with autocomplete using Trie
 * GET /api/cars/search/autocomplete?q=toyota&limit=10
 */
exports.searchCars = asyncHandler(async (req, res) => {
  const { q, limit = 10 } = req.query;

  // Validate query
  if (!q || q.trim().length < 2) {
    return res.json({
      success: true,
      data: [],
      message: 'Query must be at least 2 characters'
    });
  }

  const query = q.trim();
  const cacheKey = `search:autocomplete:${query}:${limit}`;

  // Try Redis cache first
  const cached = await getOrSet(cacheKey, async () => {
    // Get suggestions from Trie (O(m) where m = query length)
    const suggestions = vehicleSearchTrie.getAutocompleteSuggestions(query, parseInt(limit));
    return suggestions;
  }, 600); // 10 minutes TTL

  res.json({
    success: true,
    data: cached,
    count: cached.length,
    query: query
  });
});
