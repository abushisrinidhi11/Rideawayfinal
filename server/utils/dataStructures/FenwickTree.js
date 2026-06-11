/**
 * Fenwick Tree (Binary Indexed Tree) for Revenue Analytics
 * Time Complexity: O(log n) for update and query
 * Space Complexity: O(n)
 */

class FenwickTree {
  /**
   * Initialize Fenwick Tree
   * @param {number} size - Size of the tree
   */
  constructor(size) {
    this.size = size;
    this.tree = new Array(size + 1).fill(0);
  }

  /**
   * Update revenue at a specific day
   * @param {number} index - Day index (1-indexed)
   * @param {number} delta - Amount to add
   */
  update(index, delta) {
    if (index < 1 || index > this.size) {
      throw new Error('Index out of bounds');
    }

    while (index <= this.size) {
      this.tree[index] += delta;
      index += index & (-index); // Add last set bit
    }
  }

  /**
   * Get sum from day 1 to day index
   * @param {number} index - Day index (1-indexed)
   * @returns {number} Sum of revenues
   */
  getSum(index) {
    if (index < 1 || index > this.size) {
      throw new Error('Index out of bounds');
    }

    let sum = 0;
    while (index > 0) {
      sum += this.tree[index];
      index -= index & (-index); // Remove last set bit
    }
    return sum;
  }

  /**
   * Get range sum from start to end
   * @param {number} start - Start day (1-indexed)
   * @param {number} end - End day (1-indexed)
   * @returns {number} Sum of revenues in range
   */
  getRangeSum(start, end) {
    if (start > end) {
      throw new Error('Start must be <= end');
    }
    return this.getSum(end) - (start > 1 ? this.getSum(start - 1) : 0);
  }

  /**
   * Get average revenue in range
   * @param {number} start - Start day
   * @param {number} end - End day
   * @returns {number} Average revenue
   */
  getRangeAverage(start, end) {
    const sum = this.getRangeSum(start, end);
    const days = end - start + 1;
    return sum / days;
  }

  /**
   * Get peak revenue day in range
   * @param {number} start - Start day
   * @param {number} end - End day
   * @returns {object} Peak day info
   */
  getPeakDay(start, end) {
    let maxRevenue = 0;
    let peakDay = start;

    for (let i = start; i <= end; i++) {
      const dayRevenue = this.getRangeSum(i, i);
      if (dayRevenue > maxRevenue) {
        maxRevenue = dayRevenue;
        peakDay = i;
      }
    }

    return { day: peakDay, revenue: maxRevenue };
  }

  /**
   * Get trend analysis
   * @param {number} start - Start day
   * @param {number} end - End day
   * @returns {object} Trend data
   */
  getTrendAnalysis(start, end) {
    const midpoint = Math.floor((start + end) / 2);
    const firstHalf = this.getRangeSum(start, midpoint);
    const secondHalf = this.getRangeSum(midpoint + 1, end);

    return {
      firstHalfTotal: firstHalf,
      secondHalfTotal: secondHalf,
      trend: secondHalf > firstHalf ? 'increasing' : 'decreasing',
      growthPercent: ((secondHalf - firstHalf) / firstHalf * 100).toFixed(2)
    };
  }
}

/**
 * Specialized Revenue Analytics using Fenwick Tree
 */
class RevenueAnalytics {
  constructor(daysInMonth = 30) {
    this.daysInMonth = daysInMonth;
    this.fenwickTree = new FenwickTree(daysInMonth);
    this.dailyRevenue = new Array(daysInMonth + 1).fill(0);
    this.bookingCounts = new Array(daysInMonth + 1).fill(0);
  }

  /**
   * Record revenue for a day
   * @param {number} day - Day of month (1-indexed)
   * @param {number} amount - Revenue amount
   */
  recordRevenue(day, amount) {
    if (day < 1 || day > this.daysInMonth) {
      throw new Error('Invalid day');
    }

    const delta = amount - this.dailyRevenue[day];
    this.dailyRevenue[day] = amount;
    this.fenwickTree.update(day, delta);
  }

  /**
   * Record booking for a day
   * @param {number} day - Day of month
   */
  recordBooking(day) {
    if (day < 1 || day > this.daysInMonth) {
      throw new Error('Invalid day');
    }
    this.bookingCounts[day]++;
  }

  /**
   * Get monthly revenue
   * @returns {number} Total monthly revenue
   */
  getMonthlyRevenue() {
    return this.fenwickTree.getSum(this.daysInMonth);
  }

  /**
   * Get weekly revenue
   * @param {number} weekNumber - Week number (1-4)
   * @returns {number} Weekly revenue
   */
  getWeeklyRevenue(weekNumber) {
    const start = (weekNumber - 1) * 7 + 1;
    const end = Math.min(weekNumber * 7, this.daysInMonth);
    return this.fenwickTree.getRangeSum(start, end);
  }

  /**
   * Get daily revenue
   * @param {number} day - Day of month
   * @returns {number} Daily revenue
   */
  getDailyRevenue(day) {
    return this.fenwickTree.getRangeSum(day, day);
  }

  /**
   * Get average daily revenue
   * @returns {number} Average
   */
  getAverageDailyRevenue() {
    return this.getMonthlyRevenue() / this.daysInMonth;
  }

  /**
   * Get revenue statistics
   * @returns {object} Statistics
   */
  getStatistics() {
    const monthlyRevenue = this.getMonthlyRevenue();
    const avgDaily = this.getAverageDailyRevenue();
    const peak = this.fenwickTree.getPeakDay(1, this.daysInMonth);
    const trend = this.fenwickTree.getTrendAnalysis(1, this.daysInMonth);

    return {
      monthlyRevenue: Math.round(monthlyRevenue),
      averageDailyRevenue: Math.round(avgDaily),
      peakDay: peak.day,
      peakRevenue: peak.revenue,
      trend: trend.trend,
      growthPercent: trend.growthPercent,
      week1: Math.round(this.getWeeklyRevenue(1)),
      week2: Math.round(this.getWeeklyRevenue(2)),
      week3: Math.round(this.getWeeklyRevenue(3)),
      week4: Math.round(this.getWeeklyRevenue(4))
    };
  }

  /**
   * Get revenue forecast
   * @returns {object} Forecast data
   */
  getForecast() {
    const avgDaily = this.getAverageDailyRevenue();
    const trend = this.fenwickTree.getTrendAnalysis(1, this.daysInMonth);
    const growthFactor = 1 + (parseFloat(trend.growthPercent) / 100);

    return {
      nextDayForecast: Math.round(avgDaily * growthFactor),
      nextWeekForecast: Math.round(avgDaily * 7 * growthFactor),
      nextMonthForecast: Math.round(this.getMonthlyRevenue() * growthFactor),
      confidence: 'medium'
    };
  }
}

module.exports = {
  FenwickTree,
  RevenueAnalytics
};
