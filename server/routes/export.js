const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { protect, adminOnly } = require('../middleware/auth');
const { exportToCsv, bookingHeaders, vehicleHeaders } = require('../utils/csvExport');

router.get('/bookings', protect, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find().populate('renter', 'name').populate('owner', 'name').populate('car', 'name');
    const records = bookings.map(b => ({
      _id: b._id,
      renterName: b.renter?.name,
      ownerName: b.owner?.name,
      vehicleName: b.car?.name,
      pickupLocation: b.pickupLocation,
      pickupDate: b.pickupDate?.toISOString(),
      returnDate: b.returnDate?.toISOString(),
      days: b.days,
      totalAmount: b.totalAmount,
      status: b.status,
      paymentStatus: b.paymentStatus,
      createdAt: b.createdAt?.toISOString(),
    }));
    const csv = exportToCsv(records, bookingHeaders);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=bookings.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/vehicles', protect, adminOnly, async (req, res) => {
  try {
    const cars = await Car.find().lean();
    const records = cars.map(c => ({
      name: c.name, brand: c.brand, model: c.model, year: c.year,
      vehicleType: c.vehicleType, pricePerDay: c.pricePerDay,
      location: c.location, available: c.available ? 'Yes' : 'No'
    }));
    const csv = exportToCsv(records, vehicleHeaders);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=vehicles.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
