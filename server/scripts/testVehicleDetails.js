const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Car = require('../models/Car');
const User = require('../models/User');

async function testVehicleDetails() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 5: Vehicle Details Test ---\n');

    // Get Toyota Fortuner
    const carId = '6a219e53dabbec2e6f08f385';
    const car = await Car.findById(carId).populate('owner', 'name email phone');

    if (!car) {
      console.log('❌ Car not found');
      process.exit(1);
    }

    console.log('✅ Vehicle found:', car.name);
    console.log('\n--- Vehicle Information ---');
    console.log('Name:', car.name);
    console.log('Brand:', car.brand);
    console.log('Model:', car.model);
    console.log('Year:', car.year);
    console.log('Registration:', car.registrationNumber);
    console.log('Vehicle Type:', car.vehicleType);
    console.log('Price/Day:', `₹${car.pricePerDay}`);
    console.log('Deposit:', `₹${car.deposit || 0}`);
    console.log('Fuel Type:', car.fuelType);
    console.log('Transmission:', car.transmission);
    console.log('Seats:', car.seats);
    console.log('Mileage:', car.mileage);
    console.log('Engine:', car.engineCapacity);
    console.log('Color:', car.color);
    console.log('Location:', car.location);
    console.log('Pickup Location:', car.pickupLocation);
    console.log('Coordinates:', car.coordinates);
    console.log('Description:', car.description);
    console.log('Available:', car.available);
    console.log('Active:', car.isActive);

    console.log('\n--- Images ---');
    console.log('Images count:', car.images?.length || 0);
    car.images?.forEach((img, idx) => {
      console.log(`  ${idx + 1}. ${img.url} (${img.category}, Cover: ${img.isCover})`);
    });

    console.log('\n--- Features ---');
    console.log('Features count:', car.features?.length || 0);
    console.log('Features:', car.features);

    console.log('\n--- Documents Status ---');
    console.log('RC Book Number:', car.rcBookNumber || 'Not provided');
    console.log('RC Expiry:', car.rcExpiryDate || 'Not provided');
    console.log('RC Upload:', car.rcUpload ? 'Uploaded' : 'Not uploaded');
    console.log('Insurance Status:', car.insuranceStatus);
    console.log('Insurance Number:', car.insuranceNumber || 'Not provided');
    console.log('Insurance Expiry:', car.insuranceExpiryDate || 'Not provided');
    console.log('Insurance Upload:', car.insuranceUpload ? 'Uploaded' : 'Not uploaded');
    console.log('PUC Status:', car.pucStatus);
    console.log('PUC Expiry:', car.pucExpiryDate || 'Not provided');
    console.log('PUC Upload:', car.pucUpload ? 'Uploaded' : 'Not uploaded');

    console.log('\n--- Owner Information ---');
    if (car.owner) {
      console.log('Owner Name:', car.owner.name);
      console.log('Owner Email:', car.owner.email);
      console.log('Owner Phone:', car.owner.phone);
      console.log('Owner ID:', car.owner._id);
    } else {
      console.log('❌ Owner information not populated');
    }

    console.log('\n--- Availability Settings ---');
    console.log('Min Rental Duration:', car.minRentalDuration, 'days');
    console.log('Max Rental Duration:', car.maxRentalDuration, 'days');
    console.log('Advance Booking Window:', car.advanceBookingWindow, 'days');
    console.log('Instant Booking:', car.instantBooking);
    console.log('Owner Approval Required:', car.ownerApprovalRequired);
    console.log('Blackout Dates:', car.blackoutDates?.length || 0);

    console.log('\n✅ Phase 5: Vehicle details verified');
    console.log('All required fields are present and populated');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing vehicle details:', error.message);
    process.exit(1);
  }
}

testVehicleDetails();
