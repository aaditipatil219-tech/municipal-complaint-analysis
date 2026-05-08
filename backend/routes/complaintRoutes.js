const express = require('express');
const router = express.Router();
const multer = require('multer');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { calculatePriorityScore, determinePriorityLevel } = require('../utils/priorityEngine');
const { sendEmail } = require('../utils/emailService');

// Configure Multer for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Priority calculation is now imported from priorityEngine.js

// Create Complaint
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const { type, description, location } = req.body;
    
    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    // Map complaint type to budget category required by schema
    const typeToCategory = {
      'Water Leakage': 'water_supply',
      'Garbage Overflow': 'sanitation',
      'Pothole': 'road_maintenance',
      'Streetlight Issue': 'electrical',
      'Sewage Problem': 'sewage',
      'Road Damage': 'road_maintenance',
      'Other': 'sanitation'
    };

    const budgetCategory = typeToCategory[type] || 'sanitation';

    const complaint = new Complaint({
      userId: req.user._id,
      type,
      description,
      imageUrl,
      location,
      budget: { category: budgetCategory }
    });

    // Calculate priority
    const priorityScore = await calculatePriorityScore(complaint);
    complaint.priorityScore = priorityScore;
    complaint.priorityLevel = determinePriorityLevel(priorityScore);

    await complaint.save();
    await complaint.populate('userId', 'name email');

    // Award points to the user for raising a complaint (10 points default)
    try {
      if (complaint.pointsAwarded > 0 && complaint.pointsStatus === 'pending') {
        await User.findByIdAndUpdate(complaint.userId._id, { $inc: { points: complaint.pointsAwarded } });
        complaint.pointsStatus = 'awarded';
        await complaint.save();
      }
    } catch (err) {
      console.error('Error awarding points to user:', err);
    }

    // Send confirmation email
    await sendEmail(
      complaint.userId.email,
      'Complaint Registered Successfully',
      `Your complaint regarding ${type} has been registered successfully. Complaint ID: ${complaint._id}`,
      `<h1>Complaint Registered</h1>
      <p>Dear ${complaint.userId.name},</p>
      <p>Your complaint has been registered successfully.</p>
      <p><strong>Details:</strong></p>
      <ul>
        <li>Complaint ID: ${complaint._id}</li>
        <li>Type: ${type}</li>
        <li>Priority Level: ${complaint.priorityLevel}</li>
        <li>Status: ${complaint.status}</li>
      </ul>
      <p>We will keep you updated on the progress.</p>`
    );

    res.status(201).json({
      message: 'Complaint created successfully',
      complaint
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all complaints (for admin or user's own complaints)
router.get('/', authMiddleware, async (req, res) => {
  try {
    let query = {};
    
    // If not admin, only show user's complaints
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }

    const complaints = await Complaint.find(query)
      .populate('userId', 'name email')
      .sort({ date: -1 });

    res.json(complaints);
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single complaint by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('userId', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if user owns the complaint or is admin
    if (req.user.role !== 'admin' && complaint.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(complaint);
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update complaint status (Admin only)
router.put('/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status, assignedTo } = req.body;
    const updateData = { status };

    if (assignedTo) {
      updateData.assignedTo = assignedTo;
    }

    if (status === 'Resolved') {
      updateData.resolutionDate = new Date();
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('userId', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Send status update email
    await sendEmail(
      complaint.userId.email,
      `Complaint Status Updated: ${status}`,
      `Your complaint (ID: ${complaint._id}) status has been updated to ${status}.`,
      `<h1>Complaint Status Updated</h1>
      <p>Dear ${complaint.userId.name},</p>
      <p>Your complaint status has been updated.</p>
      <p><strong>Details:</strong></p>
      <ul>
        <li>Complaint ID: ${complaint._id}</li>
        <li>New Status: ${status}</li>
        <li>Type: ${complaint.type}</li>
        ${status === 'Resolved' ? '<li>Resolution Date: ' + complaint.resolutionDate.toLocaleDateString() + '</li>' : ''}
      </ul>
      ${status === 'Resolved' ? '<p>Please provide your feedback on the resolution.</p>' : ''}`
    );

    res.json({ message: 'Complaint status updated', complaint });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update complaint (User can edit their own complaints before resolution)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { type, description, location } = req.body;
    
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if user owns the complaint
    if (complaint.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if already resolved (users can't edit resolved complaints)
    if (complaint.status === 'Resolved' || complaint.status === 'In Progress') {
      return res.status(400).json({ message: 'Cannot edit complaint that is already in progress or resolved' });
    }

    complaint.type = type;
    complaint.description = description;
    complaint.location = location;

    // Recalculate priority
    const priorityScore = await calculatePriorityScore(complaint);
    complaint.priorityScore = priorityScore;
    complaint.priorityLevel = determinePriorityLevel(priorityScore);

    await complaint.save();
    res.json({ message: 'Complaint updated successfully', complaint });
  } catch (error) {
    console.error('Update complaint error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete complaint (User can delete their own complaints before resolution)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if user owns the complaint
    if (complaint.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if already resolved or in progress
    if (complaint.status === 'Resolved' || complaint.status === 'In Progress') {
      return res.status(400).json({ message: 'Cannot delete complaint that is in progress or resolved' });
    }

    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    console.error('Delete complaint error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Submit citizen feedback
router.post('/:id/feedback', authMiddleware, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if complaint is resolved and owned by user
    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ message: 'Can only provide feedback for resolved complaints' });
    }

    if (complaint.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    complaint.citizenFeedback = { rating, comment, submittedAt: new Date() };
    await complaint.save();

    res.json({ message: 'Feedback submitted successfully', complaint });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get analytics (Admin only)
router.get('/analytics/summary', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const pendingCount = await Complaint.countDocuments({ status: 'Pending' });
    const inProgressCount = await Complaint.countDocuments({ status: 'In Progress' });
    const resolvedCount = await Complaint.countDocuments({ status: 'Resolved' });

    const complaintsByType = await Complaint.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    const complaintsByPriority = await Complaint.aggregate([
      { $group: { _id: '$priorityLevel', count: { $sum: 1 } } }
    ]);

    res.json({
      totalComplaints,
      pendingCount,
      inProgressCount,
      resolvedCount,
      resolutionRate: totalComplaints > 0 ? ((resolvedCount / totalComplaints) * 100).toFixed(2) : 0,
      complaintsByType,
      complaintsByPriority
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

