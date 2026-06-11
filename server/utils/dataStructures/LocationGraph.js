/**
 * Location Graph for Nearby Vehicles
 * Uses spatial indexing and distance calculations
 * Time Complexity: O(n) for nearest neighbor search
 * Space Complexity: O(n)
 */

class LocationNode {
  constructor(vehicleId, lat, lng, vehicleData) {
    this.vehicleId = vehicleId;
    this.lat = lat;
    this.lng = lng;
    this.data = vehicleData;
    this.distance = 0; // Will be calculated
  }
}

class LocationGraph {
  constructor() {
    this.locations = new Map(); // vehicleId -> LocationNode
    this.gridSize = 0.01; // Grid cell size in degrees (~1km)
    this.grid = new Map(); // gridKey -> Set of vehicleIds
  }

  /**
   * Add vehicle location
   * @param {string} vehicleId - Vehicle ID
   * @param {number} lat - Latitude
   * @param {number} lng - Longitude
   * @param {object} vehicleData - Vehicle data
   */
  addLocation(vehicleId, lat, lng, vehicleData) {
    if (!lat || !lng) {
      throw new Error('Invalid coordinates');
    }

    const node = new LocationNode(vehicleId, lat, lng, vehicleData);
    this.locations.set(vehicleId, node);

    // Add to grid for spatial indexing
    const gridKey = this._getGridKey(lat, lng);
    if (!this.grid.has(gridKey)) {
      this.grid.set(gridKey, new Set());
    }
    this.grid.get(gridKey).add(vehicleId);
  }

