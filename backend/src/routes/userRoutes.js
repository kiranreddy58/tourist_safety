import express from 'express';
import {
    getUserProfile,
    updateUserProfile,
    updateUserLocation,
    getNearbyUsers,
    getStats,
    addTravelPlan,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);
router.put('/location', updateUserLocation);
router.get('/nearby', getNearbyUsers);
router.get('/stats', getStats);
router.post('/travel-plan', addTravelPlan);

export default router;
