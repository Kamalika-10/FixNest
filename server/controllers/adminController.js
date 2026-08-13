const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

// @desc    Dashboard summary stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalCustomers, totalProviders, totalServices, bookingsByStatus, totalReviews, avgPlatformRating, recentBookings] =
    await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider' }),
      Service.countDocuments({ isActive: true }),
      Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Review.countDocuments(),
      Review.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]),
      Booking.find()
        .populate('customer', 'name')
        .populate('provider', 'name')
        .populate('service', 'name')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

  const statusMap = bookingsByStatus.reduce((acc, cur) => {
    acc[cur._id] = cur.count;
    return acc;
  }, {});

  res.json({
    success: true,
    data: {
      totalCustomers,
      totalProviders,
      totalServices,
      totalBookings: Object.values(statusMap).reduce((a, b) => a + b, 0),
      bookingsByStatus: statusMap,
      totalReviews,
      avgPlatformRating: avgPlatformRating.length ? Math.round(avgPlatformRating[0].avg * 10) / 10 : 0,
      recentBookings,
    },
  });
});

// @desc    Get all users (optionally filter by role)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const query = {};
  if (role) query.role = role;
  if (search) query.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(query),
  ]);

  res.json({ success: true, count: users.length, total, page: Number(page), pages: Math.ceil(total / limit), data: users });
});

// @desc    Activate/deactivate or verify a user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive, isVerified } = req.body;
  const updates = {};
  if (isActive !== undefined) updates.isActive = isActive;
  if (isVerified !== undefined) updates.isVerified = isVerified;

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json({ success: true, data: user });
});

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
});

// @desc    Get all bookings (admin oversight)
// @route   GET /api/admin/bookings
// @access  Private/Admin
const getAllBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('customer', 'name email')
      .populate('provider', 'name email category')
      .populate('service', 'name category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Booking.countDocuments(query),
  ]);

  res.json({ success: true, count: bookings.length, total, page: Number(page), pages: Math.ceil(total / limit), data: bookings });
});

module.exports = { getDashboardStats, getAllUsers, updateUserStatus, deleteUser, getAllBookings };
