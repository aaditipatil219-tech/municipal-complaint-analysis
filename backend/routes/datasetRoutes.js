const express = require('express');
const router = express.Router();
const PriorityDataset = require('../models/PriorityDataset');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// Get all dataset entries (Admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const entries = await PriorityDataset.find().sort({ type: 1, priorityLevel: -1 });
    const count = await PriorityDataset.countDocuments();
    
    res.json({ count, entries });
  } catch (error) {
    console.error('Error fetching dataset:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get dataset statistics (Admin only)
router.get('/stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalCount = await PriorityDataset.countDocuments();
    
    const byType = await PriorityDataset.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    const byPriority = await PriorityDataset.aggregate([
      { $group: { _id: '$priorityLevel', count: { $sum: 1 } } }
    ]);

    const avgScore = await PriorityDataset.aggregate([
      { $group: { _id: null, avgScore: { $avg: '$priorityScore' } } }
    ]);

    res.json({
      totalCount,
      byType,
      byPriority,
      averageScore: avgScore[0]?.avgScore || 0
    });
  } catch (error) {
    console.error('Error fetching dataset stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add dataset entry (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { type, description, location, priorityScore, priorityLevel, keywords, weightedValue } = req.body;
    
    const entry = new PriorityDataset({
      type,
      description,
      location,
      priorityScore,
      priorityLevel,
      keywords: Array.isArray(keywords) ? keywords : [keywords],
      weightedValue: weightedValue || 1.0
    });

    await entry.save();
    res.status(201).json({ message: 'Dataset entry added', entry });
  } catch (error) {
    console.error('Error adding dataset entry:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete dataset entry (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await PriorityDataset.findByIdAndDelete(req.params.id);
    res.json({ message: 'Dataset entry deleted' });
  } catch (error) {
    console.error('Error deleting dataset entry:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

