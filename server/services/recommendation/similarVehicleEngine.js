// server/services/recommendation/similarVehicleEngine.js
const Car = require('../../models/Car');
const { generateKey, getOrSet } = require('../../services/cacheService');

/**
 * Compute similarity between two vehicles based on multiple factors.
 * Returns top N similar vehicles for a given vehicleId.
 */
async function getSimilarVehicles(vehicleId, limit = 10) {
  const cacheKey = generateKey('similar', { vehicleId, limit });
  return await getOrSet(cacheKey, async () => {
    const target = await Car.findById(vehicleId).lean();
    if (!target) return [];
    const all = await Car.find({ _id: { $ne: vehicleId } }).lean();
    const targetTags = new Set([
      target.brand?.toLowerCase(),
      target.vehicleType?.toLowerCase(),
      target.fuelType?.toLowerCase(),
      ...(target.searchTags || [])
    ]);
    const scores = all.map(v => {
      // Brand similarity
      const brandScore = v.brand?.toLowerCase() === target.brand?.toLowerCase() ? 1 : 0;
      // Vehicle type similarity
      const typeScore = v.vehicleType?.toLowerCase() === target.vehicleType?.toLowerCase() ? 1 : 0;
      // Price similarity (within 20% range)
      const priceDiff = Math.abs((v.pricePerDay || 0) - (target.pricePerDay || 0));
      const priceScore = priceDiff <= (target.pricePerDay * 0.2) ? 1 : 0;
      // Location similarity (exact match)
      const locationScore = v.location?.toLowerCase() === target.location?.toLowerCase() ? 1 : 0;
      // Tag overlap (Jaccard)
      const vehicleTags = new Set([
        v.brand?.toLowerCase(),
        v.vehicleType?.toLowerCase(),
        v.fuelType?.toLowerCase(),
        ...(v.searchTags || [])
      ]);
      const intersection = [...targetTags].filter(t => vehicleTags.has(t)).length;
      const union = new Set([...targetTags, ...vehicleTags]).size;
      const tagScore = union === 0 ? 0 : intersection / union;
      // Weighted total (weights sum to 1)
      const totalScore =
        0.25 * brandScore +
        0.20 * typeScore +
        0.20 * priceScore +
        0.10 * locationScore +
        0.25 * tagScore;
      return { vehicle: v, score: totalScore };
    });
    return scores.sort((a, b) => b.score - a.score).slice(0, limit);
  }, 900); // 15 min TTL
}

module.exports = { getSimilarVehicles };
