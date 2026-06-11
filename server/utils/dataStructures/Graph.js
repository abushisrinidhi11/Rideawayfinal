/**
 * Graph Data Structure for Recommendations
 * Implements collaborative filtering using user-vehicle relationships
 * Time Complexity: O(V + E) for traversal
 * Space Complexity: O(V + E)
 */

class RecommendationGraph {
  constructor() {
    this.graph = new Map(); // userId -> Set of vehicleIds
    this.vehicleGraph = new Map(); // vehicleId -> Set of userIds
    this.vehicleData = new Map(); // vehicleId -> vehicle object
    this.userData = new Map(); // userId -> user object
  }

  /**
   * Add user-vehicle relationship (booking)
   * @param {string} userId - User ID
   * @param {string} vehicleId - Vehicle ID
   * @param {object} vehicleData - Vehicle data
   */
  addUserVehicleEdge(userId, vehicleId, vehicleData = null) {
    // Add to user graph
    if (!this.graph.has(userId)) {
      this.graph.set(userId, new Set());
    }
    this.graph.get(userId).add(vehicleId);

    // Add to vehicle graph
    if (!this.vehicleGraph.has(vehicleId)) {
      this.vehicleGraph.set(vehicleId, new Set());
    }
    this.vehicleGraph.get(vehicleId).add(userId);

    // Store vehicle data
    if (vehicleData) {
      this.vehicleData.set(vehicleId, vehicleData);
    }
  }

  /**
   * Get recommendations for a user (collaborative filtering)
   * @param {string} userId - User ID
   * @param {number} limit - Number of recommendations
   * @returns {array} Recommended vehicles
   */
  getRecommendations(userId, limit = 10) {
    if (!this.graph.has(userId)) {
      return [];
    }

    const userVehicles = this.graph.get(userId);
    const recommendations = new Map();

    // Find similar users (users who booked same vehicles)
    const similarUsers = new Set();
    for (let vehicleId of userVehicles) {
      if (this.vehicleGraph.has(vehicleId)) {
        for (let otherUserId of this.vehicleGraph.get(vehicleId)) {
          if (otherUserId !== userId) {
            similarUsers.add(otherUserId);
          }
        }
      }
    }

    // Collect recommendations from similar users
    for (let similarUserId of similarUsers) {
      const similarUserVehicles = this.graph.get(similarUserId) || new Set();
      
      for (let vehicleId of similarUserVehicles) {
        if (!userVehicles.has(vehicleId)) {
          const score = (recommendations.get(vehicleId) || 0) + 1;
          recommendations.set(vehicleId, score);
        }
      }
    }

    // Sort by score and return top recommendations
    return Array.from(recommendations.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([vehicleId, score]) => ({
        vehicleId,
        score,
        data: this.vehicleData.get(vehicleId)
      }));
  }

  /**
   * Get similar vehicles
   * @param {string} vehicleId - Vehicle ID
   * @param {number} limit - Number of similar vehicles
   * @returns {array} Similar vehicles
   */
  getSimilarVehicles(vehicleId, limit = 5) {
    if (!this.vehicleGraph.has(vehicleId)) {
      return [];
    }

    const vehicleUsers = this.vehicleGraph.get(vehicleId);
    const similarVehicles = new Map();

    // Find vehicles booked by same users
    for (let userId of vehicleUsers) {
      const userVehicles = this.graph.get(userId) || new Set();
      
      for (let otherId of userVehicles) {
        if (otherId !== vehicleId) {
          const score = (similarVehicles.get(otherId) || 0) + 1;
          similarVehicles.set(otherId, score);
        }
      }
    }

    // Sort by score and return top similar vehicles
    return Array.from(similarVehicles.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id, score]) => ({
        vehicleId: id,
        similarity: score,
        data: this.vehicleData.get(id)
      }));
  }

  /**
   * Get trending vehicles
   * @param {number} limit - Number of trending vehicles
   * @returns {array} Trending vehicles
   */
  getTrendingVehicles(limit = 10) {
    const vehiclePopularity = new Map();

    // Count bookings for each vehicle
    for (let [vehicleId, users] of this.vehicleGraph) {
      vehiclePopularity.set(vehicleId, users.size);
    }

    // Sort by popularity
    return Array.from(vehiclePopularity.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([vehicleId, bookingCount]) => ({
        vehicleId,
        bookingCount,
        data: this.vehicleData.get(vehicleId)
      }));
  }

  /**
   * Get user preferences
   * @param {string} userId - User ID
   * @returns {object} User preferences
   */
  getUserPreferences(userId) {
    if (!this.graph.has(userId)) {
      return null;
    }

    const userVehicles = this.graph.get(userId);
    const preferences = {
      totalBookings: userVehicles.size,
      vehicleTypes: {},
      brands: {},
      priceRange: { min: Infinity, max: 0, avg: 0 }
    };

    let totalPrice = 0;

    for (let vehicleId of userVehicles) {
      const vehicle = this.vehicleData.get(vehicleId);
      if (vehicle) {
        // Count vehicle types
        if (vehicle.vehicleType) {
          preferences.vehicleTypes[vehicle.vehicleType] = 
            (preferences.vehicleTypes[vehicle.vehicleType] || 0) + 1;
        }

        // Count brands
        if (vehicle.brand) {
          preferences.brands[vehicle.brand] = 
            (preferences.brands[vehicle.brand] || 0) + 1;
        }

        // Track price range
        if (vehicle.pricePerDay) {
          preferences.priceRange.min = Math.min(
            preferences.priceRange.min,
            vehicle.pricePerDay
          );
          preferences.priceRange.max = Math.max(
            preferences.priceRange.max,
            vehicle.pricePerDay
          );
          totalPrice += vehicle.pricePerDay;
        }
      }
    }

    preferences.priceRange.avg = Math.round(totalPrice / userVehicles.size);

    return preferences;
  }

  /**
   * Get network statistics
   * @returns {object} Network statistics
   */
  getNetworkStats() {
    const userCount = this.graph.size;
    const vehicleCount = this.vehicleGraph.size;
    let totalEdges = 0;

    for (let users of this.vehicleGraph.values()) {
      totalEdges += users.size;
    }

    return {
      totalUsers: userCount,
      totalVehicles: vehicleCount,
      totalBookings: totalEdges,
      averageBookingsPerUser: (totalEdges / userCount).toFixed(2),
      averageBookingsPerVehicle: (totalEdges / vehicleCount).toFixed(2)
    };
  }

  /**
   * Clear the graph
   */
  clear() {
    this.graph.clear();
    this.vehicleGraph.clear();
    this.vehicleData.clear();
    this.userData.clear();
  }
}

module.exports = RecommendationGraph;
