import asyncHandler from 'express-async-handler';
import GeoFence from '../models/GeoFence.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';
import { sequelize } from '../config/db.js';

// @desc    Get all geofences
// @route   GET /api/v1/geofences
// @access  Private/Admin
export const getGeoFences = asyncHandler(async (req, res) => {
  const { fenceType, isActive, page = 1, limit = 25 } = req.query;

  const where = {};
  if (fenceType) where.fenceType = fenceType;
  if (isActive !== undefined) where.isActive = isActive === 'true';

  const offset = (page - 1) * limit;

  const { count, rows: geofences } = await GeoFence.findAndCountAll({
    where,
    include: [
      { model: User, as: 'createdBy', attributes: ['id', 'name'] },
      { model: User, as: 'updatedBy', attributes: ['id', 'name'] }
    ],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset: parseInt(offset)
  });

  res.status(200).json({
    success: true,
    count: geofences.length,
    total: count,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    },
    data: geofences,
  });
});

// @desc    Get single geofence
// @route   GET /api/v1/geofences/:id
// @access  Private
export const getGeoFence = asyncHandler(async (req, res) => {
  const geofence = await GeoFence.findByPk(req.params.id, {
    include: [
      { model: User, as: 'createdBy', attributes: ['id', 'name'] },
      { model: User, as: 'updatedBy', attributes: ['id', 'name'] }
    ]
  });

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
// @access  Private/Admin/Authority
export const createGeoFence = asyncHandler(async (req, res) => {
  const { name, description, geometry, fenceType, sensitivityLevel, isActive, metadata } = req.body;
  const createdById = req.user.id;

  const geofence = await GeoFence.create({
    name,
    description,
    geometry,
    fenceType,
    sensitivityLevel: sensitivityLevel || 'low',
    isActive: isActive !== undefined ? isActive : true,
    metadata: metadata || {},
    createdById
  });

  // Emit real-time update via Socket.IO
  const io = req.app.get('io');
  if (io) {
    io.emit('geofence_created', geofence);
  }

  res.status(201).json({
    success: true,
    data: geofence,
  });
});

// @desc    Update geofence
// @route   PUT /api/v1/geofences/:id
// @access  Private/Admin/Authority
export const updateGeoFence = asyncHandler(async (req, res) => {
  const geofence = await GeoFence.findByPk(req.params.id);

  if (!geofence) {
    res.status(404);
    throw new Error('Geofence not found');
  }

  // Update geofence
  await geofence.update({
    ...req.body,
    updatedById: req.user.id
  });

  // Emit real-time update via Socket.IO
  const io = req.app.get('io');
  if (io) {
    io.emit('geofence_updated', geofence);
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
  const geofence = await GeoFence.findByPk(req.params.id);

  if (!geofence) {
    res.status(404);
    throw new Error('Geofence not found');
  }

  await geofence.destroy();

  // Emit real-time update via Socket.IO
  const io = req.app.get('io');
  if (io) {
    io.emit('geofence_deleted', { id: req.params.id });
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

  // Alert logic: If user enters a high-risk zone, trigger alert
  const alertZones = geofences.filter(gf => ['high', 'critical'].includes(gf.sensitivityLevel));
  if (alertZones.length > 0) {
    logger.warn(`User ${req.user.id} entered sensitive geo-fence zones:`, alertZones.map(z => z.name));
    // In a real app, trigger push notification or incident here
  }

  res.status(200).json({
    success: true,
    count: geofences.length,
    data: geofences,
    alerts: alertZones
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

  const geofences = await GeoFence.findNearby([longitude, latitude], maxDistance);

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

  const where = { fenceType: type };
  if (active !== undefined) {
    where.isActive = active === 'true';
  }

  const geofences = await GeoFence.findAll({ where });

  res.status(200).json({
    success: true,
    count: geofences.length,
    data: geofences,
  });
});

// @desc    Toggle geofence active status
// @route   PUT /api/v1/geofences/:id/toggle-active
// @access  Private/Admin/Authority
export const toggleGeoFenceActive = asyncHandler(async (req, res) => {
  const geofence = await GeoFence.findByPk(req.params.id);

  if (!geofence) {
    res.status(404);
    throw new Error('Geofence not found');
  }

  // Toggle active status
  geofence.isActive = !geofence.isActive;
  geofence.updatedById = req.user.id;

  await geofence.save();

  // Emit real-time update via Socket.IO
  const io = req.app.get('io');
  if (io) {
    io.emit('geofence_updated', geofence);
  }

  res.status(200).json({
    success: true,
    data: geofence,
  });
});

// @desc    Get geofence statistics
// @route   GET /api/v1/geofences/stats
// @access  Private/Admin/Authority
export const getGeoFenceStats = asyncHandler(async (req, res) => {
  const total = await GeoFence.count();
  const activeCount = await GeoFence.count({ where: { isActive: true } });

  const byType = await GeoFence.findAll({
    attributes: ['fenceType', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
    group: ['fenceType']
  });

  res.status(200).json({
    success: true,
    data: {
      total,
      active: activeCount,
      inactive: total - activeCount,
      byType,
    },
  });
});
