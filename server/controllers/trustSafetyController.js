const RiskProfile = require('../models/RiskProfile');
const FraudAlert = require('../models/FraudAlert');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Review = require('../models/Review');

// ===== RISK SCORING ENGINE =====

function computeRiskScore(profile) {
  let score = 0;

  // 30% Booking History
  const completedWeight = profile.completedBookings >= 10 ? 0 :
    profile.completedBookings >= 5 ? 5 :
    profile.completedBookings >= 1 ? 10 : 20;
  score += completedWeight;

  // 20% Cancellation Rate
  const cancellationPenalty = Math.min((profile.cancellationRate || 0) * 0.4, 20);
  score += cancellationPenalty;

  // 15% Account Age
  const ageDays = profile.accountAge || 0;
  const agePenalty = ageDays < 7 ? 15 : ageDays < 30 ? 10 : ageDays < 90 ? 5 : 0;
  score += agePenalty;

  // 15% Payment Reliability
  const paymentPenalty = (100 - (profile.paymentSuccessRate || 100)) * 0.15;
  score += paymentPenalty;

  // 10% Booking Frequency (spike detection)
  const freqPenalty = profile.bookingFrequency > 10 ? 10 :
    profile.bookingFrequency > 5 ? 5 : 0;
  score += freqPenalty;

  // 10% Verification Status
  score += profile.verificationStatus ? 0 : 10;

  return Math.round(Math.min(score, 100));
}

function getRiskLevel(score) {
  if (score <= 30) return 'Low';
  if (score <= 70) return 'Medium';
  return 'High';
}

async function calculateRiskProfile(userId) {
  const user = await User.findById(userId).lean();
  if (!user) return null;

  const allBookings = await Booking.find({ renter: userId }).lean();
  const now = new Date();
  const accountAge = Math.max(1, Math.floor((now - new Date(user.createdAt)) / 86400000));

  const completed = allBookings.filter(b => ['completed', 'paid', 'active'].includes(b.status)).length;
  const cancelled = allBookings.filter(b => b.status === 'cancelled').length;
  const total = allBookings.length;
  const cancellationRate = total > 0 ? (cancelled / total) * 100 : 0;

  const paidBookings = allBookings.filter(b => b.paymentStatus === 'paid');
  const paymentFailures = allBookings.filter(b => b.paymentStatus === 'unpaid' && b.status !== 'cancelled').length;
  const totalPayments = paidBookings.length + paymentFailures;
  const paymentSuccessRate = totalPayments > 0 ? (paidBookings.length / totalPayments) * 100 : 100;

  const bookingFrequency = accountAge > 30 ? (total / (accountAge / 30)) : total;

  const suspiciousFlags = [];

  // Flag: Multiple cancellations
  if (cancelled >= 3) {
    suspiciousFlags.push({ type: 'high_cancellations', description: `${cancelled} cancelled bookings detected` });
  }

  // Flag: Rapid bookings (5+ in 60 mins)
  const sorted = [...allBookings].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  for (let i = 0; i < sorted.length - 4; i++) {
    if (new Date(sorted[i + 4].createdAt) - new Date(sorted[i].createdAt) < 60 * 60 * 1000) {
      suspiciousFlags.push({ type: 'rapid_bookings', description: '5+ bookings created within 60 minutes' });
      break;
    }
  }

  // Flag: Very new account with bookings
  if (accountAge < 3 && total > 0) {
    suspiciousFlags.push({ type: 'new_account_booking', description: 'Bookings from account less than 3 days old' });
  }

  // Flag: Payment failures
  if (paymentFailures >= 2) {
    suspiciousFlags.push({ type: 'payment_failures', description: `${paymentFailures} failed payment attempts` });
  }

  const riskScore = computeRiskScore({
    completedBookings: completed,
    cancellationRate,
    accountAge,
    paymentSuccessRate,
    bookingFrequency,
    verificationStatus: user.isVerified || false,
    totalBookings: total
  });

  const riskLevel = getRiskLevel(riskScore);

  let profile = await RiskProfile.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        riskScore,
        riskLevel,
        totalBookings: total,
        completedBookings: completed,
        cancelledBookings: cancelled,
        cancellationRate: Math.round(cancellationRate),
        accountAge,
        verificationStatus: user.isVerified || false,
        paymentFailures,
        paymentSuccessRate: Math.round(paymentSuccessRate),
        totalPayments,
        bookingFrequency: Math.round(bookingFrequency),
        suspiciousFlags,
        lastCalculatedAt: new Date()
      }
    },
    { upsert: true, new: true }
  );

  return profile;
}

// ===== FRAUD ALERT GENERATION =====

