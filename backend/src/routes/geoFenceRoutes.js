import express from 'express';
import {
  getGeoFences,
  getGeoFence,
  createGeoFence,
  updateGeoFence,
  deleteGeoFence,
  getGeoFencesContainingPoint,
  getNearbyGeoFences,
  getGeoFencesByType,
  toggleGeoFenceActive,
  getGeoFenceStats,
} from '../controllers/geoFenceController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes (no authentication required)
router.get('/containing', getGeoFencesContainingPoint);
router.get('/nearby', getNearbyGeoFences);
router.get('/type/:type', getGeoFencesByType);

// Protected routes (require authentication)
router.use(protect);

// Routes for all authenticated users
router.get('/:id', getGeoFence);

// Admin/Authority only routes
router.use(authorize('admin', 'authority'));

router
  .route('/')
  .get(getGeoFences)
  .post(createGeoFence);

router
  .route('/:id')
  .put(updateGeoFence)
  .delete(deleteGeoFence);

router.put('/:id/toggle-active', toggleGeoFenceActive);
router.get('/stats/overview', getGeoFenceStats);

export default router;
