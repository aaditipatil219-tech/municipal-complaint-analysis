const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pointsAwarded: {
    type: Number,
    default: 10  // Each complaint is worth 10 points
  },
  pointsStatus: {
    type: String,
    enum: ['pending', 'awarded', 'redeemed'],
    default: 'pending'
  },
  type: {
    type: String,
    required: true,
    enum: ['Water Leakage', 'Garbage Overflow', 'Pothole', 'Streetlight Issue', 'Sewage Problem', 'Road Damage', 'Other']
  },
  description: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved'],
    default: 'Pending'
  },
  priorityScore: {
    type: Number,
    default: 0
  },
  priorityLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Low'
  },
  priorityMethod: {
    type: String,
    enum: ['rule-based', 'dataset-based', 'hybrid'],
    default: 'rule-based'
  },
  assignedTo: {
    type: String,
    default: ''
  },
  resolutionDate: {
    type: Date
  },
  citizenFeedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String
    },
    submittedAt: {
      type: Date
    }
  },
  date: {
    type: Date,
    default: Date.now
  },
  budget: {
    estimatedCost: {
      type: Number,
      default: 0
    },
    actualCost: {
      type: Number,
      default: 0
    },
    category: {
      type: String,
      enum: ['sanitation', 'electrical', 'road_maintenance', 'water_supply', 'sewage'],
      required: true
    }
  },
  workAssignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkAssignment'
  }
});

// Index for better query performance
complaintSchema.index({ userId: 1, date: -1 });
complaintSchema.index({ status: 1, priorityScore: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
