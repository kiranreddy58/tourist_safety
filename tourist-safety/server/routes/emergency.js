const express = require('express');
const Alert = require('../models/Alert');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @route   POST /api/emergency/sos
// @desc    Create SOS alert
// @access  Public (emergency situations)
router.post('/sos', [
  body('location.coordinates').isArray({ min: 2, max: 2 }).withMessage('Valid coordinates required'),
  body('message').optional().isLength({ max: 500 }).withMessage('Message too long')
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

    const { userId, location, message, media } = req.body;

    // Create SOS alert
    const alert = new Alert({
      type: 'SOS',
      severity: 'CRITICAL',
      userId: userId || null,
      location: {
        type: 'Point',
        coordinates: location.coordinates,
        address: location.address,
        city: location.city,
        country: location.country
      },
      title: 'Emergency SOS Alert',
      description: message || 'Emergency SOS alert triggered by user',
      media: media || [],
      priority: 10,
      source: 'USER_REPORT'
    });

    await alert.save();

    // Broadcast to all connected emergency services via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.emit('emergency-alert', {
        alertId: alert.alertId,
        type: alert.type,
        severity: alert.severity,
        location: alert.location,
        message: alert.description,
        timestamp: alert.createdAt
      });
    }

    res.status(201).json({
      success: true,
      message: 'SOS alert created successfully',
      data: {
        alertId: alert.alertId,
        alert
      }
    });

  } catch (error) {
    console.error('SOS alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create SOS alert',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/emergency/contacts
// @desc    Get emergency contact numbers
// @access  Public
router.get('/contacts', (req, res) => {
  const emergencyContacts = {
    police: process.env.EMERGENCY_POLICE || '100',
    ambulance: process.env.EMERGENCY_AMBULANCE || '108',
    fire: process.env.EMERGENCY_FIRE || '101',
    tourist_helpline: '1363',
    women_helpline: '1091',
    child_helpline: '1098',
    disaster_management: '108'
  };

  res.json({
    success: true,
    data: emergencyContacts
  });
});

// @route   GET /api/emergency/nearby-hospitals
// @desc    Get nearby hospitals and medical facilities
// @access  Public
router.get('/nearby-hospitals', async (req, res) => {
  try {
    const { lat, lng, radius = 10000 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    // Mock data - in production, integrate with Google Places API
    const nearbyHospitals = [
      {
        id: 'hosp_1',
        name: 'City General Hospital',
        address: '123 Medical Street, City Center',
        phone: '+1-234-567-8901',
        distance: 1200,
        specialties: ['Emergency', 'Trauma', 'General Medicine'],
        rating: 4.5,
        coordinates: [parseFloat(lng) + 0.01, parseFloat(lat) + 0.01]
      },
      {
        id: 'hosp_2',
        name: 'Emergency Medical Center',
        address: '456 Health Avenue, Downtown',
        phone: '+1-234-567-8902',
        distance: 2300,
        specialties: ['Emergency', 'Cardiology', 'Orthopedics'],
        rating: 4.2,
        coordinates: [parseFloat(lng) - 0.01, parseFloat(lat) - 0.01]
      }
    ];

    res.json({
      success: true,
      data: nearbyHospitals
    });

  } catch (error) {
    console.error('Nearby hospitals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby hospitals',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/emergency/safe-zones
// @desc    Get nearby safe zones and shelters
// @access  Public
router.get('/safe-zones', async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    // Mock data - in production, integrate with government databases
    const safeZones = [
      {
        id: 'safe_1',
        name: 'Tourist Information Center',
        type: 'INFORMATION_CENTER',
        address: '789 Tourist Plaza, Main Square',
        phone: '+1-234-567-8903',
        distance: 800,
        services: ['Information', 'First Aid', 'Communication'],
        hours: '24/7',
        coordinates: [parseFloat(lng) + 0.005, parseFloat(lat) + 0.005]
      },
      {
        id: 'safe_2',
        name: 'Police Station - Central',
        type: 'POLICE_STATION',
        address: '321 Law Street, Government District',
        phone: '+1-234-567-8904',
        distance: 1500,
        services: ['Security', 'Emergency Response', 'Legal Help'],
        hours: '24/7',
        coordinates: [parseFloat(lng) - 0.008, parseFloat(lat) + 0.003]
      }
    ];

    res.json({
      success: true,
      data: safeZones
    });

  } catch (error) {
    console.error('Safe zones error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch safe zones',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
