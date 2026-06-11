/**
 * Priority Queue (Min-Heap) Implementation
 * Time Complexity: O(log n) for enqueue and dequeue
 * Space Complexity: O(n)
 */

class PriorityQueueNode {
  constructor(data, priority = 0) {
    this.data = data;
    this.priority = priority; // Lower number = higher priority
    this.timestamp = Date.now();
  }
}

class PriorityQueue {
  constructor() {
    this.heap = [];
  }

  /**
   * Add item to queue with priority
   * @param {any} data - Data to queue
   * @param {number} priority - Priority level (lower = higher priority)
   */
  enqueue(data, priority = 0) {
    const node = new PriorityQueueNode(data, priority);
    this.heap.push(node);
    this.bubbleUp(this.heap.length - 1);
  }

  /**
   * Remove and return highest priority item
   * @returns {any} Data with highest priority
   */
  dequeue() {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop().data;

    const highest = this.heap[0];
    this.heap[0] = this.heap[this.heap.length - 1];
    this.heap.pop();
    this.bubbleDown(0);

    return highest.data;
  }

  /**
   * Peek at highest priority item without removing
   * @returns {any} Data with highest priority
   */
  peek() {
    return this.heap.length > 0 ? this.heap[0].data : null;
  }

  /**
   * Get queue size
   * @returns {number} Number of items in queue
   */
  size() {
    return this.heap.length;
  }

  /**
   * Check if queue is empty
   * @returns {boolean}
   */
  isEmpty() {
    return this.heap.length === 0;
  }

  /**
   * Clear the queue
   */
  clear() {
    this.heap = [];
  }

  /**
   * Get all items without removing
   * @returns {array} All items sorted by priority
   */
  getAll() {
    return this.heap
      .sort((a, b) => a.priority - b.priority)
      .map(node => node.data);
  }

  // Private helper methods

  bubbleUp(index) {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.heap[index].priority < this.heap[parentIndex].priority) {
        [this.heap[index], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[index]];
        index = parentIndex;
      } else {
        break;
      }
    }
  }

  bubbleDown(index) {
    while (true) {
      let smallest = index;
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;

      if (leftChild < this.heap.length && this.heap[leftChild].priority < this.heap[smallest].priority) {
        smallest = leftChild;
      }

      if (rightChild < this.heap.length && this.heap[rightChild].priority < this.heap[smallest].priority) {
        smallest = rightChild;
      }

      if (smallest !== index) {
        [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
        index = smallest;
      } else {
        break;
      }
    }
  }
}

/**
 * Specialized Booking Priority Queue
 * Priority levels:
 * 0 = URGENT (Payment pending, needs immediate action)
 * 1 = HIGH (Upcoming booking, within 24 hours)
 * 2 = MEDIUM (Normal bookings)
 * 3 = LOW (Future bookings)
 */
class BookingPriorityQueue extends PriorityQueue {
  constructor() {
    super();
    this.PRIORITY_LEVELS = {
      URGENT: 0,      // Payment pending, cancellation requests
      HIGH: 1,        // Bookings starting within 24 hours
      MEDIUM: 2,      // Normal bookings
      LOW: 3          // Future bookings
    };
  }

  /**
   * Add booking with automatic priority calculation
   * @param {object} booking - Booking object
   */
  addBooking(booking) {
    const priority = this.calculatePriority(booking);
    this.enqueue(booking, priority);
  }

  /**
   * Calculate priority based on booking status and time
   * @param {object} booking - Booking object
   * @returns {number} Priority level
   */
  calculatePriority(booking) {
    // Urgent: Payment pending or cancellation requested
    if (booking.paymentStatus === 'pending' || booking.status === 'cancelled') {
      return this.PRIORITY_LEVELS.URGENT;
    }

    // High: Booking starts within 24 hours
    const hoursUntilStart = (new Date(booking.pickupDate) - Date.now()) / (1000 * 60 * 60);
    if (hoursUntilStart <= 24 && hoursUntilStart > 0) {
      return this.PRIORITY_LEVELS.HIGH;
    }

    // Medium: Active bookings
    if (booking.status === 'active') {
      return this.PRIORITY_LEVELS.MEDIUM;
    }

    // Low: Future bookings
    return this.PRIORITY_LEVELS.LOW;
  }

