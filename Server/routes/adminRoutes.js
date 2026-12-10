import express from 'express';
import {
  getAllUsers,
  updateOwnerApproval,
  getAllPropertiesAdmin,
  getAllBookingsAdmin,
  getAuditLogs,
  getAdminOverview,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getAllUsers);
router.patch('/users/:id/owner-status', updateOwnerApproval);
router.get('/properties', getAllPropertiesAdmin);
router.get('/bookings', getAllBookingsAdmin);
router.get('/audit-logs', getAuditLogs);

export default router;
