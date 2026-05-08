const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authMiddleware } = require('../middleware/authMiddleware');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Signup Route
router.post('/signup', async (req, res) => {
  try {
    const { email, password, name, role, workRole } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Validate work role if registering as worker
    if (role === 'worker') {
      if (!workRole || !['sanitation', 'electrical', 'road_maintenance', 'water_supply', 'sewage'].includes(workRole)) {
        return res.status(400).json({ message: 'Valid work role required for worker registration' });
      }
    }

    // Create new user with work role if applicable
    const user = new User({
      email,
      password,
      name,
      role: role || 'citizen',
      workRole: role === 'worker' ? workRole : null,
      workStatus: role === 'worker' ? 'available' : null
    });
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        points: user.points,
        workRole: user.workRole,
        workStatus: user.workStatus
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login Route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        points: user.points,
        workRole: user.workRole,
        workStatus: user.workStatus
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get authenticated user's profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      points: user.points,
      workRole: user.workRole,
      workStatus: user.workStatus
    });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Redeem points for money (example: 10 points = ₹100 based on POINTS_TO_MONEY_RATIO)
router.post('/redeem', authMiddleware, async (req, res) => {
  try {
    const { points } = req.body;
    const user = await User.findById(req.user._id);
    const ratio = parseFloat(process.env.POINTS_TO_MONEY_RATIO) || 10; // points per ₹100

    if (!points || points <= 0) {
      return res.status(400).json({ message: 'Invalid points value' });
    }
    if (user.points < points) {
      return res.status(400).json({ message: 'Not enough points to redeem' });
    }

    // Deduct points
    user.points -= points;
    await user.save();

    // Calculate amount in INR (assuming ratio means X points = ₹100)
    const amount = (points / ratio) * 100;

    res.json({ message: 'Points redeemed successfully', pointsRedeemed: points, amount });
  } catch (err) {
    console.error('Redeem error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