  /**
   * Get next urgent booking
   * @returns {object} Next urgent booking
   */
  getNextUrgent() {
    if (this.isEmpty()) return null;
    const urgent = this.peek();
    return urgent.priority === this.PRIORITY_LEVELS.URGENT ? this.dequeue() : null;
  }

  /**
   * Get all urgent bookings
   * @returns {array} All urgent bookings
   */
  getAllUrgent() {
    return this.heap
      .filter(node => node.priority === this.PRIORITY_LEVELS.URGENT)
      .map(node => node.data);
  }

  /**
   * Get bookings by priority level
   * @param {number} priorityLevel - Priority level
   * @returns {array} Bookings at this priority level
   */
  getByPriority(priorityLevel) {
    return this.heap
      .filter(node => node.priority === priorityLevel)
      .map(node => node.data);
  }
}

/**
 * Specialized Notification Priority Queue
 * Priority levels:
 * 0 = CRITICAL (System errors, security alerts)
 * 1 = HIGH (Booking confirmations, payment alerts)
 * 2 = MEDIUM (Reminders, updates)
 * 3 = LOW (Promotional, informational)
 */
class NotificationPriorityQueue extends PriorityQueue {
  constructor() {
    super();
    this.PRIORITY_LEVELS = {
      CRITICAL: 0,
      HIGH: 1,
      MEDIUM: 2,
      LOW: 3
    };
  }

  /**
   * Add notification with type-based priority
   * @param {object} notification - Notification object
   */
  addNotification(notification) {
    const priority = this.calculatePriority(notification);
    this.enqueue(notification, priority);
  }

  /**
   * Calculate priority based on notification type
   * @param {object} notification - Notification object
   * @returns {number} Priority level
   */
  calculatePriority(notification) {
    const typeMap = {
      'error': this.PRIORITY_LEVELS.CRITICAL,
      'security': this.PRIORITY_LEVELS.CRITICAL,
      'payment': this.PRIORITY_LEVELS.HIGH,
      'booking': this.PRIORITY_LEVELS.HIGH,
      'reminder': this.PRIORITY_LEVELS.MEDIUM,
      'update': this.PRIORITY_LEVELS.MEDIUM,
      'promo': this.PRIORITY_LEVELS.LOW,
      'info': this.PRIORITY_LEVELS.LOW
    };

    return typeMap[notification.type] || this.PRIORITY_LEVELS.MEDIUM;
  }

  /**
   * Get next critical notification
   * @returns {object} Next critical notification
   */
  getNextCritical() {
    if (this.isEmpty()) return null;
    const critical = this.peek();
    return critical.priority === this.PRIORITY_LEVELS.CRITICAL ? this.dequeue() : null;
  }
}

/**
 * Specialized Task Priority Queue for background jobs
 */
class TaskPriorityQueue extends PriorityQueue {
  constructor() {
    super();
    this.PRIORITY_LEVELS = {
      CRITICAL: 0,    // System critical tasks
      HIGH: 1,        // User-facing tasks
      MEDIUM: 2,      // Background tasks
      LOW: 3          // Maintenance tasks
    };
  }

  /**
   * Add task with priority
   * @param {object} task - Task object with type, data, etc.
   */
  addTask(task) {
    const priority = this.calculatePriority(task);
    this.enqueue(task, priority);
  }

  /**
   * Calculate task priority
   * @param {object} task - Task object
   * @returns {number} Priority level
   */
  calculatePriority(task) {
    const typeMap = {
      'payment_processing': this.PRIORITY_LEVELS.CRITICAL,
      'booking_confirmation': this.PRIORITY_LEVELS.HIGH,
      'email_notification': this.PRIORITY_LEVELS.MEDIUM,
      'analytics': this.PRIORITY_LEVELS.LOW,
      'cleanup': this.PRIORITY_LEVELS.LOW
    };

    return typeMap[task.type] || this.PRIORITY_LEVELS.MEDIUM;
  }

  /**
   * Get next task
   * @returns {object} Next task to execute
   */
  getNextTask() {
    return this.dequeue();
  }

  /**
   * Get tasks by priority
   * @param {number} priorityLevel - Priority level
   * @returns {array} Tasks at this priority
   */
  getTasksByPriority(priorityLevel) {
    return this.heap
      .filter(node => node.priority === priorityLevel)
      .map(node => node.data);
  }
}

module.exports = {
  PriorityQueue,
  BookingPriorityQueue,
  NotificationPriorityQueue,
  TaskPriorityQueue
};
