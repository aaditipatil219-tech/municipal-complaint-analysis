const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const PriorityDataset = require('../models/PriorityDataset');
require('dotenv').config();

// Get CSV file from command line argument or use default
const csvFile = process.argv[2] || path.join(__dirname, '../data/dataset.csv');

const importCSV = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Read CSV file
    if (!fs.existsSync(csvFile)) {
      console.log(`File not found: ${csvFile}`);
      console.log('Please provide a CSV file path');
      console.log('Usage: node importCSV.js path/to/file.csv');
      process.exit(1);
    }

    const csvData = fs.readFileSync(csvFile, 'utf-8');
    const lines = csvData.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) {
      console.log('CSV file is empty');
      process.exit(1);
    }

    // Parse CSV
    const headers = lines[0].split(',').map(h => h.trim());
    const dataset = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      
      const values = lines[i].split(',').map(v => v.trim());
      const entry = {};

      headers.forEach((header, index) => {
        entry[header] = values[index];
      });

      // Convert priorityScore to number
      if (entry.priorityScore) {
        entry.priorityScore = parseInt(entry.priorityScore);
      }

      // Convert weightedValue to number
      if (entry.weightedValue) {
        entry.weightedValue = parseFloat(entry.weightedValue);
      }

      // Parse keywords (pipe-separated or comma-separated)
      if (entry.keywords) {
        entry.keywords = entry.keywords
          .replace(/"/g, '')
          .split(/[|,]/)
          .map(k => k.trim())
          .filter(k => k);
      }

      dataset.push(entry);
    }

    // Clear existing dataset
    await PriorityDataset.deleteMany({});
    console.log('Cleared existing dataset');

    // Insert new dataset
    await PriorityDataset.insertMany(dataset);
    console.log(`Successfully imported ${dataset.length} records from CSV`);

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

    console.log('\n✅ Dataset import completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error importing dataset:', error);
    process.exit(1);
  }
};

importCSV();

