import express from 'express';
import {
  getProperties,
  getPropertyById,
  getOwnerProperties,
  createProperty,
  updateProperty,
  deleteProperty,
} from '../controllers/propertyController.js';
import { protect, requireApprovedOwner } from '../middleware/authMiddleware.js';
import { uploadPropertyImages } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getProperties);
router.get('/owner/mine', protect, getOwnerProperties);
router.get('/:id', getPropertyById);
router.post('/', protect, requireApprovedOwner, uploadPropertyImages.array('images', 5), createProperty);
router.put('/:id', protect, requireApprovedOwner, updateProperty);
router.delete('/:id', protect, requireApprovedOwner, deleteProperty);

export default router;
