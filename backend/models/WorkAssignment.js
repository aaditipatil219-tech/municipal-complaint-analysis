const mongoose = require('mongoose');

const workAssignmentSchema = new mongoose.Schema({
  complaintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    required: true
  },
  workerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['assigned', 'in_progress', 'completed', 'verified'],
    default: 'assigned'
  },
  workType: {
    type: String,
    required: true,
    enum: ['Water Leakage', 'Garbage Overflow', 'Pothole', 'Streetlight Issue', 'Sewage Problem', 'Road Damage', 'Other']
  },
  assignedAt: {
    type: Date,
    default: Date.now
  },
  expectedCompletionDate: {
    type: Date,
    required: true
  },
  completedAt: {
    type: Date
  },
  verifiedAt: {
    type: Date
  },
  completionPhoto: {
    type: String  // URL/path to uploaded photo
  },
  paymentDetails: {
    baseAmount: {
      type: Number,
      required: true
    },
    earlyCompletionBonus: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending'
    },
    paidAt: {
      type: Date
    }
  },
  workerNotes: {
    type: String
  },
  adminNotes: {
    type: String
  }
});

// Index for efficient queries
workAssignmentSchema.index({ workerId: 1, status: 1 });
workAssignmentSchema.index({ complaintId: 1 });

// Calculate if completed early
workAssignmentSchema.methods.isCompletedEarly = function() {
  if (!this.completedAt || !this.expectedCompletionDate) return false;
  return this.completedAt < this.expectedCompletionDate;
};

// Calculate completion time in hours
workAssignmentSchema.methods.getCompletionTime = function() {
  if (!this.completedAt || !this.assignedAt) return null;
  return (this.completedAt - this.assignedAt) / (1000 * 60 * 60); // hours
};

module.exports = mongoose.model('WorkAssignment', workAssignmentSchema);