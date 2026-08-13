const asyncHandler = require('express-async-handler');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Service = require('../models/Service');

const VALID_TRANSITIONS = {
  Pending: ['Accepted', 'Rejected', 'Cancelled'],
  Accepted: ['In Progress', 'Cancelled'],
  'In Progress': ['Completed'],
  Completed: [],
  Rejected: [],
  Cancelled: [],
};

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private/Customer
const createBooking = asyncHandler(async (req, res) => {
  const { providerId, serviceId, scheduledDate, timeSlot, address, notes } = req.body;

  if (!providerId || !serviceId || !scheduledDate || !timeSlot || !address?.street || !address?.city) {
    res.status(400);
    throw new Error('Provider, service, date, time slot, and address are required');
  }

  const [provider, service] = await Promise.all([
    User.findOne({ _id: providerId, role: 'provider', isActive: true }),
    Service.findOne({ _id: serviceId, isActive: true }),
  ]);

  if (!provider) {
    res.status(404);
    throw new Error('Provider not found');
  }
  if (!service) {
    res.status(404);
    throw new Error('Service not found');
  }

  if (new Date(scheduledDate) < new Date().setHours(0, 0, 0, 0)) {
    res.status(400);
    throw new Error('Scheduled date cannot be in the past');
  }

  const booking = await Booking.create({
    customer: req.user._id,
    provider: providerId,
    service: serviceId,
    scheduledDate,
    timeSlot,
    address,
    notes,
    price: service.basePrice,
  });

  const populated = await booking.populate([
    { path: 'provider', select: 'name category avgRating phone' },
    { path: 'service', select: 'name category basePrice' },
  ]);

  res.status(201).json({ success: true, data: populated });
});

// @desc    Get bookings for the logged-in user (customer sees own, provider sees own)
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = req.user.role === 'provider' ? { provider: req.user._id } : { customer: req.user._id };

  if (status) query.status = status;

  const bookings = await Booking.find(query)
    .populate('customer', 'name phone avatar')
    .populate('provider', 'name category avgRating phone')
    .populate('service', 'name category basePrice icon')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: bookings.length, data: bookings });
});

// @desc    Get single booking by id (only participants or admin)
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('customer', 'name phone avatar')
    .populate('provider', 'name category avgRating phone')
    .populate('service', 'name category basePrice icon');

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const isParticipant =
    booking.customer._id.toString() === req.user._id.toString() ||
    booking.provider._id.toString() === req.user._id.toString();

  if (!isParticipant && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this booking');
  }

  res.json({ success: true, data: booking });
});

// @desc    Update booking status (provider accepts/rejects/progresses; customer cancels)
// @route   PUT /api/bookings/:id/status
// @access  Private
const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, cancelReason } = req.body;
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const isProvider = booking.provider.toString() === req.user._id.toString();
  const isCustomer = booking.customer.toString() === req.user._id.toString();

  if (!isProvider && !isCustomer && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this booking');
  }

  // Customers may only cancel; providers drive the accept -> progress -> complete flow
  if (isCustomer && !isProvider) {
    if (status !== 'Cancelled') {
      res.status(403);
      throw new Error('Customers may only cancel a booking');
    }
  }

  const allowedNext = VALID_TRANSITIONS[booking.status] || [];
  if (!allowedNext.includes(status)) {
    res.status(400);
    throw new Error(`Cannot change status from "${booking.status}" to "${status}"`);
  }

  booking.status = status;
  if (status === 'Cancelled' && cancelReason) booking.cancelReason = cancelReason;

  await booking.save();

  res.json({ success: true, data: booking });
});

module.exports = { createBooking, getMyBookings, getBookingById, updateBookingStatus };
