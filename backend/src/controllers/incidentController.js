import asyncHandler from 'express-async-handler';
import Incident from '../models/Incident.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { sequelize } from '../config/db.js';

// @desc    Get all incidents
// @route   GET /api/v1/incidents
// @access  Private
export const getIncidents = asyncHandler(async (req, res) => {
  const { status, severity, type, page = 1, limit = 25 } = req.query;

  const where = {};
  if (status) where.status = status;
  if (severity) where.severity = severity;
  if (type) where.type = type;

  // Filter for regular users to only see their own incidents
  if (!['admin', 'authority'].includes(req.user.role)) {
    where.userId = req.user.id;
  }

  const offset = (page - 1) * limit;

  const { count, rows: incidents } = await Incident.findAndCountAll({
    where,
    include: [
      { model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
      { model: User, as: 'assignedTo', attributes: ['name', 'email'] }
    ],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset: parseInt(offset)
  });

  res.status(200).json({
    success: true,
    count: incidents.length,
    total: count,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    },
    data: incidents
  });
});

// @desc    Get single incident
// @route   GET /api/v1/incidents/:id
// @access  Private
export const getIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByPk(req.params.id, {
    include: [
      { model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
      { model: User, as: 'assignedTo', attributes: ['name', 'email'] }
    ]
  });

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  // Make sure user is incident owner or admin/authority
  if (
    incident.userId !== req.user.id &&
    !['admin', 'authority'].includes(req.user.role)
  ) {
    res.status(401);
    throw new Error('Not authorized to access this incident');
  }

  res.status(200).json({
    success: true,
    data: incident
  });
});

// @desc    Create new incident
// @route   POST /api/v1/incidents
// @access  Private
export const createIncident = asyncHandler(async (req, res) => {
  const { type, title, description, location, severity, isAnonymous } = req.body;
  const userId = req.user.id;

  // Create incident
  const incident = await Incident.create({
    userId,
    type,
    title,
    description,
    location,
    severity: severity || 'medium',
    isAnonymous: isAnonymous || false,
    status: 'reported'
  });

  // Automated E-FIR generation for high severity or specific types
  if (severity === 'critical' || severity === 'high' || ['theft', 'harassment', 'accident'].includes(type)) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    incident.firNumber = `E-FIR/${new Date().getFullYear()}/${timestamp}-${random}`;

    // Create tamper-proof audit hash
    const firData = `${incident.firNumber}:${incident.userId}:${incident.type}:${incident.createdAt}`;
    incident.auditHash = crypto.createHash('sha256').update(firData).digest('hex');

    incident.metadata = {
      ...incident.metadata,
      firGeneratedAt: new Date(),
      firStatus: 'Automated/Verified',
      policeDispatchStatus: 'Pending'
    };

    await incident.save();
    logger.info(`Automated E-FIR generated for incident ${incident.id}: ${incident.firNumber}`);
  }

  // Emit real-time update via Socket.IO
  const io = req.app.get('io');
  if (io) {
    io.to('authorities').emit('incident_created', incident);
  }

  res.status(201).json({
    success: true,
    data: incident,
    message: incident.firNumber ? `Incident reported. E-FIR Generated: ${incident.firNumber}` : 'Incident reported successfuly'
  });
});

// @desc    Update incident
// @route   PUT /api/v1/incidents/:id
// @access  Private
export const updateIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByPk(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  // Make sure user is incident owner or admin/authority
  if (
    incident.userId !== req.user.id &&
    !['admin', 'authority'].includes(req.user.role)
  ) {
    res.status(401);
    throw new Error('Not authorized to update this incident');
  }

  // Update incident
  await incident.update(req.body);

  // Emit real-time update via Socket.IO
  const io = req.app.get('io');
  if (io) {
    io.to(`incident:${incident.id}`).emit('incident_updated', incident);
  }

  res.status(200).json({
    success: true,
    data: incident
  });
});

