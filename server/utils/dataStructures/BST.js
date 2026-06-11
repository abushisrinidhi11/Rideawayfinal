/**
 * Binary Search Tree (BST) for Price Range Filtering
 * Time Complexity: O(log n) for search, O(n) worst case
 * Space Complexity: O(n)
 */

class BSTNode {
  constructor(vehicle) {
    this.vehicle = vehicle;
    this.price = vehicle.pricePerDay;
    this.left = null;
    this.right = null;
    this.height = 1;
  }
}

class VehiclePriceBST {
  constructor() {
    this.root = null;
    this.size = 0;
  }

  /**
   * Insert a vehicle into BST
   * @param {object} vehicle - Vehicle object with pricePerDay
   */
  insert(vehicle) {
    if (!vehicle || !vehicle.pricePerDay) {
      throw new Error('Invalid vehicle data');
    }
    this.root = this._insertNode(this.root, vehicle);
    this.size++;
  }

  /**
   * Find vehicles within price range
   * @param {number} minPrice - Minimum price
   * @param {number} maxPrice - Maximum price
   * @returns {array} Vehicles in price range
   */
  findInRange(minPrice, maxPrice) {
    if (minPrice > maxPrice) {
      throw new Error('minPrice must be <= maxPrice');
    }

    const result = [];
    this._rangeSearch(this.root, minPrice, maxPrice, result);
    return result;
  }

  /**
   * Find vehicles below price
   * @param {number} maxPrice - Maximum price
   * @returns {array} Vehicles below price
   */
  findBelow(maxPrice) {
    const result = [];
    this._findBelow(this.root, maxPrice, result);
    return result;
  }

  /**
   * Find vehicles above price
   * @param {number} minPrice - Minimum price
   * @returns {array} Vehicles above price
   */
  findAbove(minPrice) {
    const result = [];
    this._findAbove(this.root, minPrice, result);
    return result;
  }

  /**
   * Get vehicles sorted by price
   * @returns {array} All vehicles sorted by price
   */
  getSortedByPrice() {
    const result = [];
    this._inorderTraversal(this.root, result);
    return result;
  }

  /**
   * Get price statistics
   * @returns {object} Price statistics
   */
  getPriceStatistics() {
    if (this.size === 0) {
      return { min: 0, max: 0, avg: 0, median: 0 };
    }

    const sorted = this.getSortedByPrice();
    const prices = sorted.map(v => v.pricePerDay);

    const min = prices[0];
    const max = prices[prices.length - 1];
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    const median = prices[Math.floor(prices.length / 2)];

    return {
      min: Math.round(min),
      max: Math.round(max),
      avg: Math.round(avg),
      median: Math.round(median),
      count: prices.length
    };
  }

  /**
   * Get price distribution
   * @param {number} bucketSize - Size of each price bucket
   * @returns {object} Distribution data
   */
  getPriceDistribution(bucketSize = 1000) {
    const sorted = this.getSortedByPrice();
    const distribution = {};

    sorted.forEach(vehicle => {
      const bucket = Math.floor(vehicle.pricePerDay / bucketSize) * bucketSize;
      const key = `${bucket}-${bucket + bucketSize}`;
      distribution[key] = (distribution[key] || 0) + 1;
    });

    return distribution;
  }

  /**
   * Get vehicles by price tier
   * @returns {object} Vehicles grouped by tier
   */
  getByPriceTier() {
    const stats = this.getPriceStatistics();
    const avg = stats.avg;

    const tiers = {
      budget: [],      // < avg * 0.7
      standard: [],    // avg * 0.7 to avg * 1.3
      premium: [],     // avg * 1.3 to avg * 2
      luxury: []       // > avg * 2
    };

    const sorted = this.getSortedByPrice();
    sorted.forEach(vehicle => {
      const price = vehicle.pricePerDay;
      if (price < avg * 0.7) {
        tiers.budget.push(vehicle);
      } else if (price < avg * 1.3) {
        tiers.standard.push(vehicle);
      } else if (price < avg * 2) {
        tiers.premium.push(vehicle);
      } else {
        tiers.luxury.push(vehicle);
      }
    });

    return tiers;
  }

  /**
   * Clear the BST
   */
  clear() {
    this.root = null;
    this.size = 0;
  }

  /**
   * Get BST size
   * @returns {number} Number of vehicles
   */
  getSize() {
    return this.size;
  }

  // Private helper methods

  _insertNode(node, vehicle) {
    if (node === null) {
      return new BSTNode(vehicle);
    }

    if (vehicle.pricePerDay < node.price) {
      node.left = this._insertNode(node.left, vehicle);
    } else {
      node.right = this._insertNode(node.right, vehicle);
    }

    return node;
  }

  _rangeSearch(node, min, max, result) {
    if (node === null) return;

    // If current price is in range, add to result
    if (node.price >= min && node.price <= max) {
      result.push(node.vehicle);
    }

    // Search left subtree if min is less than current price
    if (min < node.price) {
      this._rangeSearch(node.left, min, max, result);
    }

    // Search right subtree if max is greater than current price
    if (max > node.price) {
      this._rangeSearch(node.right, min, max, result);
    }
  }

  _findBelow(node, maxPrice, result) {
    if (node === null) return;

    if (node.price <= maxPrice) {
      result.push(node.vehicle);
      this._findBelow(node.right, maxPrice, result);
    }

    this._findBelow(node.left, maxPrice, result);
  }

  _findAbove(node, minPrice, result) {
    if (node === null) return;

    if (node.price >= minPrice) {
      result.push(node.vehicle);
      this._findAbove(node.left, minPrice, result);
    }

    this._findAbove(node.right, minPrice, result);
  }

  _inorderTraversal(node, result) {
    if (node === null) return;

    this._inorderTraversal(node.left, result);
    result.push(node.vehicle);
    this._inorderTraversal(node.right, result);
  }
}

module.exports = VehiclePriceBST;
