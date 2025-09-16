import express from 'express';
import {
  registerTourist,
  registerAuthority,
  login,
  requestOtp,
  verifyOtp,
  getMe,
  forgotPassword,
  resetPassword,
  updateDetails,
  updatePassword,
  logout,
} from '../controllers/authController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register/tourist', registerTourist);
router.post('/register/authority', registerAuthority);
router.post('/login', login);
router.post('/request-otp', requestOtp);
router.post('/verify-otp', verifyOtp);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:resettoken', resetPassword);

// Protected routes
router.use(protect);

router.get('/me', getMe);
router.put('/updatedetails', updateDetails);
router.put('/updatepassword', updatePassword);
router.post('/logout', logout);

// Admin only routes
router.use(authorize('admin'));
// Add admin-only auth routes here if needed

export default router;
