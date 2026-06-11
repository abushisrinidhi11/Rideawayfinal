// server/services/recommendation/contentBasedEngine.js
const Car = require('../../models/Car');

/**
 * Compute a simple similarity score between a vehicle and a set of preference tags.
 * Score is based on overlap of tags (brand, vehicleType, fuelType, price range, location, searchTags).
 * Returns an array of { vehicle, score } sorted descending.
 */
async function getContentBasedRecommendations(preferences, limit = 20) {
  // Load all vehicles (in production you would use a more efficient query/aggregation)
  const vehicles = await Car.find().lean();
  const prefTags = new Set(preferences.tags || []);

  const scored = vehicles.map(v => {
    const vehicleTags = new Set([
      v.brand?.toLowerCase(),
      v.vehicleType?.toLowerCase(),
      v.fuelType?.toLowerCase(),
      v.location?.toLowerCase(),
      ...(v.searchTags || [])
    ]);
    // Simple Jaccard similarity
    const intersection = [...prefTags].filter(t => vehicleTags.has(t)).length;
    const union = new Set([...prefTags, ...vehicleTags]).size;
    const score = union === 0 ? 0 : intersection / union;
    return { vehicle: v, score };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

module.exports = { getContentBasedRecommendations };
