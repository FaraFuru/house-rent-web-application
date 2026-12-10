import express from 'express';
import { getMarketInsights, getDashboardAnalytics } from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/market', getMarketInsights);
router.get('/dashboard', protect, authorize('owner', 'admin'), getDashboardAnalytics);

export default router;
