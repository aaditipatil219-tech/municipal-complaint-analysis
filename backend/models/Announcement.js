const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['job_posting', 'general', 'maintenance', 'emergency'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  jobDetails: {
    role: {
      type: String,
      enum: ['sanitation', 'electrical', 'road_maintenance', 'water_supply', 'sewage']
    },
    positions: Number,
    salary: {
      min: Number,
      max: Number
    },
    requirements: [String],
    applicationDeadline: Date
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'expired'],
    default: 'draft'
  },
  validFrom: {
    type: Date,
    default: Date.now
  },
  validUntil: {
    type: Date
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
announcementSchema.index({ status: 1, type: 1, validFrom: 1, validUntil: 1 });

// Auto-update timestamps
announcementSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Get active announcements
announcementSchema.statics.getActive = function() {
  const now = new Date();
  return this.find({
    status: 'published',
    validFrom: { $lte: now },
    $or: [
      { validUntil: { $gt: now } },
      { validUntil: null }
    ]
  }).sort('-createdAt');
};

// Get active job postings
announcementSchema.statics.getActiveJobs = function() {
  const now = new Date();
  return this.find({
    type: 'job_posting',
    status: 'published',
    validFrom: { $lte: now },
    'jobDetails.applicationDeadline': { $gt: now }
  }).sort('-createdAt');
};

module.exports = mongoose.model('Announcement', announcementSchema);