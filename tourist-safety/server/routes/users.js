const express = require('express');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('phone').optional().trim(),
  body('nationality').optional().trim(),
  body('emergencyContact.name').optional().trim().isLength({ min: 2 }),
  body('emergencyContact.phone').optional().trim().isLength({ min: 10 }),
  body('emergencyContact.relationship').optional().trim()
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

    const allowedUpdates = [
      'name', 'phone', 'nationality', 'dateOfBirth', 'gender',
      'emergencyContact', 'safetyPreferences'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   PUT /api/users/location
// @desc    Update user location
// @access  Private
router.put('/location', [
  body('coordinates').isArray({ min: 2, max: 2 }).withMessage('Valid coordinates required'),
  body('address').optional().trim(),
  body('city').optional().trim(),
  body('country').optional().trim()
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

    const { coordinates, address, city, country } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        currentLocation: {
          type: 'Point',
          coordinates,
          address,
          city,
          country,
          lastUpdated: new Date()
        }
      },
      { new: true }
    );

    // Broadcast location update via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(`user-${req.user._id}`).emit('location-updated', {
        userId: req.user._id,
        location: user.currentLocation
      });
    }

    res.json({
      success: true,
      message: 'Location updated successfully',
      data: {
        location: user.currentLocation
      }
    });

  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update location',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/users/nearby
// @desc    Get nearby users
// @access  Private
router.get('/nearby', async (req, res) => {
  try {
    const { radius = 5000 } = req.query;
    const currentUser = await User.findById(req.user._id);

    if (!currentUser.currentLocation || !currentUser.currentLocation.coordinates) {
      return res.status(400).json({
        success: false,
        message: 'Current location not available'
      });
    }

    const nearbyUsers = await User.findNearby(
      currentUser.currentLocation.coordinates,
      parseInt(radius)
    );

    // Filter out current user and only return essential info
    const filteredUsers = nearbyUsers
      .filter(user => user._id.toString() !== req.user._id.toString())
      .map(user => ({
        id: user._id,
        name: user.name,
        touristId: user.touristId,
        currentLocation: user.currentLocation,
        lastSeen: user.currentLocation.lastUpdated
      }));

    res.json({
      success: true,
      data: filteredUsers
    });

  } catch (error) {
    console.error('Get nearby users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby users',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/users/travel-plan
// @desc    Add travel plan
// @access  Private
router.post('/travel-plan', [
  body('destination').trim().isLength({ min: 2 }).withMessage('Destination is required'),
  body('startDate').isISO8601().withMessage('Valid start date required'),
  body('endDate').isISO8601().withMessage('Valid end date required')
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

    const { destination, startDate, endDate, accommodation } = req.body;

    const user = await User.findById(req.user._id);
    
    user.travelPlans.push({
      destination,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      accommodation,
      status: 'planned'
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Travel plan added successfully',
      data: user.travelPlans[user.travelPlans.length - 1]
    });

  } catch (error) {
    console.error('Add travel plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add travel plan',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const Alert = require('../models/Alert');

    // Get user's alerts
    const userAlerts = await Alert.find({ userId: req.user._id });
    
    const stats = {
      profile: {
        memberSince: user.createdAt,
        touristId: user.touristId,
        lastLogin: user.lastLogin,
        isVerified: user.isVerified
      },
      alerts: {
        total: userAlerts.length,
        active: userAlerts.filter(alert => alert.status === 'ACTIVE').length,
        resolved: userAlerts.filter(alert => alert.status === 'RESOLVED').length,
        byType: userAlerts.reduce((acc, alert) => {
          acc[alert.type] = (acc[alert.type] || 0) + 1;
          return acc;
        }, {})
      },
      travel: {
        totalPlans: user.travelPlans.length,
        activePlans: user.travelPlans.filter(plan => plan.status === 'active').length,
        completedPlans: user.travelPlans.filter(plan => plan.status === 'completed').length
      },
      safety: {
        locationSharing: user.safetyPreferences.shareLocation,
        emergencyAlerts: user.safetyPreferences.emergencyAlerts,
        locationTracking: user.safetyPreferences.locationTracking
      }
    };

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
