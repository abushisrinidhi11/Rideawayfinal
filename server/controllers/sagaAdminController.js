const SagaExecution = require('../models/SagaExecution');
const { addSagaRetryJob } = require('../queues/sagaQueue');
const Redis = require('ioredis');

let redisClient;

async function getRedisClient() {
  if (!redisClient) {
    redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  }
  return redisClient;
}

/**
 * Get all sagas with filtering and pagination
 */
exports.getAllSagas = async (req, res) => {
  try {
    const { status, sagaType, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (sagaType) query.sagaType = sagaType;

    const sagas = await SagaExecution.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await SagaExecution.countDocuments(query);

    res.json({
      sagas,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Get saga by ID
 */
exports.getSagaById = async (req, res) => {
  try {
    const saga = await SagaExecution.findOne({ sagaId: req.params.id });
    if (!saga) return res.status(404).json({ message: 'Saga not found' });

    // Get Redis state if available
    const redis = await getRedisClient();
    const redisState = await redis.get(`saga:${req.params.id}`);
    
    const response = saga.toObject();
    if (redisState) {
      response.redisState = JSON.parse(redisState);
    }

    res.json(response);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Retry a failed saga
 */
exports.retrySaga = async (req, res) => {
  try {
    const saga = await SagaExecution.findOne({ sagaId: req.params.id });
    if (!saga) return res.status(404).json({ message: 'Saga not found' });

    if (saga.status !== 'FAILED' && saga.status !== 'COMPENSATED') {
      return res.status(400).json({ message: 'Can only retry failed or compensated sagas' });
    }

    // Add retry job to queue
    await addSagaRetryJob(req.params.id);

    res.json({ message: 'Saga retry initiated', sagaId: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Get saga statistics
 */
exports.getSagaStats = async (req, res) => {
  try {
    const stats = await SagaExecution.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statsMap = {};
    stats.forEach(stat => {
      statsMap[stat._id] = stat.count;
    });

    const total = await SagaExecution.countDocuments();
    const completed = statsMap['COMPLETED'] || 0;
    const failed = statsMap['FAILED'] || 0;
    const compensated = statsMap['COMPENSATED'] || 0;
    const running = statsMap['RUNNING'] || 0;
    const successRate = total > 0 ? ((completed / total) * 100).toFixed(2) : 0;

    // Get Redis stats
    const redis = await getRedisClient();
    const activeCount = await redis.sCard('saga:active');
    const failedCount = await redis.sCard('saga:failed');
    const completedCount = await redis.sCard('saga:completed');
    const compensatedCount = await redis.sCard('saga:compensated');

    res.json({
      mongo: {
        total,
        completed,
        failed,
        compensated,
        running,
        pending: statsMap['PENDING'] || 0,
        compensating: statsMap['COMPENSATING'] || 0,
        successRate: `${successRate}%`
      },
      redis: {
        active: activeCount,
        failed: failedCount,
        completed: completedCount,
        compensated: compensatedCount
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Get sagas by type
 */
exports.getSagasByType = async (req, res) => {
  try {
    const { sagaType } = req.params;
    const sagas = await SagaExecution.find({ sagaType })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json(sagas);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Delete old saga executions (cleanup)
 */
exports.deleteOldSagas = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));

    const result = await SagaExecution.deleteMany({
      createdAt: { $lt: cutoffDate },
      status: { $in: ['COMPLETED', 'COMPENSATED', 'FAILED'] }
    });

    res.json({ 
      message: 'Old sagas deleted',
      deletedCount: result.deletedCount 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
