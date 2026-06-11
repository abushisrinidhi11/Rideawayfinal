/**
 * Union-Find (Disjoint Set Union) for Vehicle Networks
 * Time Complexity: O(α(n)) amortized where α is inverse Ackermann function
 * Space Complexity: O(n)
 */

class UnionFind {
  /**
   * Initialize Union-Find
   * @param {number} n - Number of elements
   */
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(0);
    this.size = Array(n).fill(1);
    this.components = n;
  }

  /**
   * Find the root of an element with path compression
   * @param {number} x - Element
   * @returns {number} Root element
   */
  find(x) {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]); // Path compression
    }
    return this.parent[x];
  }

  /**
   * Union two elements by rank
   * @param {number} x - First element
   * @param {number} y - Second element
   * @returns {boolean} True if union happened
   */
  union(x, y) {
    const px = this.find(x);
    const py = this.find(y);

    if (px === py) return false;

    // Union by rank
    if (this.rank[px] < this.rank[py]) {
      this.parent[px] = py;
      this.size[py] += this.size[px];
    } else if (this.rank[px] > this.rank[py]) {
      this.parent[py] = px;
      this.size[px] += this.size[py];
    } else {
      this.parent[py] = px;
      this.size[px] += this.size[py];
      this.rank[px]++;
    }

    this.components--;
    return true;
  }

  /**
   * Check if two elements are connected
   * @param {number} x - First element
   * @param {number} y - Second element
   * @returns {boolean}
   */
  isConnected(x, y) {
    return this.find(x) === this.find(y);
  }

  /**
   * Get size of component
   * @param {number} x - Element
   * @returns {number} Component size
   */
  getComponentSize(x) {
    return this.size[this.find(x)];
  }

  /**
   * Get number of components
   * @returns {number} Number of components
   */
  getComponentCount() {
    return this.components;
  }
}

/**
 * Vehicle Network using Union-Find
 * Groups vehicles by owner networks and sharing relationships
 */
class VehicleNetwork {
  constructor(vehicleCount) {
    this.uf = new UnionFind(vehicleCount);
    this.vehicleMap = new Map(); // vehicleId -> index
    this.indexMap = new Map(); // index -> vehicleId
    this.vehicleData = new Map(); // vehicleId -> vehicle object
    this.nextIndex = 0;
  }

  /**
   * Add vehicle to network
   * @param {string} vehicleId - Vehicle ID
   * @param {object} vehicleData - Vehicle data
   */
  addVehicle(vehicleId, vehicleData) {
    if (!this.vehicleMap.has(vehicleId)) {
      this.vehicleMap.set(vehicleId, this.nextIndex);
      this.indexMap.set(this.nextIndex, vehicleId);
      this.vehicleData.set(vehicleId, vehicleData);
      this.nextIndex++;
    }
  }

  /**
   * Connect two vehicles (same owner or shared fleet)
   * @param {string} vehicleId1 - First vehicle ID
   * @param {string} vehicleId2 - Second vehicle ID
   */
  connectVehicles(vehicleId1, vehicleId2) {
    const idx1 = this.vehicleMap.get(vehicleId1);
    const idx2 = this.vehicleMap.get(vehicleId2);

    if (idx1 !== undefined && idx2 !== undefined) {
      this.uf.union(idx1, idx2);
    }
  }

  /**
   * Get all vehicles in same network
   * @param {string} vehicleId - Vehicle ID
   * @returns {array} Vehicles in same network
   */
  getNetwork(vehicleId) {
    const idx = this.vehicleMap.get(vehicleId);
    if (idx === undefined) return [];

    const root = this.uf.find(idx);
    const network = [];

    for (let [index, id] of this.indexMap) {
      if (this.uf.find(index) === root) {
        network.push({
          vehicleId: id,
          data: this.vehicleData.get(id)
        });
      }
    }

    return network;
  }

  /**
   * Get all networks
   * @returns {array} All networks
   */
  getAllNetworks() {
    const networks = new Map();

    for (let [index, vehicleId] of this.indexMap) {
      const root = this.uf.find(index);
      if (!networks.has(root)) {
        networks.set(root, []);
      }
      networks.get(root).push({
        vehicleId,
        data: this.vehicleData.get(vehicleId)
      });
    }

    return Array.from(networks.values());
  }

  /**
   * Get network statistics
   * @returns {object} Network statistics
   */
  getNetworkStats() {
    const networks = this.getAllNetworks();
    const sizes = networks.map(n => n.length);

    return {
      totalNetworks: networks.length,
      totalVehicles: this.nextIndex,
      largestNetwork: Math.max(...sizes),
      smallestNetwork: Math.min(...sizes),
      averageNetworkSize: (this.nextIndex / networks.length).toFixed(2),
      networkDistribution: this._getDistribution(sizes)
    };
  }

  /**
   * Find vehicles by network size
   * @param {number} minSize - Minimum network size
   * @param {number} maxSize - Maximum network size
   * @returns {array} Networks matching criteria
   */
  findNetworksBySize(minSize, maxSize) {
    const networks = this.getAllNetworks();
    return networks.filter(n => n.length >= minSize && n.length <= maxSize);
  }

  /**
   * Get network connectivity info
   * @returns {object} Connectivity information
   */
  getConnectivityInfo() {
    const networks = this.getAllNetworks();
    const largestNetwork = networks.reduce((max, n) => 
      n.length > max.length ? n : max
    );

    return {
      isConnected: networks.length === 1,
      numberOfComponents: networks.length,
      largestComponentSize: largestNetwork.length,
      largestComponentPercent: ((largestNetwork.length / this.nextIndex) * 100).toFixed(2)
    };
  }

  // Private helper methods

  _getDistribution(sizes) {
    const distribution = {};
    sizes.forEach(size => {
      const bucket = `${size}-${size}`;
      distribution[bucket] = (distribution[bucket] || 0) + 1;
    });
    return distribution;
  }
}

module.exports = {
  UnionFind,
  VehicleNetwork
};
