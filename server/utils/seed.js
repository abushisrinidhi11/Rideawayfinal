const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');
const Car = require('../models/Car');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

dotenv.config();

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('DB connected for seeding');
};

const clearDB = async () => {
  await User.deleteMany();
  await Car.deleteMany();
  await Booking.deleteMany();
  await Review.deleteMany();
  console.log('Database cleared');
};

const seed = async () => {
  await connectDB();
  await clearDB();

  const password = await bcrypt.hash('password123', 10);

  // Admin
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@rideaway.com',
    password,
    role: 'admin',
    isVerified: true
  });

  // Owners
  const owners = [];
  for (let i = 1; i <= 10; i++) {
    owners.push(await User.create({
      name: `Owner ${i}`,
      email: `owner${i}@rideaway.com`,
      password,
      phone: `+1 555 000${i}`,
      role: 'owner',
      isVerified: true,
      verificationStatus: 'approved'
    }));
  }

  // Renters
  const renters = [];
  for (let i = 1; i <= 20; i++) {
    renters.push(await User.create({
      name: `Renter ${i}`,
      email: `renter${i}@rideaway.com`,
      password,
      phone: `+1 555 100${i}`,
      role: 'renter',
      isVerified: true
    }));
  }

  // Vehicles
  const brands = ['Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes', 'Audi', 'Tesla', 'Hyundai', 'Kia', 'Nissan'];
  const types = ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Sports'];
  const fuels = ['Gasoline', 'Diesel', 'Electric', 'Hybrid'];
  const transmissions = ['Automatic', 'Manual'];
  const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'];

  const cars = [];
  for (let i = 1; i <= 50; i++) {
    cars.push(await Car.create({
      owner: owners[i % owners.length]._id,
      name: `${brands[i % brands.length]} ${['Camry', 'Accord', 'Mustang', 'X5', 'C-Class', 'A4', 'Model 3', 'Elantra', 'Sportage', 'Altima'][i % 10]}`,
      brand: brands[i % brands.length],
      model: `Model ${2020 + (i % 5)}`,
      year: 2020 + (i % 5),
      vehicleType: types[i % types.length],
      pricePerDay: 30 + (i * 5),
      deposit: 200 + (i * 10),
      fuelType: fuels[i % fuels.length],
      seats: [4, 5, 7, 8][i % 4],
      transmission: transmissions[i % transmissions.length],
      location: cities[i % cities.length],
      images: [{ url: `https://via.placeholder.com/800x450?text=Car+${i}`, category: 'Other', isCover: true, order: 0 }],
      description: `A great ${types[i % types.length]} for your next trip.`,
      available: true,
      isActive: true
    }));
  }

  // Bookings
  const statuses = ['pending', 'approved', 'paid', 'active', 'completed', 'cancelled'];
  for (let i = 0; i < 30; i++) {
    const car = cars[i % cars.length];
    const days = 2 + (i % 5);
    const rentalAmount = days * car.pricePerDay;
    const platformFee = Math.round(rentalAmount * 0.05);
    const tax = Math.round(rentalAmount * 0.08);
    const totalAmount = rentalAmount + platformFee + tax + car.deposit;

    await Booking.create({
      renter: renters[i % renters.length]._id,
      owner: car.owner,
      car: car._id,
      pickupLocation: cities[i % cities.length],
      pickupDate: new Date(Date.now() + i * 86400000),
      returnDate: new Date(Date.now() + (i + days) * 86400000),
      days,
      rentalAmount,
      deposit: car.deposit,
      tax,
      platformFee,
      totalAmount,
      status: statuses[i % statuses.length],
      paymentStatus: ['paid', 'unpaid', 'refunded'][i % 3]
    });
  }

  // Reviews
  for (let i = 0; i < 15; i++) {
    await Review.create({
      user: renters[i % renters.length]._id,
      car: cars[i % cars.length]._id,
      rating: 3 + (i % 3),
      comment: ['Great car!', 'Smooth ride.', 'Would rent again.', 'Clean and well maintained.', 'Excellent experience.'][i % 5]
    });
  }

  console.log('Seed complete!');
  console.log(`Admin: admin@rideaway.com / password123`);
  console.log(`Owners: owner1@rideaway.com - owner10@rideaway.com / password123`);
  console.log(`Renters: renter1@rideaway.com - renter20@rideaway.com / password123`);
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
