import asyncHandler from 'express-async-handler';
import GeoFence from '../models/GeoFence.js';
import logger from '../utils/logger.js';

// @desc    Get all geofences
// @route   GET /api/v1/geofences
// @access  Private/Admin
export const getGeoFences = asyncHandler(async (req, res) => {
  // Copy req.query
  const reqQuery = { ...req.query };

  // Fields to exclude
  const removeFields = ['select', 'sort', 'page', 'limit'];

  // Loop over removeFields and delete them from reqQuery
  removeFields.forEach(param => delete reqQuery[param]);

  // Create query string
  let queryStr = JSON.stringify(reqQuery);

  // Create operators ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

  // Finding resource
  let query = GeoFence.find(JSON.parse(queryStr));

  // Select Fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ');
    query = query.select(fields);
  }

  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 25;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await GeoFence.countDocuments(JSON.parse(queryStr));

  query = query.skip(startIndex).limit(limit);

  // Executing query
  const geofences = await query;

  // Pagination result
  const pagination = {};

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit,
    };
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit,
    };
  }

  res.status(200).json({
    success: true,
    count: geofences.length,
    pagination,
    data: geofences,
  });
});

// @desc    Get single geofence
// @route   GET /api/v1/geofences/:id
// @access  Private
export const getGeoFence = asyncHandler(async (req, res) => {
  const geofence = await GeoFence.findById(req.params.id);

  if (!geofence) {
    res.status(404);
    throw new Error('Geofence not found');
  }

  res.status(200).json({
    success: true,
    data: geofence,
  });
});

// @desc    Create new geofence
// @route   POST /api/v1/geofences
// @access  Private/Admin
export const createGeoFence = asyncHandler(async (req, res) => {
  // Add user to req.body
  req.body.createdBy = req.user.id;

  const geofence = await GeoFence.create(req.body);

  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').emit('geofence_created', geofence);
  }

  res.status(201).json({
    success: true,
    data: geofence,
  });
});

// @desc    Update geofence
// @route   PUT /api/v1/geofences/:id
// @access  Private/Admin
export const updateGeoFence = asyncHandler(async (req, res) => {
  let geofence = await GeoFence.findById(req.params.id);

  if (!geofence) {
    res.status(404);
    throw new Error('Geofence not found');
  }

  // Add updatedBy
  req.body.updatedBy = req.user.id;

  // Update geofence
  geofence = await GeoFence.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').emit('geofence_updated', geofence);
  }

  res.status(200).json({
    success: true,
    data: geofence,
  });
});

// @desc    Delete geofence
// @route   DELETE /api/v1/geofences/:id
// @access  Private/Admin
export const deleteGeoFence = asyncHandler(async (req, res) => {
  const geofence = await GeoFence.findById(req.params.id);

  if (!geofence) {
    res.status(404);
    throw new Error('Geofence not found');
  }

  await geofence.remove();

  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').emit('geofence_deleted', { _id: req.params.id });
  }

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get geofences containing a point
// @route   GET /api/v1/geofences/containing
// @access  Private
export const getGeoFencesContainingPoint = asyncHandler(async (req, res) => {
  const { lng, lat } = req.query;

  if (!lng || !lat) {
    res.status(400);
    throw new Error('Please provide both longitude (lng) and latitude (lat)');
  }

  const longitude = parseFloat(lng);
  const latitude = parseFloat(lat);

  if (isNaN(longitude) || isNaN(latitude)) {
    res.status(400);
    throw new Error('Invalid coordinates provided');
  }

  const geofences = await GeoFence.findContaining([longitude, latitude]);

  res.status(200).json({
    success: true,
    count: geofences.length,
    data: geofences,
  });
});

// @desc    Get nearby geofences
// @route   GET /api/v1/geofences/nearby
// @access  Private
export const getNearbyGeoFences = asyncHandler(async (req, res) => {
  const { lng, lat, distance = 5000 } = req.query;

  if (!lng || !lat) {
    res.status(400);
    throw new Error('Please provide both longitude (lng) and latitude (lat)');
  }

  const longitude = parseFloat(lng);
  const latitude = parseFloat(lat);
  const maxDistance = parseInt(distance, 10);

  if (isNaN(longitude) || isNaN(latitude) || isNaN(maxDistance)) {
    res.status(400);
    throw new Error('Invalid parameters provided');
  }

  const geofences = await GeoFence.findNearby(
    [longitude, latitude],
    maxDistance
  );

  res.status(200).json({
    success: true,
    count: geofences.length,
    data: geofences,
  });
});

// @desc    Get geofences by type
// @route   GET /api/v1/geofences/type/:type
// @access  Private
export const getGeoFencesByType = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const { active } = req.query;

  const query = { fenceType: type };
  
  // Filter by active status if provided
  if (active !== undefined) {
    query.isActive = active === 'true';
  }

  const geofences = await GeoFence.find(query);

  res.status(200).json({
    success: true,
    count: geofences.length,
    data: geofences,
  });
});

// @desc    Toggle geofence active status
// @route   PUT /api/v1/geofences/:id/toggle-active
// @access  Private/Admin
export const toggleGeoFenceActive = asyncHandler(async (req, res) => {
  const geofence = await GeoFence.findById(req.params.id);

  if (!geofence) {
    res.status(404);
    throw new Error('Geofence not found');
  }

  // Toggle active status
  geofence.isActive = !geofence.isActive;
  geofence.updatedBy = req.user.id;
  
  await geofence.save();

  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').emit('geofence_updated', geofence);
  }

  res.status(200).json({
    success: true,
    data: geofence,
  });
});

// @desc    Get geofence statistics
// @route   GET /api/v1/geofences/stats
// @access  Private/Admin
export const getGeoFenceStats = asyncHandler(async (req, res) => {
  const stats = await GeoFence.aggregate([
    {
      $group: {
        _id: '$fenceType',
        count: { $sum: 1 },
        active: {
          $sum: {
            $cond: [{ $eq: ['$isActive', true] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        fenceType: '$_id',
        count: 1,
        active: 1,
        inactive: { $subtract: ['$count', '$active'] },
      },
    },
  ]);

  const total = await GeoFence.countDocuments();
  const active = await GeoFence.countDocuments({ isActive: true });

  res.status(200).json({
    success: true,
    data: {
      total,
      active,
      inactive: total - active,
      byType: stats,
    },
  });
});
