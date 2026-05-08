const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authMiddleware } = require('../middleware/authMiddleware');
const WorkAssignment = require('../models/WorkAssignment');
const User = require('../models/User');

// Configure multer for work completion photos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/work-photos/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'work-' + uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
      return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
  }
});

// Get worker's current assignments
router.get('/assignments', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'worker') {
      return res.status(403).json({ message: 'Access denied. Worker only.' });
    }

    const assignments = await WorkAssignment.find({
      workerId: req.user._id,
      status: { $in: ['assigned', 'in_progress'] }
    })
    .populate('complaintId')
    .sort('expectedCompletionDate');

    res.json(assignments);
  } catch (error) {
    console.error('Get assignments error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update assignment status and upload completion photo
router.put('/assignments/:id/complete', authMiddleware, upload.single('completionPhoto'), async (req, res) => {
  try {
    if (req.user.role !== 'worker') {
      return res.status(403).json({ message: 'Access denied. Worker only.' });
    }

    const assignment = await WorkAssignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if (assignment.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this assignment' });
    }

    if (assignment.status === 'completed' || assignment.status === 'verified') {
      return res.status(400).json({ message: 'Assignment already completed' });
    }

    // Update assignment
    assignment.status = 'completed';
    assignment.completedAt = new Date();
    assignment.workerNotes = req.body.notes;
    if (req.file) {
      assignment.completionPhoto = `/uploads/work-photos/${req.file.filename}`;
    }

    // Check if completed early for bonus calculation
    const isEarly = assignment.isCompletedEarly();
    if (isEarly) {
      const hoursEarly = (assignment.expectedCompletionDate - assignment.completedAt) / (1000 * 60 * 60);
      const bonusRate = 0.05; // 5% bonus per day early, max 20%
      const maxBonus = assignment.paymentDetails.baseAmount * 0.2;
      const bonus = Math.min(
        (hoursEarly / 24) * assignment.paymentDetails.baseAmount * bonusRate,
        maxBonus
      );
      assignment.paymentDetails.earlyCompletionBonus = Math.round(bonus);
      assignment.paymentDetails.totalAmount = assignment.paymentDetails.baseAmount + assignment.paymentDetails.earlyCompletionBonus;
    }

    await assignment.save();

    // Update worker metrics
    const worker = await User.findById(req.user._id);
    worker.performanceMetrics.completedAssignments += 1;
    if (isEarly) worker.performanceMetrics.earlyCompletions += 1;
    await worker.save();

    res.json({
      message: 'Assignment marked as completed',
      assignment,
      earlyCompletion: isEarly
    });
  } catch (error) {
    console.error('Complete assignment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get worker performance metrics
router.get('/performance', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'worker') {
      return res.status(403).json({ message: 'Access denied. Worker only.' });
    }

    const worker = await User.findById(req.user._id);
    const metrics = worker.performanceMetrics;

    // Get recent assignments
    const recentAssignments = await WorkAssignment.find({
      workerId: req.user._id,
      status: 'completed'
    })
    .sort('-completedAt')
    .limit(5)
    .populate('complaintId', 'type description');

    // Calculate efficiency metrics
    const allCompletedAssignments = await WorkAssignment.find({
      workerId: req.user._id,
      status: 'completed'
    });

    const efficiencyMetrics = {
      averageCompletionTime: 0,
      earlyCompletionRate: 0,
      totalEarnings: metrics.totalEarnings
    };

    if (allCompletedAssignments.length > 0) {
      const completionTimes = allCompletedAssignments.map(a => a.getCompletionTime()).filter(t => t !== null);
      efficiencyMetrics.averageCompletionTime = completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length;
      efficiencyMetrics.earlyCompletionRate = (metrics.earlyCompletions / metrics.completedAssignments) * 100;
    }

    res.json({
      metrics,
      efficiencyMetrics,
      recentAssignments
    });
  } catch (error) {
    console.error('Get performance error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update worker availability status
router.put('/status', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'worker') {
      return res.status(403).json({ message: 'Access denied. Worker only.' });
    }

    const { status } = req.body;
    if (!['available', 'on_leave'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const worker = await User.findById(req.user._id);
    worker.workStatus = status;
    await worker.save();

    res.json({
      message: 'Status updated successfully',
      status: worker.workStatus
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;