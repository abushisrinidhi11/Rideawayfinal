// server/services/recommendation/cacheKeys.js
module.exports = {
  personalized: (userId) => `recommendations:${userId}`,
  similar: (vehicleId) => `similar:${vehicleId}`,
  trending: (window) => `trending:${window}`,
  recentlyViewed: (userId) => `recently-viewed:${userId}`,
  // collaborative matrices
  userViewed: (userId) => `rec:user:${userId}:viewed`,
  vehicleViewedBy: (vehicleId) => `rec:vehicle:${vehicleId}:viewedBy`
};
