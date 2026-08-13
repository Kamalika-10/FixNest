const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user (customer, provider, or admin)
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, category, bio, experienceYears, hourlyRate, skills } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email, and password are required');
  }

  const userExists = await User.findOne({ email: email.toLowerCase() });
  if (userExists) {
    res.status(400);
    throw new Error('An account with this email already exists');
  }

  // Prevent public self-registration as admin
  const finalRole = role === 'provider' ? 'provider' : 'customer';

  const userData = { name, email, password, phone, role: finalRole };

  if (finalRole === 'provider') {
    if (!category) {
      res.status(400);
      throw new Error('Service category is required for providers');
    }
    Object.assign(userData, {
      category,
      bio: bio || '',
      experienceYears: experienceYears || 0,
      hourlyRate: hourlyRate || 0,
      skills: skills || [],
    });
  }

  const user = await User.create(userData);

  res.status(201).json({
    success: true,
    data: user,
    token: generateToken(user._id, user.role),
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('This account has been deactivated. Contact support.');
  }

  res.json({
    success: true,
    data: user,
    token: generateToken(user._id, user.role),
  });
});

// @desc    Get logged-in user's profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = { registerUser, loginUser, getMe };
