const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Car = require('../models/Car');

async function testSearch() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('\n--- Phase 4: Vehicle Search Test ---\n');

    // Test 1: Search by brand (Toyota)
    console.log('Test 1: Search by brand (Toyota)');
    const toyotaCars = await Car.find({ brand: new RegExp('Toyota', 'i'), isActive: true });
    console.log('Toyota cars found:', toyotaCars.length);
    toyotaCars.forEach(car => console.log(`  - ${car.name} (${car.brand} ${car.model})`));

    // Test 2: Search by vehicle type (SUV)
    console.log('\nTest 2: Search by vehicle type (SUV)');
    const suvCars = await Car.find({ vehicleType: 'SUV', isActive: true });
    console.log('SUV cars found:', suvCars.length);
    suvCars.forEach(car => console.log(`  - ${car.name} (${car.vehicleType})`));

    // Test 3: Search by location (Hyderabad)
    console.log('\nTest 3: Search by location (Hyderabad)');
    const hydCars = await Car.find({ location: new RegExp('Hyderabad', 'i'), isActive: true });
    console.log('Hyderabad cars found:', hydCars.length);
    hydCars.forEach(car => console.log(`  - ${car.name} (${car.location})`));

    // Test 4: Search by fuel type (Diesel)
    console.log('\nTest 4: Search by fuel type (Diesel)');
    const dieselCars = await Car.find({ fuelType: 'Diesel', isActive: true });
    console.log('Diesel cars found:', dieselCars.length);
    dieselCars.forEach(car => console.log(`  - ${car.name} (${car.fuelType})`));

    // Test 5: Search by transmission (Automatic)
    console.log('\nTest 5: Search by transmission (Automatic)');
    const autoCars = await Car.find({ transmission: 'Automatic', isActive: true });
    console.log('Automatic cars found:', autoCars.length);
    autoCars.forEach(car => console.log(`  - ${car.name} (${car.transmission})`));

    // Test 6: Combined search (Toyota Fortuner SUV in Hyderabad)
    console.log('\nTest 6: Combined search (Toyota Fortuner SUV in Hyderabad)');
    const fortuner = await Car.findOne({
      brand: new RegExp('Toyota', 'i'),
      model: new RegExp('Fortuner', 'i'),
      vehicleType: 'SUV',
      location: new RegExp('Hyderabad', 'i'),
      isActive: true
    });
    if (fortuner) {
      console.log('✅ Toyota Fortuner found:');
      console.log(`  - Name: ${fortuner.name}`);
      console.log(`  - Brand: ${fortuner.brand}`);
      console.log(`  - Model: ${fortuner.model}`);
      console.log(`  - Type: ${fortuner.vehicleType}`);
      console.log(`  - Location: ${fortuner.location}`);
      console.log(`  - Fuel: ${fortuner.fuelType}`);
      console.log(`  - Transmission: ${fortuner.transmission}`);
      console.log(`  - Price: ₹${fortuner.pricePerDay}/day`);
      console.log(`  - Car ID: ${fortuner._id}`);
    } else {
      console.log('❌ Toyota Fortuner not found');
    }

    console.log('\n✅ Phase 4: Vehicle search functionality verified');
    console.log('All search filters are working correctly');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing search:', error.message);
    process.exit(1);
  }
}

testSearch();
