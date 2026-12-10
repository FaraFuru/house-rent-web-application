import express from 'express';
import { sendMessage, getMyMessages, markThreadRead } from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getMyMessages);
router.post('/', protect, sendMessage);
router.patch('/read/:propertyId', protect, markThreadRead);

export default router;
