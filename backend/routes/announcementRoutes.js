const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// Get active announcements (public)
router.get('/active', async (req, res) => {
  try {
    const announcements = await Announcement.getActive();
    res.json(announcements);
  } catch (err) {
    console.error('Get announcements error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Admin: create announcement
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const data = req.body;
    data.createdBy = req.user._id;
    const ann = new Announcement(data);
    await ann.save();
    res.status(201).json({ message: 'Announcement created', announcement: ann });
  } catch (err) {
    console.error('Create announcement error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
