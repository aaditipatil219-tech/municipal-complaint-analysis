const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['citizen', 'admin', 'worker'],
    default: 'citizen'
  },
  name: {
    type: String,
    required: true
  },
  points: {
    type: Number,
    default: 0
  },
  workRole: {
    type: String,
    enum: ['sanitation', 'electrical', 'road_maintenance', 'water_supply', 'sewage', null],
    default: null
  },
  workStatus: {
    type: String,
    enum: ['available', 'assigned', 'on_leave', null],
    default: null
  },
  performanceMetrics: {
    totalAssignments: { type: Number, default: 0 },
    completedAssignments: { type: Number, default: 0 },
    earlyCompletions: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

