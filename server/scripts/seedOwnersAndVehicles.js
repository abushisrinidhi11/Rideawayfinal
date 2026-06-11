const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

// Load .env from parent directory (server folder)
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Import models
const User = require('../models/User');
const Car = require('../models/Car');

const PASSWORD = 'RideAway@123';

const owners = [
  {
    name: 'Srinidhi',
    email: 'abushisrinidhi@gmail.com',
    phone: '7416612005',
    role: 'owner'
  },
  {
    name: 'Rajesh Kumar',
    email: 'owner1.test@rideaway.com',
    phone: '9876543210',
    role: 'owner'
  },
  {
    name: 'Priya Sharma',
    email: 'owner2.test@rideaway.com',
    phone: '9876543211',
    role: 'owner'
  },
  {
    name: 'Arjun Reddy',
    email: 'owner3.test@rideaway.com',
    phone: '9876543212',
    role: 'owner'
  },
  {
    name: 'Sneha Patel',
    email: 'owner4.test@rideaway.com',
    phone: '9876543213',
    role: 'owner'
  },
  {
    name: 'Vikram Singh',
    email: 'owner5.test@rideaway.com',
    phone: '9876543214',
    role: 'owner'
  }
];

const vehicleTemplates = [
  // Owner 1 vehicles (Srinidhi)
  [
    {
      name: 'Toyota Fortuner 4x4 AT',
      registrationNumber: 'TS09AB4567',
      brand: 'Toyota',
      model: 'Fortuner',
      year: 2023,
      vehicleType: 'SUV',
      pricePerDay: 4500,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      seats: 7,
      mileage: 14,
      engineCapacity: 2755,
      color: 'White',
      location: 'Hyderabad',
      pickupLocation: 'Gachibowli, Hyderabad',
      description: 'Premium 7-seater SUV with 4x4 capability. Perfect for family trips and off-road adventures. Features leather seats, sunroof, and advanced safety features. Well-maintained and serviced regularly.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats'],
      coordinates: { lat: 17.443, lng: 78.377 }
    },
    {
      name: 'Mahindra Thar LX AT',
      registrationNumber: 'TS10CD7890',
      brand: 'Mahindra',
      model: 'Thar',
      year: 2024,
      vehicleType: 'SUV',
      pricePerDay: 3500,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      seats: 4,
      mileage: 15,
      engineCapacity: 2184,
      color: 'Red',
      location: 'Hyderabad',
      pickupLocation: 'Madhapur, Hyderabad',
      description: 'Iconic off-roader with modern amenities. Convertible soft-top for open-air driving experience. Best for adventure seekers and weekend getaways.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'ABS', 'Airbags', 'USB Charging', 'Alloy Wheels', 'Power Steering', 'Music System'],
      coordinates: { lat: 17.448, lng: 78.391 }
    },
    {
      name: 'Hyundai Creta SX(O) Diesel AT',
      registrationNumber: 'TS11EF1234',
      brand: 'Hyundai',
      model: 'Creta',
      year: 2024,
      vehicleType: 'SUV',
      pricePerDay: 2800,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      seats: 5,
      mileage: 19,
      engineCapacity: 1493,
      color: 'Black',
      location: 'Hyderabad',
      pickupLocation: 'Kondapur, Hyderabad',
      description: 'Feature-packed compact SUV with panoramic sunroof and ventilated seats. Excellent fuel efficiency and comfortable ride quality. Ideal for city drives and highway cruising.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats', 'Ventilated Seats'],
      coordinates: { lat: 17.461, lng: 78.368 }
    }
  ],
  // Owner 2 vehicles (Rajesh Kumar)
  [
    {
      name: 'Kia Seltos GTX Plus',
      registrationNumber: 'TS12GH5678',
      brand: 'Kia',
      model: 'Seltos',
      year: 2023,
      vehicleType: 'SUV',
      pricePerDay: 2600,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 17,
      engineCapacity: 1497,
      color: 'Blue',
      location: 'Hyderabad',
      pickupLocation: 'Banjara Hills, Hyderabad',
      description: 'Stylish compact SUV with premium features. Bose sound system, ambient lighting, and 360-degree camera. Perfect for urban adventures.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof'],
      coordinates: { lat: 17.412, lng: 78.448 }
    },
    {
      name: 'Tata Harrier XZA Plus',
      registrationNumber: 'TS13IJ9012',
      brand: 'Tata',
      model: 'Harrier',
      year: 2023,
      vehicleType: 'SUV',
      pricePerDay: 3200,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      seats: 5,
      mileage: 16,
      engineCapacity: 1956,
      color: 'Grey',
      location: 'Hyderabad',
      pickupLocation: 'Jubilee Hills, Hyderabad',
      description: 'Bold SUV with Land Rover DNA. Panoramic sunroof, leather seats, and advanced safety features. Spacious cabin and powerful performance.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats'],
      coordinates: { lat: 17.431, lng: 78.407 }
    },
    {
      name: 'MG Hector Sharp',
      registrationNumber: 'TS14KL3456',
      brand: 'MG',
      model: 'Hector',
      year: 2024,
      vehicleType: 'SUV',
      pricePerDay: 2900,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 15,
      engineCapacity: 1450,
      color: 'Silver',
      location: 'Hyderabad',
      pickupLocation: 'Hitech City, Hyderabad',
      description: 'Internet-connected SUV with massive touchscreen and i-Smart technology. Voice commands, connected car features, and comfortable ride.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof'],
      coordinates: { lat: 17.45, lng: 78.381 }
    }
  ],
  // Owner 3 vehicles (Priya Sharma)
  [
    {
      name: 'Honda City ZX CVT',
      registrationNumber: 'TS15MN7890',
      brand: 'Honda',
      model: 'City',
      year: 2023,
      vehicleType: 'Sedan',
      pricePerDay: 2200,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 18,
      engineCapacity: 1498,
      color: 'White',
      location: 'Hyderabad',
      pickupLocation: 'Begumpet, Hyderabad',
      description: 'Premium sedan with legendary Honda reliability. Spacious rear seats, smooth CVT transmission, and excellent fuel economy. Perfect for business travel and family outings.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats'],
      coordinates: { lat: 17.437, lng: 78.465 }
    },
    {
      name: 'Hyundai Verna SX(O) Turbo',
      registrationNumber: 'TS16OP1234',
      brand: 'Hyundai',
      model: 'Verna',
      year: 2024,
      vehicleType: 'Sedan',
      pricePerDay: 2500,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 20,
      engineCapacity: 1482,
      color: 'Black',
      location: 'Hyderabad',
      pickupLocation: 'Secunderabad, Hyderabad',
      description: 'Sporty sedan with turbocharged performance. Dual-tone interior, ventilated seats, and ADAS features. Best-in-class rear seat comfort.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats', 'Ventilated Seats'],
      coordinates: { lat: 17.44, lng: 78.498 }
    },
    {
      name: 'Maruti Brezza ZXI Plus',
      registrationNumber: 'TS17QR5678',
      brand: 'Maruti',
      model: 'Brezza',
      year: 2023,
      vehicleType: 'SUV',
      pricePerDay: 1800,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 20,
      engineCapacity: 1462,
      color: 'Red',
      location: 'Hyderabad',
      pickupLocation: 'Mehdipatnam, Hyderabad',
      description: 'Compact SUV with excellent fuel efficiency and easy maneuverability. Smart hybrid technology, touchscreen infotainment, and spacious boot. Great for city commutes.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'ABS', 'Airbags', 'USB Charging', 'Power Steering', 'Music System'],
      coordinates: { lat: 17.396, lng: 78.431 }
    }
  ],
  // Owner 4 vehicles (Arjun Reddy)
  [
    {
      name: 'Toyota Innova Crysta ZX',
      registrationNumber: 'TS18ST9012',
      brand: 'Toyota',
      model: 'Innova Crysta',
      year: 2023,
      vehicleType: 'SUV',
      pricePerDay: 4000,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      seats: 7,
      mileage: 12,
      engineCapacity: 2393,
      color: 'Bronze',
      location: 'Hyderabad',
      pickupLocation: 'LB Nagar, Hyderabad',
      description: 'Premium MPV with captain seats and best-in-class comfort. Perfect for group travel and long road trips. Reliable Toyota build quality and low maintenance.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Leather Seats'],
      coordinates: { lat: 17.345, lng: 78.552 }
    },
    {
      name: 'Skoda Slavia Style',
      registrationNumber: 'TS19UV3456',
      brand: 'Skoda',
      model: 'Slavia',
      year: 2023,
      vehicleType: 'Sedan',
      pricePerDay: 2300,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 19,
      engineCapacity: 1498,
      color: 'White',
      location: 'Hyderabad',
      pickupLocation: 'Kukatpally, Hyderabad',
      description: 'European sedan with solid build quality and spacious interior. Virtual cockpit, ventilated seats, and premium audio. Excellent highway stability.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats', 'Ventilated Seats'],
      coordinates: { lat: 17.495, lng: 78.413 }
    },
    {
      name: 'Volkswagen Virtus GT Plus',
      registrationNumber: 'TS20WX7890',
      brand: 'Volkswagen',
      model: 'Virtus',
      year: 2024,
      vehicleType: 'Sedan',
      pricePerDay: 2400,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 18,
      engineCapacity: 1498,
      color: 'Blue',
      location: 'Hyderabad',
      pickupLocation: 'Ameerpet, Hyderabad',
      description: 'German engineering with sporty dynamics. Turbocharged engine, DSG transmission, and digital cockpit. Perfect blend of performance and comfort.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats'],
      coordinates: { lat: 17.437, lng: 78.448 }
    }
  ],
  // Owner 5 vehicles (Sneha Patel)
  [
    {
      name: 'Mahindra XUV700 AX7',
      registrationNumber: 'TS21YZ1234',
      brand: 'Mahindra',
      model: 'XUV700',
      year: 2024,
      vehicleType: 'SUV',
      pricePerDay: 3800,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      seats: 7,
      mileage: 16,
      engineCapacity: 2198,
      color: 'Black',
      location: 'Hyderabad',
      pickupLocation: 'Dilsukhnagar, Hyderabad',
      description: 'Tech-loaded SUV with dual screens and ADAS features. Powerful mHawk engine, panoramic sunroof, and spacious 7-seat configuration. Best value flagship SUV.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'ADAS', 'Leather Seats'],
      coordinates: { lat: 17.369, lng: 78.524 }
    },
    {
      name: 'Tata Nexon EV Max',
      registrationNumber: 'TS22AB5678',
      brand: 'Tata',
      model: 'Nexon EV',
      year: 2024,
      vehicleType: 'EV',
      pricePerDay: 2000,
      fuelType: 'Electric',
      transmission: 'Automatic',
      seats: 5,
      mileage: 0,
      engineCapacity: 0,
      color: 'Teal',
      location: 'Hyderabad',
      pickupLocation: 'Uppal, Hyderabad',
      description: 'India\'s favorite electric SUV with 437km range. Zero emissions, instant torque, and low running costs. Features connected car technology and fast charging capability.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof'],
      coordinates: { lat: 17.406, lng: 78.559 }
    },
    {
      name: 'BYD Atto 3 Premium',
      registrationNumber: 'TS23CD9012',
      brand: 'BYD',
      model: 'Atto 3',
      year: 2024,
      vehicleType: 'EV',
      pricePerDay: 3500,
      fuelType: 'Electric',
      transmission: 'Automatic',
      seats: 5,
      mileage: 0,
      engineCapacity: 0,
      color: 'White',
      location: 'Hyderabad',
      pickupLocation: 'Miyapur, Hyderabad',
      description: 'Premium electric SUV with Blade Battery technology. 521km range, panoramic sunroof, and rotating touchscreen. Futuristic design with spacious cabin.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats', 'Ventilated Seats'],
      coordinates: { lat: 17.496, lng: 78.374 }
    }
  ],
  // Owner 6 vehicles (Vikram Singh)
  [
    {
      name: 'BMW X1 sDrive20i',
      registrationNumber: 'TS24EF3456',
      brand: 'BMW',
      model: 'X1',
      year: 2023,
      vehicleType: 'Luxury',
      pricePerDay: 5500,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 15,
      engineCapacity: 1998,
      color: 'Blue',
      location: 'Hyderabad',
      pickupLocation: 'Film Nagar, Hyderabad',
      description: 'Luxury compact SUV with BMW driving dynamics. Premium leather interior, Harman Kardon audio, and connected drive features. Status symbol with practicality.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats', 'Ventilated Seats'],
      coordinates: { lat: 17.415, lng: 78.422 }
    },
    {
      name: 'Mercedes-Benz GLA 200',
      registrationNumber: 'TS25GH7890',
      brand: 'Mercedes-Benz',
      model: 'GLA',
      year: 2024,
      vehicleType: 'Luxury',
      pricePerDay: 6000,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 14,
      engineCapacity: 1332,
      color: 'Silver',
      location: 'Hyderabad',
      pickupLocation: 'Jubilee Hills, Hyderabad',
      description: 'Entry-level luxury SUV with Mercedes pedigree. MBUX system, ambient lighting, and premium finishes. Compact yet spacious with excellent ride quality.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats', 'Ventilated Seats'],
      coordinates: { lat: 17.431, lng: 78.407 }
    },
    {
      name: 'Audi Q3 Premium Plus',
      registrationNumber: 'TS26IJ1234',
      brand: 'Audi',
      model: 'Q3',
      year: 2023,
      vehicleType: 'Luxury',
      pricePerDay: 5800,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: 15,
      engineCapacity: 1984,
      color: 'Black',
      location: 'Hyderabad',
      pickupLocation: 'Banjara Hills, Hyderabad',
      description: 'German luxury crossover with Quattro styling. Virtual cockpit, panoramic sunroof, and Bang & Olufsen audio. Premium materials and refined driving experience.',
      features: ['Air Conditioning', 'Bluetooth Connectivity', 'GPS Navigation', 'Reverse Camera', 'Parking Sensors', 'ABS', 'Airbags', 'USB Charging', 'Cruise Control', 'Alloy Wheels', 'Power Steering', 'Music System', 'Sunroof', 'Leather Seats', 'Ventilated Seats'],
      coordinates: { lat: 17.412, lng: 78.448 }
    }
  ]
];

