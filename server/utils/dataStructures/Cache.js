/**
 * LRU Cache with Hash Map Implementation
 * Time Complexity: O(1) for get and set
 * Space Complexity: O(n) where n = cache size
 */

class CacheNode {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
    this.timestamp = Date.now();
    this.accessCount = 0;
  }
}

class LRUCache {
  /**
   * Initialize LRU Cache
   * @param {number} maxSize - Maximum cache size
   * @param {number} ttl - Time to live in milliseconds (default: 1 hour)
   */
  constructor(maxSize = 100, ttl = 3600000) {
    this.maxSize = maxSize;
    this.ttl = ttl;
    this.cache = new Map();
    this.head = new CacheNode(null, null); // Dummy head
    this.tail = new CacheNode(null, null); // Dummy tail
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  /**
   * Get value from cache
   * @param {string} key - Cache key
   * @returns {any} Cached value or null
   */
  get(key) {
    if (!this.cache.has(key)) {
      return null;
    }

    const node = this.cache.get(key);

    // Check if expired
    if (Date.now() - node.timestamp > this.ttl) {
      this.delete(key);
      return null;
    }

    // Move to most recent (end)
    this.moveToEnd(node);
    node.accessCount++;

    return node.value;
  }

  /**
   * Set value in cache
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   */
  set(key, value) {
    if (this.cache.has(key)) {
      // Update existing
      const node = this.cache.get(key);
      node.value = value;
      node.timestamp = Date.now();
      this.moveToEnd(node);
      return;
    }

    // Create new node
    const newNode = new CacheNode(key, value);
    this.cache.set(key, newNode);
    this.addToEnd(newNode);

    // Remove least recently used if cache is full
    if (this.cache.size > this.maxSize) {
      const lruNode = this.head.next;
      this.removeNode(lruNode);
      this.cache.delete(lruNode.key);
    }
  }

  /**
   * Delete a key from cache
   * @param {string} key - Cache key
   */
  delete(key) {
    if (!this.cache.has(key)) return;

    const node = this.cache.get(key);
    this.removeNode(node);
    this.cache.delete(key);
  }

  /**
   * Clear entire cache
   */
  clear() {
    this.cache.clear();
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  /**
   * Check if key exists and is not expired
   * @param {string} key - Cache key
   * @returns {boolean}
   */
  has(key) {
    if (!this.cache.has(key)) return false;

    const node = this.cache.get(key);
    if (Date.now() - node.timestamp > this.ttl) {
      this.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Get cache statistics
   * @returns {object} Cache stats
   */
  getStats() {
    let totalAccess = 0;
    let expiredCount = 0;

    for (let node of this.cache.values()) {
      totalAccess += node.accessCount;
      if (Date.now() - node.timestamp > this.ttl) {
        expiredCount++;
      }
    }

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      utilizationPercent: ((this.cache.size / this.maxSize) * 100).toFixed(2),
      totalAccess,
      expiredCount,
      hitRate: this.cache.size > 0 ? ((totalAccess / this.cache.size) * 100).toFixed(2) : 0
    };
  }

  /**
   * Clean expired entries
   * @returns {number} Number of entries removed
   */
  cleanExpired() {
    let removed = 0;
    const keysToDelete = [];

    for (let [key, node] of this.cache) {
      if (Date.now() - node.timestamp > this.ttl) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => this.delete(key));
    return keysToDelete.length;
  }

  // Private helper methods

  moveToEnd(node) {
    this.removeNode(node);
    this.addToEnd(node);
  }

  addToEnd(node) {
    node.prev = this.tail.prev;
    node.next = this.tail;
    this.tail.prev.next = node;
    this.tail.prev = node;
  }

  removeNode(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }
}

/**
 * Specialized User Cache
 */
class UserCache extends LRUCache {
  constructor(maxSize = 500, ttl = 3600000) {
    super(maxSize, ttl);
  }

  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {object} User data
   */
  getUser(userId) {
    return this.get(`user:${userId}`);
  }

  /**
   * Set user data
   * @param {string} userId - User ID
   * @param {object} userData - User data
   */
  setUser(userId, userData) {
    this.set(`user:${userId}`, userData);
  }

  /**
   * Invalidate user cache
   * @param {string} userId - User ID
   */
  invalidateUser(userId) {
    this.delete(`user:${userId}`);
  }
}

/**
 * Specialized Vehicle Cache
 */
class VehicleCache extends LRUCache {
  constructor(maxSize = 1000, ttl = 1800000) {
    super(maxSize, ttl);
  }

  /**
   * Get vehicle by ID
   * @param {string} vehicleId - Vehicle ID
   * @returns {object} Vehicle data
   */
  getVehicle(vehicleId) {
    return this.get(`vehicle:${vehicleId}`);
  }

  /**
   * Set vehicle data
   * @param {string} vehicleId - Vehicle ID
   * @param {object} vehicleData - Vehicle data
   */
  setVehicle(vehicleId, vehicleData) {
    this.set(`vehicle:${vehicleId}`, vehicleData);
  }

  /**
   * Invalidate vehicle cache
   * @param {string} vehicleId - Vehicle ID
   */
  invalidateVehicle(vehicleId) {
    this.delete(`vehicle:${vehicleId}`);
  }

  /**
   * Get all vehicles for an owner
   * @param {string} ownerId - Owner ID
   * @returns {array} Owner's vehicles
   */
  getOwnerVehicles(ownerId) {
    return this.get(`owner:${ownerId}:vehicles`);
  }

  /**
   * Set owner's vehicles
   * @param {string} ownerId - Owner ID
   * @param {array} vehicles - Owner's vehicles
   */
  setOwnerVehicles(ownerId, vehicles) {
    this.set(`owner:${ownerId}:vehicles`, vehicles);
  }

  /**
   * Invalidate owner's vehicle cache
   * @param {string} ownerId - Owner ID
   */
  invalidateOwnerVehicles(ownerId) {
    this.delete(`owner:${ownerId}:vehicles`);
  }
}

/**
 * Specialized Booking Cache
 */
class BookingCache extends LRUCache {
  constructor(maxSize = 500, ttl = 900000) {
    super(maxSize, ttl);
  }

  /**
   * Get booking by ID
   * @param {string} bookingId - Booking ID
   * @returns {object} Booking data
   */
  getBooking(bookingId) {
    return this.get(`booking:${bookingId}`);
  }

  /**
   * Set booking data
   * @param {string} bookingId - Booking ID
   * @param {object} bookingData - Booking data
   */
  setBooking(bookingId, bookingData) {
    this.set(`booking:${bookingId}`, bookingData);
  }

  /**
   * Invalidate booking cache
   * @param {string} bookingId - Booking ID
   */
  invalidateBooking(bookingId) {
    this.delete(`booking:${bookingId}`);
  }
}

module.exports = {
  LRUCache,
  UserCache,
  VehicleCache,
  BookingCache
};
