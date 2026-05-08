const mongoose = require('mongoose');
const PriorityDataset = require('../models/PriorityDataset');
require('dotenv').config();

// Sample dataset (you can replace this with your actual dataset)
const SAMPLE_DATASET = [
  {
    type: 'Water Leakage',
    description: 'severe water leakage causing flooding',
    location: 'Ward 5',
    priorityScore: 9,
    priorityLevel: 'High',
    keywords: ['severe', 'flooding', 'leakage', 'water'],
    weightedValue: 1.2
  },
  {
    type: 'Pothole',
    description: 'large pothole on main road causing accidents',
    location: 'Main Street',
    priorityScore: 8,
    priorityLevel: 'High',
    keywords: ['large', 'accident', 'main road', 'dangerous'],
    weightedValue: 1.1
  },
  {
    type: 'Garbage Overflow',
    description: 'garbage bins overflowing near residential area',
    location: 'Residential Ward',
    priorityScore: 5,
    priorityLevel: 'Medium',
    keywords: ['overflowing', 'bins', 'residential'],
    weightedValue: 1.0
  },
  {
    type: 'Streetlight Issue',
    description: 'broken streetlight on dark alley',
    location: 'Alley Street',
    priorityScore: 4,
    priorityLevel: 'Low',
    keywords: ['broken', 'dark', 'alley'],
    weightedValue: 0.9
  },
  {
    type: 'Sewage Problem',
    description: 'urgent sewage blockage causing overflow',
    location: 'Ward 3',
    priorityScore: 10,
    priorityLevel: 'High',
    keywords: ['urgent', 'sewage', 'overflow', 'blockage'],
    weightedValue: 1.3
  },
  {
    type: 'Water Leakage',
    description: 'minor pipe leak in basement',
    location: 'Building Complex',
    priorityScore: 6,
    priorityLevel: 'Medium',
    keywords: ['minor', 'pipe', 'basement', 'leak'],
    weightedValue: 1.0
  },
  {
    type: 'Road Damage',
    description: 'critical road damage near school area',
    location: 'School Zone',
    priorityScore: 9,
    priorityLevel: 'High',
    keywords: ['critical', 'school', 'damage', 'dangerous'],
    weightedValue: 1.2
  }
];

// Import CSV data function
const importCSVData = (csvData) => {
  const lines = csvData.split('\n');
  const headers = lines[0].split(',');
  const dataset = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    
    const values = lines[i].split(',');
    dataset.push({
      type: values[0]?.trim(),
      description: values[1]?.trim(),
      location: values[2]?.trim(),
      priorityScore: parseInt(values[3]) || 0,
      priorityLevel: values[4]?.trim() || 'Low',
      keywords: values[5]?.trim()?.split('|') || [],
      weightedValue: parseFloat(values[6]) || 1.0
    });
  }

  return dataset;
};

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing dataset
    await PriorityDataset.deleteMany({});
    console.log('Cleared existing dataset');

    // Ask user if they have a CSV file
    console.log('\nWould you like to import from CSV file? (Y/N)');
    console.log('Or use sample data? Press Enter to use sample data.');

    // For now, use sample data
    const dataset = SAMPLE_DATASET;

    // Insert dataset
    await PriorityDataset.insertMany(dataset);
    console.log(`Successfully inserted ${dataset.length} records into PriorityDataset`);

    // Display summary
    const summary = await PriorityDataset.aggregate([
      {
        $group: {
          _id: '$priorityLevel',
          count: { $sum: 1 }
        }
      }
    ]);

    console.log('\nDataset Summary:');
    summary.forEach(item => {
      console.log(`  ${item._id}: ${item.count} entries`);
    });

    console.log('\n✅ Dataset seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed script
seedDatabase();

