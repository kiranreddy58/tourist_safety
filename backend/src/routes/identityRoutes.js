import express from 'express';
import {
  createOrUpdateDigitalID,
  getMyDigitalID,
  getDigitalID,
  getDigitalIDs,
  verifyDigitalID,
  revokeDigitalID,
  getDigitalIDStats,
} from '../controllers/identityController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Protected routes (require authentication)
router.use(protect);

// Routes for all authenticated users
router
  .route('/')
  .post(upload.fields([
    { name: 'documentImage', maxCount: 1 },
    { name: 'selfieImage', maxCount: 1 },
  ]), createOrUpdateDigitalID);

router.get('/me', getMyDigitalID);
router.get('/:id', getDigitalID);

// Admin/Authority only routes
router.use(authorize('admin', 'authority'));

router.get('/', getDigitalIDs);
router.put('/:id/verify', verifyDigitalID);
router.put('/:id/revoke', revokeDigitalID);
router.get('/stats/overview', getDigitalIDStats);

export default router;
