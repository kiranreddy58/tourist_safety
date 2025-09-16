import asyncHandler from 'express-async-handler';
import Incident from '../models/Incident.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

// @desc    Get all incidents
// @route   GET /api/v1/incidents
// @access  Private
export const getIncidents = asyncHandler(async (req, res) => {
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
  let query = Incident.find(JSON.parse(queryStr));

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
  const total = await Incident.countDocuments(JSON.parse(queryStr));

  query = query.skip(startIndex).limit(limit);

  // Executing query
  const incidents = await query;

  // Pagination result
  const pagination = {};

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }

  res.status(200).json({
    success: true,
    count: incidents.length,
    pagination,
    data: incidents
  });
});

// @desc    Get single incident
// @route   GET /api/v1/incidents/:id
// @access  Private
export const getIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  // Make sure user is incident owner or admin/authority
  if (
    incident.user.toString() !== req.user.id && 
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
  // Add user to req.body
  req.body.user = req.user.id;

  // If user is not admin/authority, they can only create incidents for themselves
  if (req.body.user && req.body.user !== req.user.id && 
      !['admin', 'authority'].includes(req.user.role)) {
    res.status(401);
    throw new Error('Not authorized to create incidents for other users');
  }

  // Create incident
  const incident = await Incident.create(req.body);

  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').to('authorities').emit('incident_created', incident);
  }

  res.status(201).json({
    success: true,
    data: incident
  });
});

// @desc    Update incident
// @route   PUT /api/v1/incidents/:id
// @access  Private
export const updateIncident = asyncHandler(async (req, res) => {
  let incident = await Incident.findById(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  // Make sure user is incident owner or admin/authority
  if (
    incident.user.toString() !== req.user.id && 
    !['admin', 'authority'].includes(req.user.role)
  ) {
    res.status(401);
    throw new Error('Not authorized to update this incident');
  }

  // If user is not admin/authority, they can only update their own incidents
  if (req.body.user && req.body.user !== req.user.id && 
      !['admin', 'authority'].includes(req.user.role)) {
    res.status(401);
    throw new Error('Not authorized to update incidents for other users');
  }

  // Update incident
  incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').to(`incident_${incident._id}`).emit('incident_updated', incident);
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
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  // Make sure user is incident owner or admin
  if (incident.user.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(401);
    throw new Error('Not authorized to delete this incident');
  }

  await incident.remove();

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

  // Calculate radius using Earth's radius in km
  const radius = distance / 6378.1;

  const incidents = await Incident.find({
    location: {
      $geoWithin: { $centerSphere: [[lng, lat], radius] }
    },
    status: { $ne: 'resolved' } // Only show non-resolved incidents
  });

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

  const incidents = await Incident.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: [parseFloat(lng), parseFloat(lat)]
        },
        distanceField: 'distance',
        maxDistance: parseFloat(distance) * 1000, // Convert to meters
        spherical: true,
        query: { status: { $ne: 'resolved' } } // Only show non-resolved incidents
      }
    },
    {
      $project: {
        type: 1,
        title: 1,
        description: 1,
        severity: 1,
        status: 1,
        location: 1,
        distance: 1,
        createdAt: 1
      }
    },
    { $sort: { distance: 1 } },
    { $limit: 50 }
  ]);

  res.status(200).json({
    success: true,
    count: incidents.length,
    data: incidents
  });
});

