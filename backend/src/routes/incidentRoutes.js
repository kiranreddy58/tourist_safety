import express from 'express';
import {
  getIncidents,
  getIncident,
  createIncident,
  updateIncident,
  deleteIncident,
  getIncidentsInRadius,
  uploadIncidentMedia,
  assignIncident,
  updateIncidentStatus,
  addIncidentNote,
  getIncidentStats,
  getNearbyIncidents,
} from '../controllers/incidentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/radius/:zipcode/:distance', getIncidentsInRadius);
router.get('/nearby', getNearbyIncidents);

// Protected routes (require authentication)
router.use(protect);

// Routes for regular users
router
  .route('/')
  .get(getIncidents)
  .post(createIncident);

router
  .route('/:id')
  .get(getIncident)
  .put(updateIncident)
  .delete(deleteIncident);

// Upload incident media
router.post('/:id/media', upload.array('media', 5), uploadIncidentMedia);

// Add note to incident
router.post('/:id/notes', addIncidentNote);

// Routes for authorities/admins
router.use(authorize('authority', 'admin'));

// Get incident statistics
router.get('/stats', getIncidentStats);

// Assign incident to responder
router.put('/:id/assign', assignIncident);

// Update incident status
router.put('/:id/status', updateIncidentStatus);

export default router;
