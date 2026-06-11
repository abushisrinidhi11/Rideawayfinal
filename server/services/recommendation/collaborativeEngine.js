// server/services/recommendation/collaborativeEngine.js
const UserBehavior = require('../../models/UserBehavior');
const { getOrSet, generateKey } = require('../../services/cacheService');

/**
 * Compute collaborative recommendations for a user based on co‑occurrence of vehicle interactions.
 * Returns an array of { vehicleId, score } sorted descending.
 */
async function getCollaborativeRecommendations(userId, limit = 20) {
  const cacheKey = generateKey('rec:collab', { userId, limit });
  return await getOrSet(cacheKey, async () => {
    // Step 1: Get all vehicles the user has interacted with (view, wishlist, booking)
    const userBehaviors = await UserBehavior.find({ userId }).lean();
    const interactedVehicleIds = new Set(userBehaviors.map(b => b.vehicleId.toString());

    // Step 2: Find other users who interacted with the same vehicles
    const otherBehaviors = await UserBehavior.find({
      vehicleId: { $in: Array.from(interactedVehicleIds) },
      userId: { $ne: userId }
    }).lean();

    // Map of otherUserId -> Set of vehicles they interacted with
    const otherUserMap = {};
    otherBehaviors.forEach(b => {
      const uid = b.userId.toString();
      if (!otherUserMap[uid]) otherUserMap[uid] = new Set();
      otherUserMap[uid].add(b.vehicleId.toString());
    });

    // Step 3: Count co‑occurrence of vehicles not already seen by the target user
    const recommendationScores = {};
    Object.values(otherUserMap).forEach(vehicleSet => {
      vehicleSet.forEach(vid => {
        if (!interactedVehicleIds.has(vid)) {
          recommendationScores[vid] = (recommendationScores[vid] || 0) + 1;
        }
      });
    });

    // Convert to sorted array
    const recommendations = Object.entries(recommendationScores)
      .map(([vehicleId, score]) => ({ vehicleId, score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    return recommendations;
  }, 300); // 5‑minute cache
}

module.exports = { getCollaborativeRecommendations };
