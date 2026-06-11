const mongoose = require('mongoose');

const sagaExecutionSchema = new mongoose.Schema({
  sagaId: { type: String, required: true, unique: true },
  sagaType: { 
    type: String, 
    required: true,
    enum: ['booking', 'payment']
  },
  status: { 
    type: String, 
    required: true,
    enum: ['PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'COMPENSATING', 'COMPENSATED'],
    default: 'PENDING'
  },
  currentStep: { type: Number, default: 0 },
  completedSteps: [{ type: String }],
  failedStep: { type: String },
  compensationStatus: { 
    type: String, 
    enum: ['NONE', 'IN_PROGRESS', 'COMPLETED', 'FAILED'],
    default: 'NONE'
  },
  metadata: {
    bookingId: { type: mongoose.Schema.Types.ObjectId },
    paymentId: { type: mongoose.Schema.Types.ObjectId },
    renterId: { type: mongoose.Schema.Types.ObjectId },
    vehicleId: { type: mongoose.Schema.Types.ObjectId },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    amount: { type: Number },
    // Additional context data
    context: { type: mongoose.Schema.Types.Mixed }
  },
  retryCount: { type: Number, default: 0 },
  maxRetries: { type: Number, default: 5 },
  error: {
    message: String,
    stack: String,
    step: Number
  },
  startedAt: { type: Date },
  completedAt: { type: Date },
  compensatedAt: { type: Date }
}, { timestamps: true });

// Indexes for efficient queries
sagaExecutionSchema.index({ sagaId: 1 }, { unique: true });
sagaExecutionSchema.index({ status: 1 });
sagaExecutionSchema.index({ sagaType: 1, status: 1 });
sagaExecutionSchema.index({ createdAt: -1 });
sagaExecutionSchema.index({ startedAt: -1 });

// Compound index for monitoring active sagas
sagaExecutionSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('SagaExecution', sagaExecutionSchema);
