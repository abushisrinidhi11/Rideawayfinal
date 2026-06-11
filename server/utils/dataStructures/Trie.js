/**
 * Trie Data Structure for Fast Search Autocomplete
 * Time Complexity: O(m) where m = prefix length
 * Space Complexity: O(ALPHABET_SIZE * N * M) where N = number of words, M = word length
 */

class TrieNode {
  constructor() {
    this.children = new Map();
    this.isEndOfWord = false;
    this.vehicles = [];
    this.frequency = 0; // For ranking popular searches
  }
}

class VehicleSearchTrie {
  constructor() {
    this.root = new TrieNode();
  }

  /**
   * Insert a vehicle into the Trie
   * @param {string} vehicleName - Name of the vehicle
   * @param {object} vehicleData - Complete vehicle data
   */
  insert(vehicleName, vehicleData) {
    if (!vehicleName) return;

    let node = this.root;
    const normalizedName = vehicleName.toLowerCase().trim();

    // Insert each character
    for (let char of normalizedName) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode());
      }
      node = node.children.get(char);
    }

    node.isEndOfWord = true;
    node.frequency++;

    // Store vehicle data at the end node
    if (!node.vehicles.find(v => v._id === vehicleData._id)) {
      node.vehicles.push(vehicleData);
    }
  }

  /**
   * Search for vehicles by prefix (autocomplete)
   * @param {string} prefix - Search prefix
   * @returns {array} Array of matching vehicles
   */
  search(prefix) {
    if (!prefix) return [];

    let node = this.root;
    const normalizedPrefix = prefix.toLowerCase().trim();

    // Navigate to the end of prefix
    for (let char of normalizedPrefix) {
      if (!node.children.has(char)) {
        return []; // No matches
      }
      node = node.children.get(char);
    }

    // Get all vehicles from this node and below
    return this.getAllVehicles(node);
  }

  /**
   * Get all vehicles under a node (DFS)
   * @param {TrieNode} node - Starting node
   * @returns {array} All vehicles under this node
   */
  getAllVehicles(node) {
    const vehicles = [];
    const visited = new Set();

    const dfs = (currentNode) => {
      if (currentNode.vehicles) {
        currentNode.vehicles.forEach(vehicle => {
          if (!visited.has(vehicle._id)) {
            vehicles.push(vehicle);
            visited.add(vehicle._id);
          }
        });
      }

      for (let child of currentNode.children.values()) {
        dfs(child);
      }
    };

    dfs(node);
    return vehicles;
  }

  /**
   * Get autocomplete suggestions with ranking
   * @param {string} prefix - Search prefix
   * @param {number} limit - Maximum suggestions to return
   * @returns {array} Top suggestions
   */
  getAutocompleteSuggestions(prefix, limit = 10) {
    const vehicles = this.search(prefix);

    // Sort by frequency (popular searches first)
    return vehicles
      .sort((a, b) => {
        // Sort by rating first, then by frequency
        const ratingDiff = (b.rating || 0) - (a.rating || 0);
        return ratingDiff !== 0 ? ratingDiff : (b.bookingCount || 0) - (a.bookingCount || 0);
      })
      .slice(0, limit)
      .map(vehicle => ({
        _id: vehicle._id,
        name: vehicle.name,
        brand: vehicle.brand,
        model: vehicle.model,
        pricePerDay: vehicle.pricePerDay,
        rating: vehicle.rating,
        image: vehicle.images?.[0]
      }));
  }

  /**
   * Search by brand
   * @param {string} brand - Brand name
   * @returns {array} All vehicles of this brand
   */
  searchByBrand(brand) {
    return this.search(brand);
  }

  /**
   * Search by model
   * @param {string} model - Model name
   * @returns {array} All vehicles of this model
   */
  searchByModel(model) {
    return this.search(model);
  }

  /**
   * Clear the Trie
   */
  clear() {
    this.root = new TrieNode();
  }

  /**
   * Delete a vehicle entry from the Trie.
   * @param {string} term - The term (name/brand/model) to remove.
   * @param {string|ObjectId} vehicleId - The vehicle's unique identifier.
   */
  delete(term, vehicleId) {
    if (!term) return false;
    const normalized = term.toLowerCase().trim();
    let node = this.root;
    const stack = [];
    // Traverse to the node for the term
    for (let char of normalized) {
      if (!node.children.has(char)) return false;
      stack.push({ parent: node, char });
      node = node.children.get(char);
    }
    // Remove vehicle from the node's list
    if (node.vehicles) {
      const originalLen = node.vehicles.length;
      node.vehicles = node.vehicles.filter(v => v._id.toString() !== vehicleId.toString());
      if (node.vehicles.length === originalLen) return false; // not found
    }
    // Prune empty nodes upwards
    while (stack.length) {
      const { parent, char } = stack.pop();
      const child = parent.children.get(char);
      if (child.vehicles.length === 0 && child.children.size === 0) {
        parent.children.delete(char);
      } else {
        break;
      }
    }
    return true;
  }

  /**
   * Get Trie statistics
   * @returns {object} Statistics about the Trie
   */
  getStats() {
    let nodeCount = 0;
    let vehicleCount = 0;
    const visited = new Set();

    const dfs = (node) => {
      nodeCount++;
      if (node.vehicles) {
        node.vehicles.forEach(v => {
          if (!visited.has(v._id)) {
            vehicleCount++;
            visited.add(v._id);
          }
        });
      }

      for (let child of node.children.values()) {
        dfs(child);
      }
    };

    dfs(this.root);

    return {
      totalNodes: nodeCount,
      totalVehicles: vehicleCount,
      memoryUsage: `~${(nodeCount * 100) / 1024}KB` // Rough estimate
    };
  }
}

module.exports = VehicleSearchTrie;