  /**
   * Find nearby vehicles
   * @param {number} lat - User latitude
   * @param {number} lng - User longitude
   * @param {number} radiusKm - Search radius in kilometers
   * @param {number} limit - Maximum results
   * @returns {array} Nearby vehicles sorted by distance
   */
  findNearby(lat, lng, radiusKm = 50, limit = 20) {
    const radiusDegrees = radiusKm / 111; // Approximate conversion
    const nearby = [];

    // Search grid cells
    const gridKey = this._getGridKey(lat, lng);
    const cellsToSearch = this._getAdjacentCells(gridKey);

    for (let cellKey of cellsToSearch) {
      const vehicleIds = this.grid.get(cellKey);
      if (vehicleIds) {
        for (let vehicleId of vehicleIds) {
          const node = this.locations.get(vehicleId);
          const distance = this._calculateDistance(lat, lng, node.lat, node.lng);

          if (distance <= radiusKm) {
            nearby.push({
              vehicleId,
              distance: distance.toFixed(2),
              data: node.data
            });
          }
        }
      }
    }

    // Sort by distance and return top results
    return nearby
      .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))
      .slice(0, limit);
  }

  /**
   * Find vehicles in a bounding box
   * @param {number} minLat - Minimum latitude
   * @param {number} maxLat - Maximum latitude
   * @param {number} minLng - Minimum longitude
   * @param {number} maxLng - Maximum longitude
   * @returns {array} Vehicles in bounding box
   */
  findInBoundingBox(minLat, maxLat, minLng, maxLng) {
    const results = [];

    for (let [vehicleId, node] of this.locations) {
      if (node.lat >= minLat && node.lat <= maxLat &&
          node.lng >= minLng && node.lng <= maxLng) {
        results.push({
          vehicleId,
          lat: node.lat,
          lng: node.lng,
          data: node.data
        });
      }
    }

    return results;
  }

  /**
   * Get location clusters
   * @param {number} clusterRadiusKm - Cluster radius
   * @returns {array} Location clusters
   */
  getLocationClusters(clusterRadiusKm = 5) {
    const clusters = [];
    const visited = new Set();

    for (let [vehicleId, node] of this.locations) {
      if (visited.has(vehicleId)) continue;

      const cluster = {
        center: { lat: node.lat, lng: node.lng },
        vehicles: [],
        count: 0
      };

      // Find all vehicles within cluster radius
      for (let [otherId, otherNode] of this.locations) {
        if (!visited.has(otherId)) {
          const distance = this._calculateDistance(
            node.lat, node.lng,
            otherNode.lat, otherNode.lng
          );

          if (distance <= clusterRadiusKm) {
            cluster.vehicles.push({
              vehicleId: otherId,
              distance: distance.toFixed(2),
              data: otherNode.data
            });
            visited.add(otherId);
            cluster.count++;
          }
        }
      }

      if (cluster.count > 0) {
        clusters.push(cluster);
      }
    }

    return clusters.sort((a, b) => b.count - a.count);
  }

  /**
   * Get heat map data
   * @param {number} gridCellSize - Grid cell size in km
   * @returns {object} Heat map data
   */
  getHeatMap(gridCellSize = 1) {
    const heatMap = new Map();

    for (let [vehicleId, node] of this.locations) {
      const gridKey = this._getGridKey(node.lat, node.lng);
      const count = (heatMap.get(gridKey) || 0) + 1;
      heatMap.set(gridKey, count);
    }

    const result = [];
    for (let [gridKey, count] of heatMap) {
      const [lat, lng] = gridKey.split(',').map(Number);
      result.push({
        lat,
        lng,
        intensity: count,
        color: this._getHeatColor(count)
      });
    }

    return result;
  }

  /**
   * Get location statistics
   * @returns {object} Location statistics
   */
  getLocationStats() {
    const lats = [];
    const lngs = [];

    for (let node of this.locations.values()) {
      lats.push(node.lat);
      lngs.push(node.lng);
    }

    const avgLat = lats.reduce((a, b) => a + b, 0) / lats.length;
    const avgLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;

    return {
      totalVehicles: this.locations.size,
      centerLat: avgLat.toFixed(4),
      centerLng: avgLng.toFixed(4),
      gridCells: this.grid.size,
      vehiclesPerCell: (this.locations.size / this.grid.size).toFixed(2)
    };
  }

  /**
   * Update vehicle location
   * @param {string} vehicleId - Vehicle ID
   * @param {number} lat - New latitude
   * @param {number} lng - New longitude
   */
  updateLocation(vehicleId, lat, lng) {
    if (!this.locations.has(vehicleId)) {
      throw new Error('Vehicle not found');
    }

    const node = this.locations.get(vehicleId);
    
    // Remove from old grid
    const oldGridKey = this._getGridKey(node.lat, node.lng);
    this.grid.get(oldGridKey).delete(vehicleId);

    // Update coordinates
    node.lat = lat;
    node.lng = lng;

    // Add to new grid
    const newGridKey = this._getGridKey(lat, lng);
    if (!this.grid.has(newGridKey)) {
      this.grid.set(newGridKey, new Set());
    }
    this.grid.get(newGridKey).add(vehicleId);
  }

  /**
   * Remove location
   * @param {string} vehicleId - Vehicle ID
   */
  removeLocation(vehicleId) {
    if (!this.locations.has(vehicleId)) return;

    const node = this.locations.get(vehicleId);
    const gridKey = this._getGridKey(node.lat, node.lng);
    this.grid.get(gridKey).delete(vehicleId);
    this.locations.delete(vehicleId);
  }

  /**
   * Clear all locations
   */
  clear() {
    this.locations.clear();
    this.grid.clear();
  }

  // Private helper methods

  _calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  _getGridKey(lat, lng) {
    const gridLat = Math.floor(lat / this.gridSize) * this.gridSize;
    const gridLng = Math.floor(lng / this.gridSize) * this.gridSize;
    return `${gridLat.toFixed(2)},${gridLng.toFixed(2)}`;
  }

  _getAdjacentCells(gridKey) {
    const [lat, lng] = gridKey.split(',').map(Number);
    const cells = [];

    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const newLat = (lat + i * this.gridSize).toFixed(2);
        const newLng = (lng + j * this.gridSize).toFixed(2);
        cells.push(`${newLat},${newLng}`);
      }
    }

    return cells;
  }

  _getHeatColor(intensity) {
    if (intensity < 2) return '#00FF00'; // Green
    if (intensity < 5) return '#FFFF00'; // Yellow
    if (intensity < 10) return '#FF8800'; // Orange
    return '#FF0000'; // Red
  }
}

module.exports = LocationGraph;
