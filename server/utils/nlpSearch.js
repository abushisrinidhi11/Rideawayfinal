// Simple NLP parser for vehicle search queries
// Extracts brands, vehicle types, locations, budget signals from free text

const VEHICLE_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Truck', 'Van', 'Luxury', 'Sports', 'Convertible', 'MUV', 'Coupe'];
const POPULAR_BRANDS = ['Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes', 'Audi', 'Hyundai', 'Maruti', 'Mahindra', 'Tata', 'Kia', 'Volkswagen', 'Skoda', 'Nissan', 'Renault'];
const BUDGET_KEYWORDS = {
  cheap: { max: 1500 },
  affordable: { max: 2500 },
  budget: { max: 2000 },
  economy: { max: 2000 },
  premium: { min: 4000 },
  luxury: { min: 6000 },
  expensive: { min: 5000 },
  low: { max: 2000 },
  high: { min: 5000 }
};
const PRICE_PATTERN = /(?:rs\.?|₹|inr)?\s*(\d{3,5})(?:\s*(?:per\s*day|daily|\/day))?/gi;

function parseSearchQuery(query) {
  if (!query || typeof query !== 'string') return null;
  const lower = query.toLowerCase();
  const tokens = lower.split(/\s+/);

  const result = {
    brands: [],
    vehicleTypes: [],
    locations: [],
    budget: { min: null, max: null },
    keywords: [],
    intent: 'browse'
  };

  // Detect brands
  POPULAR_BRANDS.forEach(brand => {
    if (lower.includes(brand.toLowerCase())) {
      result.brands.push(brand);
    }
  });

  // Detect vehicle types
  VEHICLE_TYPES.forEach(type => {
    if (lower.includes(type.toLowerCase())) {
      result.vehicleTypes.push(type);
    }
  });

  // Detect budget keywords
  Object.entries(BUDGET_KEYWORDS).forEach(([kw, range]) => {
    if (lower.includes(kw)) {
      if (range.min !== undefined) result.budget.min = range.min;
      if (range.max !== undefined) result.budget.max = range.max;
      result.keywords.push(kw);
    }
  });

  // Detect numeric prices
  let match;
  while ((match = PRICE_PATTERN.exec(query)) !== null) {
    const val = parseInt(match[1]);
    if (val < 100) continue; // skip low numbers
    if (val > 10000) {
      result.budget.max = val;
    } else if (val < 2000) {
      result.budget.max = val;
    } else {
      result.budget.min = val * 0.8;
      result.budget.max = val * 1.2;
    }
  }

  // Detect location intent (cities, states)
  const locationPatterns = /(?:in|near|around|at)\s+([a-z\s]+?)(?:\s+(?:with|under|for|and|\d|$))/i;
  const locMatch = query.match(locationPatterns);
  if (locMatch) {
    result.locations.push(locMatch[1].trim());
  }

  // Detect intent
  if (lower.includes('book') || lower.includes('rent') || lower.includes('hire')) {
    result.intent = 'rent';
  } else if (lower.includes('buy') || lower.includes('purchase')) {
    result.intent = 'buy';
  } else if (lower.includes('compare')) {
    result.intent = 'compare';
  }

  // Seat count
  const seatMatch = lower.match(/(\d)\s*seater?/);
  if (seatMatch) {
    result.seats = parseInt(seatMatch[1]);
  }

  // Fuel type
  if (lower.includes('electric') || lower.includes('ev')) result.fuelType = 'Electric';
  else if (lower.includes('diesel')) result.fuelType = 'Diesel';
  else if (lower.includes('petrol') || lower.includes('gasoline')) result.fuelType = 'Gasoline';
  else if (lower.includes('hybrid')) result.fuelType = 'Hybrid';

  // Transmission
  if (lower.includes('automatic')) result.transmission = 'Automatic';
  else if (lower.includes('manual')) result.transmission = 'Manual';

  return result;
}

module.exports = { parseSearchQuery, VEHICLE_TYPES, POPULAR_BRANDS };
