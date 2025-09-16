const express = require('express');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @route   GET /api/locations/track/:userId
// @desc    Get user location tracking data
// @access  Private
router.get('/track/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 7 } = req.query;

    // Check if user has permission to track this user
    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Only allow tracking if it's the user themselves, emergency contact, or authorized personnel
    const isAuthorized = 
      req.user._id.toString() === userId ||
      req.user.role === 'admin' ||
      req.user.role === 'emergency_responder';

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to track this user'
      });
    }

    // Mock location history - in production, store location updates in separate collection
    const locationHistory = [
      {
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        coordinates: [77.2090, 28.6139], // Delhi
        address: "Connaught Place, New Delhi",
        accuracy: 10
      },
      {
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        coordinates: [77.2167, 28.6448], // Red Fort
        address: "Red Fort, Delhi",
        accuracy: 15
      },
      {
        timestamp: new Date(),
        coordinates: targetUser.currentLocation?.coordinates || [77.2090, 28.6139],
        address: targetUser.currentLocation?.address || "Current Location",
        accuracy: 8
      }
    ];

    res.json({
      success: true,
      data: {
        userId,
        userName: targetUser.name,
        currentLocation: targetUser.currentLocation,
        locationHistory,
        trackingEnabled: targetUser.safetyPreferences.locationTracking
      }
    });

  } catch (error) {
    console.error('Location tracking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch location data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/locations/safe-routes
// @desc    Get safe routes between two points
// @access  Private
router.get('/safe-routes', async (req, res) => {
  try {
    const { fromLat, fromLng, toLat, toLng } = req.query;

    if (!fromLat || !fromLng || !toLat || !toLng) {
      return res.status(400).json({
        success: false,
        message: 'Origin and destination coordinates are required'
      });
    }

    // Mock safe route data - integrate with Google Directions API in production
    const safeRoutes = [
      {
        id: 'route_1',
        name: 'Main Road Route',
        distance: 5200,
        duration: 12,
        safetyScore: 9.2,
        features: ['Well-lit streets', 'Police patrol', 'CCTV coverage'],
        waypoints: [
          [parseFloat(fromLng), parseFloat(fromLat)],
          [parseFloat(fromLng) + 0.01, parseFloat(fromLat) + 0.005],
          [parseFloat(toLng), parseFloat(toLat)]
        ],
        warnings: []
      },
      {
        id: 'route_2',
        name: 'Tourist Area Route',
        distance: 6100,
        duration: 15,
        safetyScore: 8.8,
        features: ['Tourist police', 'Emergency call boxes', 'Tourist information centers'],
        waypoints: [
          [parseFloat(fromLng), parseFloat(fromLat)],
          [parseFloat(fromLng) + 0.015, parseFloat(fromLat) + 0.008],
          [parseFloat(toLng), parseFloat(toLat)]
        ],
        warnings: ['Construction work between 2-4 PM']
      }
    ];

    res.json({
      success: true,
      data: safeRoutes
    });

  } catch (error) {
    console.error('Safe routes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch safe routes',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/locations/points-of-interest
// @desc    Get tourist points of interest with safety ratings
// @access  Private
router.get('/points-of-interest', async (req, res) => {
  try {
    const { lat, lng, radius = 5000, category } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    // Mock POI data - integrate with Google Places API in production
    let pointsOfInterest = [
      {
        id: 'poi_1',
        name: 'Red Fort',
        category: 'HISTORICAL',
        coordinates: [77.2410, 28.6562],
        distance: 1200,
        safetyRating: 9.1,
        crowdLevel: 'HIGH',
        openHours: '09:00-17:00',
        safetyFeatures: ['Security guards', 'CCTV', 'Tourist police'],
        warnings: ['Pickpocket reports in crowded areas'],
        rating: 4.5,
        reviews: 15420
      },
      {
        id: 'poi_2',
        name: 'India Gate',
        category: 'MONUMENT',
        coordinates: [77.2295, 28.6129],
        distance: 800,
        safetyRating: 8.7,
        crowdLevel: 'MEDIUM',
        openHours: '24/7',
        safetyFeatures: ['Well-lit area', 'Police patrol', 'Emergency services nearby'],
        warnings: [],
        rating: 4.3,
        reviews: 8930
      },
      {
        id: 'poi_3',
        name: 'Lotus Temple',
        category: 'RELIGIOUS',
        coordinates: [77.2588, 28.5535],
        distance: 2100,
        safetyRating: 9.5,
        crowdLevel: 'LOW',
        openHours: '09:00-19:00',
        safetyFeatures: ['Peaceful environment', 'Security staff', 'Maintained premises'],
        warnings: [],
        rating: 4.7,
        reviews: 12100
      }
    ];

    // Filter by category if specified
    if (category) {
      pointsOfInterest = pointsOfInterest.filter(poi => poi.category === category.toUpperCase());
    }

    res.json({
      success: true,
      data: pointsOfInterest
    });

  } catch (error) {
    console.error('POI error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch points of interest',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
