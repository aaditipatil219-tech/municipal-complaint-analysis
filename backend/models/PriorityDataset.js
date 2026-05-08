const mongoose = require('mongoose');

const priorityDatasetSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['Water Leakage', 'Garbage Overflow', 'Pothole', 'Streetlight Issue', 'Sewage Problem', 'Road Damage', 'Other']
  },
  description: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  priorityScore: {
    type: Number,
    required: true,
    min: 0,
    max: 15
  },
  priorityLevel: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High']
  },
  keywords: [{
    type: String
  }],
  weightedValue: {
    type: Number,
    default: 1.0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster lookups
priorityDatasetSchema.index({ type: 1 });
priorityDatasetSchema.index({ priorityLevel: 1 });

module.exports = mongoose.model('PriorityDataset', priorityDatasetSchema);

