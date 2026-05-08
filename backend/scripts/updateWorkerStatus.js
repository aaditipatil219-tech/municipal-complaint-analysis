const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');

const updateWorkerStatus = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Update all workers with null workStatus to 'available'
    const result = await User.updateMany(
      { role: 'worker', workStatus: null },
      { $set: { workStatus: 'available' } }
    );

    console.log(`Updated ${result.modifiedCount} workers to available status`);
    process.exit(0);
  } catch (error) {
    console.error('Error updating worker status:', error);
    process.exit(1);
  }
};

updateWorkerStatus();