// Sample real car image URLs
const sampleCarImages = [
  'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1554744512-d6c603f27c54?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1626668893632-6f3d4466d22f?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1571127236794-81c0bbfe1ce3?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1542362567-b07e54358753?w=800&h=600&fit=crop'
];

async function seedData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const hashedPassword = await bcrypt.hash(PASSWORD, 10);
    console.log('🔐 Password hashed');

    // Create owners
    const createdOwners = [];
    for (const ownerData of owners) {
      // Check if user already exists
      let user = await User.findOne({ email: ownerData.email });
      
      if (user) {
        console.log(`⚠️ User ${ownerData.email} already exists, updating...`);
        user.name = ownerData.name;
        user.phone = ownerData.phone;
        user.password = hashedPassword;
        user.role = ownerData.role;
        await user.save();
      } else {
        user = await User.create({
          ...ownerData,
          password: hashedPassword
        });
        console.log(`✅ Created owner: ${ownerData.name} (${ownerData.email})`);
      }
      createdOwners.push(user);
    }

    console.log(`\n✅ Created/Updated ${createdOwners.length} owner accounts`);

    // Create vehicles for each owner
    let totalVehicles = 0;
    for (let i = 0; i < createdOwners.length; i++) {
      const owner = createdOwners[i];
      const vehicles = vehicleTemplates[i];

      for (const vehicleData of vehicles) {
        // Check if vehicle already exists
        const existingCar = await Car.findOne({ registrationNumber: vehicleData.registrationNumber });
        
        if (existingCar) {
          console.log(`⚠️ Vehicle ${vehicleData.registrationNumber} already exists, skipping`);
          continue;
        }

        // Assign 3 random images to each vehicle
        const shuffled = [...sampleCarImages].sort(() => 0.5 - Math.random());
        const selectedImages = shuffled.slice(0, 3).map((url, idx) => ({
          url,
          category: idx === 0 ? 'Front View' : idx === 1 ? 'Rear View' : 'Left Side View',
          isCover: idx === 0,
          order: idx
        }));

        await Car.create({
          ...vehicleData,
          owner: owner._id,
          images: selectedImages,
          available: true,
          isActive: true,
          isDeleted: false,
          minRentalDuration: 1,
          maxRentalDuration: 30,
          advanceBookingWindow: 90,
          instantBooking: false,
          ownerApprovalRequired: true
        });

        console.log(`✅ Created vehicle: ${vehicleData.name} for ${owner.name}`);
        totalVehicles++;
      }
    }

    console.log(`\n🎉 Seeding complete!`);
    console.log(`👥 Owners: ${createdOwners.length}`);
    console.log(`🚗 Vehicles: ${totalVehicles}`);

    // Summary
    console.log('\n📋 Owner Accounts:');
    createdOwners.forEach((owner, index) => {
      console.log(`${index + 1}. ${owner.name} - ${owner.email}`);
    });

    console.log('\n🔑 All accounts use password: RideAway@123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedData();
