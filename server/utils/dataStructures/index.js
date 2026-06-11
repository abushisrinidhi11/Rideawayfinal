/**
 * Data Structures Module
 * Exports all optimized data structures for the application
 * 
 * Phase 1: High Priority (Implemented)
 * - Trie: Search autocomplete
 * - LRU Cache: Data caching
 * - Priority Queue: Booking/notification management
 * 
 * Phase 2: Analytics (Implemented)
 * - Fenwick Tree: Revenue analytics
 * - BST: Price filtering
 * - Graph: Recommendations
 * 
 * Phase 3: Advanced (Implemented)
 * - Location Graph: Nearby vehicles
 * - Union-Find: Vehicle networks
 * - Linked List: Activity feeds
 */

// Phase 1: High Priority
const VehicleSearchTrie = require('./Trie');
const {
  LRUCache,
  UserCache,
  VehicleCache,
  BookingCache
} = require('./Cache');
const {
  PriorityQueue,
  BookingPriorityQueue,
  NotificationPriorityQueue,
  TaskPriorityQueue
} = require('./PriorityQueue');

// Phase 2: Analytics
const { FenwickTree, RevenueAnalytics } = require('./FenwickTree');
const VehiclePriceBST = require('./BST');
const RecommendationGraph = require('./Graph');

// Phase 3: Advanced
const LocationGraph = require('./LocationGraph');
const { UnionFind, VehicleNetwork } = require('./UnionFind');
const { ActivityFeed, BookingActivityFeed } = require('./LinkedList');

// Initialize global caches
const userCache = new UserCache(500, 3600000); // 1 hour TTL
const vehicleCache = new VehicleCache(1000, 1800000); // 30 minutes TTL
const bookingCache = new BookingCache(500, 900000); // 15 minutes TTL

// Initialize global queues
const bookingQueue = new BookingPriorityQueue();
const notificationQueue = new NotificationPriorityQueue();
const taskQueue = new TaskPriorityQueue();

// Initialize search Trie
const vehicleSearchTrie = new VehicleSearchTrie();

// Initialize analytics structures
const revenueAnalytics = new RevenueAnalytics(30); // 30 days
const vehiclePriceBST = new VehiclePriceBST();
const recommendationGraph = new RecommendationGraph();

// Initialize advanced structures
const locationGraph = new LocationGraph();
const vehicleNetwork = new VehicleNetwork(1000); // Max 1000 vehicles
const activityFeed = new BookingActivityFeed();

module.exports = {
  // Phase 1: High Priority Data Structures
  VehicleSearchTrie,
  LRUCache,
  UserCache,
  VehicleCache,
  BookingCache,
  PriorityQueue,
  BookingPriorityQueue,
  NotificationPriorityQueue,
  TaskPriorityQueue,

  // Phase 2: Analytics Data Structures
  FenwickTree,
  RevenueAnalytics,
  VehiclePriceBST,
  RecommendationGraph,

  // Phase 3: Advanced Data Structures
  LocationGraph,
  UnionFind,
  VehicleNetwork,
  ActivityFeed,
  BookingActivityFeed,

  // Global instances - Phase 1
  userCache,
  vehicleCache,
  bookingCache,
  bookingQueue,
  notificationQueue,
  taskQueue,
  vehicleSearchTrie,

  // Global instances - Phase 2
  revenueAnalytics,
  vehiclePriceBST,
  recommendationGraph,

  // Global instances - Phase 3
  locationGraph,
  vehicleNetwork,
  activityFeed
};