// @desc    Delete incident
// @route   DELETE /api/v1/incidents/:id
// @access  Private
export const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByPk(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  // Make sure user is incident owner or admin
  if (incident.userId !== req.user.id && req.user.role !== 'admin') {
    res.status(401);
    throw new Error('Not authorized to delete this incident');
  }

  await incident.destroy();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get incidents within a radius
// @route   GET /api/v1/incidents/radius/:lat/:lng/:distance
// @access  Public
export const getIncidentsInRadius = asyncHandler(async (req, res) => {
  const { lat, lng, distance } = req.params;
  const coordinates = [parseFloat(lng), parseFloat(lat)];

  // Use model's static method
  const incidents = await Incident.getIncidentsInRadius(coordinates, parseFloat(distance) * 1000);

  res.status(200).json({
    success: true,
    count: incidents.length,
    data: incidents
  });
});

// @desc    Get nearby incidents
// @route   GET /api/v1/incidents/nearby
// @access  Private
export const getNearbyIncidents = asyncHandler(async (req, res) => {
  const { lat, lng, distance = 10 } = req.query; // distance in km

  if (!lat || !lng) {
    res.status(400);
    throw new Error('Please provide latitude and longitude');
  }

  // Simplified nearby search for SQLite
  const incidents = await Incident.getIncidentsInRadius([parseFloat(lng), parseFloat(lat)], parseFloat(distance) * 1000);

  res.status(200).json({
    success: true,
    count: incidents.length,
    data: incidents
  });
});

// @desc    Upload media for incident
// @route   POST /api/v1/incidents/:id/media
// @access  Private
export const uploadIncidentMedia = asyncHandler(async (req, res) => {
  const incident = await Incident.findByPk(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error(`Incident not found with id of ${req.params.id}`);
  }

  // Make sure user is incident owner or admin/authority
  if (
    incident.userId !== req.user.id &&
    !['admin', 'authority'].includes(req.user.role)
  ) {
    res.status(401);
    throw new Error(`User is not authorized to update this incident`);
  }

  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('Please upload a file');
  }

  // Process files
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  const mediaFiles = req.files.map(file => {
    const fileExt = path.extname(file.originalname).toLowerCase();
    const fileName = `incident_${incident.id}_${Date.now()}${fileExt}`;
    const uploadPath = path.join(__dirname, '../../public/uploads', fileName);

    if (!fs.existsSync(path.dirname(uploadPath))) {
      fs.mkdirSync(path.dirname(uploadPath), { recursive: true });
    }

    fs.renameSync(file.path, uploadPath);

    let fileType = 'document';
    if (['.jpg', '.jpeg', '.png', '.gif'].includes(fileExt)) fileType = 'image';
    else if (['.mp4', '.webm', '.mov'].includes(fileExt)) fileType = 'video';

    return {
      url: `/uploads/${fileName}`,
      type: fileType,
      caption: file.originalname
    };
  });

  const currentMedia = Array.isArray(incident.media) ? incident.media : [];
  incident.media = [...currentMedia, ...mediaFiles];
  await incident.save();

  res.status(200).json({
    success: true,
    data: mediaFiles
  });
});

// @desc    Assign incident to a responder
// @route   PUT /api/v1/incidents/:id/assign
// @access  Private/Admin/Authority
export const assignIncident = asyncHandler(async (req, res) => {
  const { assignedToId } = req.body;

  if (!assignedToId) {
    res.status(400);
    throw new Error('Please provide a user ID to assign this incident to');
  }

  const assignedUser = await User.findByPk(assignedToId);

  if (!assignedUser || !['authority', 'admin'].includes(assignedUser.role)) {
    res.status(404);
    throw new Error('No authority/responder found with that ID');
  }

  const incident = await Incident.findByPk(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  incident.assignedToId = assignedToId;
  incident.status = 'in_progress';

  await incident.save();

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${assignedToId}`).emit('incident_assigned', incident);
  }

  res.status(200).json({
    success: true,
    data: incident
  });
});

// @desc    Update incident status
// @route   PUT /api/v1/incidents/:id/status
// @access  Private/Admin/Authority
export const updateIncidentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['reported', 'in_progress', 'resolved', 'cancelled'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status value');
  }

  const incident = await Incident.findByPk(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  if (status === 'resolved' && incident.status !== 'resolved') {
    incident.resolvedAt = new Date();
  }

  incident.status = status;
  await incident.save();

  const io = req.app.get('io');
  if (io) {
    io.to(`incident:${incident.id}`).emit('incident_status_updated', incident);
  }

  res.status(200).json({
    success: true,
    data: incident
  });
});

// @desc    Add note to incident
// @route   POST /api/v1/incidents/:id/notes
// @access  Private
export const addIncidentNote = asyncHandler(async (req, res) => {
  const { text, isInternal } = req.body;

  if (!text) {
    res.status(400);
    throw new Error('Please add some text to the note');
  }

  const incident = await Incident.findByPk(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  if (
    incident.userId !== req.user.id &&
    !['admin', 'authority'].includes(req.user.role)
  ) {
    res.status(401);
    throw new Error('Not authorized to add notes to this incident');
  }

  const note = {
    userId: req.user.id,
    userName: req.user.name,
    text,
    isInternal: isInternal || false,
    createdAt: new Date()
  };

  const currentNotes = Array.isArray(incident.notes) ? incident.notes : [];
  incident.notes = [note, ...currentNotes];
  await incident.save();

  const io = req.app.get('io');
  if (io) {
    io.to(`incident:${incident.id}`).emit('incident_note_added', {
      incidentId: incident.id,
      note
    });
  }

  res.status(201).json({
    success: true,
    data: note
  });
});

// @desc    Get incident statistics
// @route   GET /api/v1/incidents/stats
// @access  Private/Admin/Authority
export const getIncidentStats = asyncHandler(async (req, res) => {
  const total = await Incident.count();
  const resolvedCount = await Incident.count({ where: { status: 'resolved' } });
  const inProgressCount = await Incident.count({ where: { status: 'in_progress' } });
  const reportedCount = await Incident.count({ where: { status: 'reported' } });

  const incidentsByType = await Incident.findAll({
    attributes: ['type', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
    group: ['type'],
    order: [[sequelize.literal('count'), 'DESC']]
  });

  const recentIncidents = await Incident.findAll({
    include: [
      { model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
      { model: User, as: 'assignedTo', attributes: ['name', 'email'] }
    ],
    order: [['createdAt', 'DESC']],
    limit: 5
  });

  res.status(200).json({
    success: true,
    data: {
      stats: {
        total,
        statuses: [
          { status: 'reported', count: reportedCount },
          { status: 'in_progress', count: inProgressCount },
          { status: 'resolved', count: resolvedCount }
        ]
      },
      incidentsByType,
      recentIncidents
    }
  });
});
