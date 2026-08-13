const asyncHandler = require('express-async-handler');
const Service = require('../models/Service');

// @desc    Get all active services (with optional search/category filter)
// @route   GET /api/services
// @access  Public
const getServices = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const query = { isActive: true };

  if (category) query.category = category;
  if (search) query.$text = { $search: search };

  const services = await Service.find(query).sort({ category: 1, name: 1 });
  res.json({ success: true, count: services.length, data: services });
});

// @desc    Get single service
// @route   GET /api/services/:id
// @access  Public
const getServiceById = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    res.status(404);
    throw new Error('Service not found');
  }
  res.json({ success: true, data: service });
});

// @desc    Create a service
// @route   POST /api/services
// @access  Private/Admin
const createService = asyncHandler(async (req, res) => {
  const { name, category, description, basePrice, icon } = req.body;

  if (!name || !category || !description || basePrice === undefined) {
    res.status(400);
    throw new Error('Name, category, description, and basePrice are required');
  }

  const service = await Service.create({ name, category, description, basePrice, icon });
  res.status(201).json({ success: true, data: service });
});

// @desc    Update a service
// @route   PUT /api/services/:id
// @access  Private/Admin
const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!service) {
    res.status(404);
    throw new Error('Service not found');
  }

  res.json({ success: true, data: service });
});

// @desc    Delete (deactivate) a service
// @route   DELETE /api/services/:id
// @access  Private/Admin
const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    res.status(404);
    throw new Error('Service not found');
  }
  service.isActive = false;
  await service.save();
  res.json({ success: true, message: 'Service deactivated' });
});

module.exports = { getServices, getServiceById, createService, updateService, deleteService };
