const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// @desc    Update logged-in user's own profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'address', 'avatar'];
  const providerFields = ['category', 'bio', 'experienceYears', 'hourlyRate', 'skills', 'availability'];

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (req.user.role === 'provider') {
    providerFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, data: user });
});

// @desc    List/search/filter verified providers
// @route   GET /api/users/providers
// @access  Public
const getProviders = asyncHandler(async (req, res) => {
  const { category, search, minRating, maxRate, sort, page = 1, limit = 12 } = req.query;

  const query = { role: 'provider', isActive: true };

  if (category) query.category = category;
  if (minRating) query.avgRating = { $gte: Number(minRating) };
  if (maxRate) query.hourlyRate = { ...query.hourlyRate, $lte: Number(maxRate) };
  if (search) query.$text = { $search: search };

  let sortOption = { avgRating: -1, numReviews: -1 };
  if (sort === 'price_asc') sortOption = { hourlyRate: 1 };
  if (sort === 'price_desc') sortOption = { hourlyRate: -1 };
  if (sort === 'newest') sortOption = { createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);

  const [providers, total] = await Promise.all([
    User.find(query).sort(sortOption).skip(skip).limit(Number(limit)),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: providers.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
    data: providers,
  });
});

// @desc    Get single provider's public profile
// @route   GET /api/users/providers/:id
// @access  Public
const getProviderById = asyncHandler(async (req, res) => {
  const provider = await User.findOne({ _id: req.params.id, role: 'provider' }).populate(
    'servicesOffered',
    'name category basePrice icon'
  );

  if (!provider) {
    res.status(404);
    throw new Error('Provider not found');
  }

  res.json({ success: true, data: provider });
});

module.exports = { updateProfile, getProviders, getProviderById };
