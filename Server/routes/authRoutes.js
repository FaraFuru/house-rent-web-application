import express from 'express';
import {
  register,
  login,
  forgotPassword,
  getMe,
  updateProfile,
  toggleSavedProperty,
  saveSearch,
  deleteSavedSearch,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/saved-properties/:propertyId', protect, toggleSavedProperty);
router.post('/saved-searches', protect, saveSearch);
router.delete('/saved-searches/:searchId', protect, deleteSavedSearch);

export default router;
