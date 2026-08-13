const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const User = require('../models/User');

// Recalculates a provider's avgRating and numReviews
const recalcProviderRating = async (providerId) => {
  const stats = await Review.aggregate([
    { $match: { provider: providerId } },
    { $group: { _id: '$provider', avgRating: { $avg: '$rating' }, numReviews: { $sum: 1 } } },
  ]);

  await User.findByIdAndUpdate(providerId, {
    avgRating: stats.length ? Math.round(stats[0].avgRating * 10) / 10 : 0,
    numReviews: stats.length ? stats[0].numReviews : 0,
  });
};

// @desc    Create a review for a completed booking
// @route   POST /api/reviews
// @access  Private/Customer
const createReview = asyncHandler(async (req, res) => {
  const { bookingId, rating, comment } = req.body;

  if (!bookingId || !rating) {
    res.status(400);
    throw new Error('Booking and rating are required');
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  if (booking.customer.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('You can only review your own bookings');
  }

  if (booking.status !== 'Completed') {
    res.status(400);
    throw new Error('You can only review completed bookings');
  }

  if (booking.isReviewed) {
    res.status(400);
    throw new Error('This booking has already been reviewed');
  }

  const review = await Review.create({
    booking: bookingId,
    customer: req.user._id,
    provider: booking.provider,
    rating,
    comment,
  });

  booking.isReviewed = true;
  await booking.save();

  await recalcProviderRating(booking.provider);

  res.status(201).json({ success: true, data: review });
});

// @desc    Get all reviews for a provider
// @route   GET /api/reviews/provider/:providerId
// @access  Public
const getProviderReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ provider: req.params.providerId })
    .populate('customer', 'name avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: reviews.length, data: reviews });
});

module.exports = { createReview, getProviderReviews };
