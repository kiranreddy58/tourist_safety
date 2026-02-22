import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import logger from '../utils/logger.js';

// @desc    Get user profile
// @route   GET /api/v1/users/profile
// @access  Private
export const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findByPk(req.user.id);

    if (user) {
        res.json({
            success: true,
            data: user,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Update user profile
// @route   PUT /api/v1/users/profile
// @access  Private
export const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findByPk(req.user.id);

    if (user) {
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.phone = req.body.phone || user.phone;

        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        res.json({
            success: true,
            data: updatedUser,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Update user location
// @route   PUT /api/v1/users/location
// @access  Private
export const updateUserLocation = asyncHandler(async (req, res) => {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
        res.status(400);
        throw new Error('Please provide latitude and longitude');
    }

    const user = await User.findByPk(req.user.id);

    if (user) {
        // In a real app, we'd have a separate Location model. 
        // Here we'll just update lastActive and potentially metadata.
        user.lastActive = new Date();
        await user.save();

        logger.info(`Updated location for user ${user.id}: ${latitude}, ${longitude}`);

        res.json({
            success: true,
            data: { latitude, longitude },
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Get nearby users
// @route   GET /api/v1/users/nearby
// @access  Private
export const getNearbyUsers = asyncHandler(async (req, res) => {
    // Simple mock implementation
    res.json({
        success: true,
        data: [],
    });
});

// @desc    Get user stats for dashboard
// @route   GET /api/v1/users/stats
// @access  Private
export const getStats = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        data: {
            totalTourists: await User.count({ where: { role: 'tourist' } }),
            activeAlerts: 5, // Mock data
            safeZones: 12,
            emergencyStatus: 'Active',
        },
    });
});

// @desc    Add travel plan
// @route   POST /api/v1/users/travel-plan
// @access  Private
export const addTravelPlan = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        message: 'Travel plan added successfully',
    });
});