// @desc    Upload photo for incident
// @route   PUT /api/v1/incidents/:id/photo
// @access  Private
export const uploadIncidentMedia = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error(`Incident not found with id of ${req.params.id}`);
  }

  // Make sure user is incident owner or admin/authority
  if (
    incident.user.toString() !== req.user.id && 
    !['admin', 'authority'].includes(req.user.role)
  ) {
    res.status(401);
    throw new Error(`User ${req.user.id} is not authorized to update this incident`);
  }

  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('Please upload a file');
  }

  // Process each file
  const mediaFiles = req.files.map(file => {
    // In a real app, you would upload to a cloud storage service like S3, Cloudinary, etc.
    // This is a simplified example that just saves to the local filesystem
    const fileExt = path.extname(file.originalname).toLowerCase();
    const fileName = `incident_${incident._id}_${Date.now()}${fileExt}`;
    const uploadPath = path.join(
      path.dirname(fileURLToPath(import.meta.url)),
      '../../public/uploads',
      fileName
    );

    // Create directory if it doesn't exist
    if (!fs.existsSync(path.dirname(uploadPath))) {
      fs.mkdirSync(path.dirname(uploadPath), { recursive: true });
    }

    // Move file to uploads directory
    fs.renameSync(file.path, uploadPath);

    // Determine file type
    let fileType = 'document';
    if (['.jpg', '.jpeg', '.png', '.gif'].includes(fileExt)) {
      fileType = 'image';
    } else if (['.mp4', '.webm', '.mov'].includes(fileExt)) {
      fileType = 'video';
    } else if (['.mp3', '.wav', '.ogg'].includes(fileExt)) {
      fileType = 'audio';
    }

    return {
      url: `/uploads/${fileName}`,
      type: fileType,
      caption: file.originalname
    };
  });

  // Add media to incident
  incident.media = [...(incident.media || []), ...mediaFiles];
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
  const { assignedTo } = req.body;
  
  if (!assignedTo) {
    res.status(400);
    throw new Error('Please provide a user ID to assign this incident to');
  }

  // Check if assigned user exists and is a responder/authority
  const assignedUser = await User.findOne({
    _id: assignedTo,
    role: { $in: ['authority', 'admin'] }
  });

  if (!assignedUser) {
    res.status(404);
    throw new Error('No authority/responder found with that ID');
  }

  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  // Update incident
  incident.assignedTo = assignedTo;
  incident.status = 'in_progress';
  
  await incident.save();

  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').to(`user_${assignedTo}`).emit('incident_assigned', incident);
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

  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  // If resolving, set resolvedAt timestamp
  if (status === 'resolved' && incident.status !== 'resolved') {
    incident.resolvedAt = Date.now();
  }
  
  incident.status = status;
  await incident.save();

  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').to(`incident_${incident._id}`).emit('incident_status_updated', incident);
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

  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    res.status(404);
    throw new Error('Incident not found');
  }

  // Make sure user is incident owner or admin/authority
  if (
    incident.user.toString() !== req.user.id && 
    !['admin', 'authority'].includes(req.user.role)
  ) {
    res.status(401);
    throw new Error('Not authorized to add notes to this incident');
  }

  // Create note
  const note = {
    user: req.user.id,
    text,
    isInternal: isInternal || false
  };

  incident.notes.unshift(note);
  await incident.save();

  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').to(`incident_${incident._id}`).emit('incident_note_added', {
      incidentId: incident._id,
      note: {
        ...note,
        user: {
          _id: req.user._id,
          name: req.user.name,
          role: req.user.role
        }
      }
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
  const stats = await Incident.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgSeverity: { $avg: { $indexOfArray: [['low', 'medium', 'high', 'critical'], '$severity'] } }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$count' },
        statuses: { $push: { status: '$_id', count: '$count' } },
        avgSeverity: { $avg: '$avgSeverity' }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'assignedTo',
        foreignField: '_id',
        as: 'assignedUser'
      }
    }
  ]);

  // Get incidents by type
  const incidentsByType = await Incident.aggregate([
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } }
  ]);

  // Get recent incidents
  const recentIncidents = await Incident.find()
    .sort('-createdAt')
    .limit(5)
    .populate('user', 'name email phone')
    .populate('assignedTo', 'name email');

  res.status(200).json({
    success: true,
    data: {
      stats: stats[0] || { total: 0, statuses: [], avgSeverity: 0 },
      incidentsByType,
      recentIncidents
    }
  });
});