async function generateFraudAlerts(userId) {
  const user = await User.findById(userId).lean();
  if (!user) return [];

  const alerts = [];
  const recentBookings = await Booking.find({ renter: userId, createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }).lean();

  // Alert: rapid bookings in 10 minutes
  if (recentBookings.length >= 5) {
    const first = new Date(recentBookings[0].createdAt);
    const last = new Date(recentBookings[recentBookings.length - 1].createdAt);
    if (last - first < 10 * 60 * 1000) {
      alerts.push({
        user: userId,
        type: 'rapid_bookings',
        description: `Created ${recentBookings.length} bookings in under 10 minutes`,
        severity: 'High'
      });
    }
  }

  // Alert: cancellation rate spike
  const allBookings = await Booking.find({ renter: userId }).lean();
  const cancelledCount = allBookings.filter(b => b.status === 'cancelled').length;
  if (allBookings.length > 0 && (cancelledCount / allBookings.length) > 0.7) {
    alerts.push({
      user: userId,
      type: 'high_cancellation_rate',
      description: `Cancellation rate: ${Math.round((cancelledCount / allBookings.length) * 100)}%`,
      severity: 'High'
    });
  }

  // Alert: payment failures
  const failedPayments = allBookings.filter(b => b.paymentStatus === 'unpaid' && b.status !== 'cancelled').length;
  if (failedPayments >= 3) {
    alerts.push({
      user: userId,
      type: 'payment_failures',
      description: `${failedPayments} payment failures detected`,
      severity: 'Medium'
    });
  }

  // Insert new alerts only if not duplicate
  for (const alert of alerts) {
    const exists = await FraudAlert.findOne({ user: userId, type: alert.type, status: 'open' });
    if (!exists) {
      await FraudAlert.create(alert);
    }
  }

  return alerts;
}

// ===== ENDPOINTS =====

exports.evaluateRenter = async (req, res) => {
  try {
    const { renterId } = req.params;
    const profile = await calculateRiskProfile(renterId);
    const alerts = await generateFraudAlerts(renterId);

    if (!profile) return res.status(404).json({ message: 'User not found' });

    res.json({
      profile: {
        riskScore: profile.riskScore,
        riskLevel: profile.riskLevel,
        totalBookings: profile.totalBookings,
        completedBookings: profile.completedBookings,
        cancelledBookings: profile.cancelledBookings,
        cancellationRate: profile.cancellationRate,
        accountAge: profile.accountAge,
        verificationStatus: profile.verificationStatus,
        paymentSuccessRate: profile.paymentSuccessRate,
        bookingFrequency: profile.bookingFrequency,
        suspiciousFlags: profile.suspiciousFlags
      },
      alerts,
      recommendation: profile.riskScore <= 30 ? 'Safe to approve' :
        profile.riskScore <= 70 ? 'Review carefully' : 'Require manual verification'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBookingRisk = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate('renter', 'name email createdAt isVerified').lean();
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const profile = await calculateRiskProfile(booking.renter._id);
    const alerts = await FraudAlert.find({ user: booking.renter._id, status: 'open' }).sort({ createdAt: -1 }).limit(5).lean();

    const renterReviews = await Review.find({ user: booking.renter._id }).lean();
    const avgRating = renterReviews.length > 0
      ? (renterReviews.reduce((s, r) => s + r.rating, 0) / renterReviews.length).toFixed(1)
      : 0;

    res.json({
      bookingId: booking._id,
      renter: {
        name: booking.renter.name,
        isVerified: booking.renter.isVerified,
        accountAge: profile.accountAge
      },
      risk: {
        score: profile.riskScore,
        level: profile.riskLevel,
        recommendation: profile.riskScore <= 30 ? 'Safe to approve' :
          profile.riskScore <= 70 ? 'Review carefully' : 'Require manual verification'
      },
      factors: {
        completedBookings: profile.completedBookings,
        cancellationRate: profile.cancellationRate,
        paymentSuccessRate: profile.paymentSuccessRate,
        bookingFrequency: profile.bookingFrequency,
        verificationStatus: profile.verificationStatus,
        renterAvgRating: avgRating,
        reviewCount: renterReviews.length
      },
      alerts
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAdminTrustDashboard = async (req, res) => {
  try {
    const [riskProfiles, alerts, totalUsers] = await Promise.all([
      RiskProfile.find().populate('user', 'name email role').sort({ riskScore: -1 }).limit(50).lean(),
      FraudAlert.find({ status: 'open' }).populate('user', 'name email').sort({ createdAt: -1 }).limit(20).lean(),
      User.countDocuments()
    ]);

    const riskDistribution = {
      low: riskProfiles.filter(r => r.riskLevel === 'Low').length,
      medium: riskProfiles.filter(r => r.riskLevel === 'Medium').length,
      high: riskProfiles.filter(r => r.riskLevel === 'High').length
    };

    const totalRiskyUsers = riskProfiles.filter(r => r.riskLevel === 'High').length;

    // Weekly risk trend (last 7 days)
    const weeklyRisk = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dayProfiles = await RiskProfile.find({ lastCalculatedAt: { $gte: d, $lt: new Date(d.getTime() + 86400000) } }).lean();
      weeklyRisk.push({
        date: d.toISOString().split('T')[0],
        avgScore: dayProfiles.length > 0 ? Math.round(dayProfiles.reduce((s, p) => s + p.riskScore, 0) / dayProfiles.length) : 0,
        highRiskCount: dayProfiles.filter(p => p.riskLevel === 'High').length
      });
    }

    res.json({
      stats: {
        totalRiskyUsers,
        totalUsers,
        openAlerts: alerts.length,
        highRiskPercentage: totalUsers > 0 ? Math.round((totalRiskyUsers / totalUsers) * 100) : 0
      },
      riskDistribution,
      topRiskUsers: riskProfiles.slice(0, 10),
      recentAlerts: alerts,
      weeklyRisk
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.resolveAlert = async (req, res) => {
  try {
    const { alertId } = req.params;
    const { status } = req.body;
    await FraudAlert.findByIdAndUpdate(alertId, { status });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.recalcAllRisk = async (req, res) => {
  try {
    const users = await User.find().lean();
    let count = 0;
    for (const user of users) {
      await calculateRiskProfile(user._id);
      await generateFraudAlerts(user._id);
      count++;
    }
    res.json({ message: `Recalculated risk for ${count} users` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
