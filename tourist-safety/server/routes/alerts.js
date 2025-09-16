const express = require('express');
const Alert = require('../models/Alert');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @route   GET /api/alerts
// @desc    Get alerts (with filtering and pagination)
// @access  Private
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      severity,
      status,
      lat,
      lng,
      radius = 10000
    } = req.query;

    let query = {};

    // Filter by type
    if (type) {
      query.type = type;
    }

    // Filter by severity
    if (severity) {
      query.severity = severity;
    }

    // Filter by status
    if (status) {
      query.status = status;
    } else {
      // Default to active alerts
      query.status = { $in: ['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS'] };
    }

    // Location-based filtering
    if (lat && lng) {
      query['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      };
    }

    const alerts = await Alert.find(query)
      .populate('userId', 'name touristId phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Alert.countDocuments(query);

    res.json({
      success: true,
      data: {
        alerts,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch alerts',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/alerts
// @desc    Create new alert
// @access  Private
router.post('/', [
  body('type').isIn([
    'SOS', 'MEDICAL_EMERGENCY', 'SECURITY_THREAT', 'NATURAL_DISASTER',
    'TRAFFIC_ACCIDENT', 'LOST_TOURIST', 'WEATHER_WARNING', 'AREA_RESTRICTION',
    'CRIME_ALERT', 'HEALTH_ADVISORY', 'GENERAL_WARNING'
  ]).withMessage('Invalid alert type'),
  body('severity').isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).withMessage('Invalid severity'),
  body('location.coordinates').isArray({ min: 2, max: 2 }).withMessage('Valid coordinates required'),
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const alertData = {
      ...req.body,
      userId: req.user._id,
      location: {
        type: 'Point',
        coordinates: req.body.location.coordinates,
        address: req.body.location.address,
        city: req.body.location.city,
        country: req.body.location.country
      }
    };

    const alert = new Alert(alertData);
    await alert.save();

    // Broadcast alert via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.emit('new-alert', {
        alertId: alert.alertId,
        type: alert.type,
        severity: alert.severity,
        location: alert.location,
        title: alert.title,
        timestamp: alert.createdAt
      });
    }

    res.status(201).json({
      success: true,
      message: 'Alert created successfully',
      data: alert
    });

  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create alert',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/alerts/:id
// @desc    Get single alert
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id)
      .populate('userId', 'name touristId phone emergencyContact')
      .populate('responders.userId', 'name role phone');

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Increment view count
    alert.viewCount += 1;
    await alert.save();

    res.json({
      success: true,
      data: alert
    });

  } catch (error) {
    console.error('Get alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch alert',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   PUT /api/alerts/:id/status
// @desc    Update alert status
// @access  Private
router.put('/:id/status', [
  body('status').isIn(['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED']).withMessage('Invalid status'),
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { status, notes } = req.body;
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Check permissions (user can only update their own alerts, or if they're a responder)
    const isOwner = alert.userId && alert.userId.toString() === req.user._id.toString();
    const isResponder = alert.responders.some(r => r.userId.toString() === req.user._id.toString());
    const isAuthorized = isOwner || isResponder || ['admin', 'emergency_responder'].includes(req.user.role);

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this alert'
      });
    }

    const oldStatus = alert.status;
    alert.status = status;

    if (status === 'RESOLVED') {
      alert.resolvedAt = new Date();
      alert.resolvedBy = req.user._id;
      alert.resolutionNotes = notes;
      
      // Calculate response time
      if (alert.createdAt) {
        alert.responseTime = Math.floor((Date.now() - alert.createdAt.getTime()) / 1000);
      }
    }

    // Add timeline entry
    await alert.addTimelineEntry(
      'STATUS_UPDATED',
      `Status changed from ${oldStatus} to ${status}${notes ? ': ' + notes : ''}`,
      req.user._id
    );

    // Broadcast status update
    const io = req.app.get('io');
    if (io) {
      io.emit('alert-status-updated', {
        alertId: alert.alertId,
        status: alert.status,
        updatedBy: req.user.name,
        timestamp: new Date()
      });
    }

    res.json({
      success: true,
      message: 'Alert status updated successfully',
      data: alert
    });

  } catch (error) {
    console.error('Update alert status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update alert status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/alerts/nearby/:lat/:lng
// @desc    Get nearby alerts
// @access  Private
router.get('/nearby/:lat/:lng', async (req, res) => {
  try {
    const { lat, lng } = req.params;
    const { radius = 5000, limit = 20 } = req.query;

    const alerts = await Alert.findNearby(
      [parseFloat(lng), parseFloat(lat)],
      parseInt(radius),
      true
    ).limit(parseInt(limit));

    res.json({
      success: true,
      data: alerts
    });

  } catch (error) {
    console.error('Get nearby alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby alerts',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/alerts/stats/dashboard
// @desc    Get alert statistics for dashboard
// @access  Private
router.get('/stats/dashboard', async (req, res) => {
  try {
    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const stats = await Promise.all([
      // Total active alerts
      Alert.countDocuments({ status: { $in: ['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS'] } }),
      
      // Alerts in last 24 hours
      Alert.countDocuments({ createdAt: { $gte: last24Hours } }),
      
      // Critical alerts
      Alert.countDocuments({ 
        severity: 'CRITICAL', 
        status: { $in: ['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS'] } 
      }),
      
      // Resolved alerts in last 7 days
      Alert.countDocuments({ 
        status: 'RESOLVED', 
        resolvedAt: { $gte: last7Days } 
      }),
      
      // Alerts by type (last 7 days)
      Alert.aggregate([
        { $match: { createdAt: { $gte: last7Days } } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      
      // Alerts by severity (active)
      Alert.aggregate([
        { $match: { status: { $in: ['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS'] } } },
        { $group: { _id: '$severity', count: { $sum: 1 } } }
      ])
    ]);

    const [
      totalActive,
      last24HoursCount,
      criticalCount,
      resolvedLast7Days,
      alertsByType,
      alertsBySeverity
    ] = stats;

    res.json({
      success: true,
      data: {
        overview: {
          totalActive,
          last24Hours: last24HoursCount,
          critical: criticalCount,
          resolvedLast7Days
        },
        byType: alertsByType,
        bySeverity: alertsBySeverity
      }
    });

  } catch (error) {
    console.error('Get alert stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch alert statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
