import User from '../models/User.js';
import Property from '../models/Property.js';
import Booking from '../models/Booking.js';
import SupportTicket from '../models/SupportTicket.js';
import AuditLog from '../models/AuditLog.js';
import { logAudit } from '../utils/audit.js';

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

export const updateOwnerApproval = async (req, res, next) => {
  try {
    const { ownerStatus } = req.body;
    if (!['granted', 'pending', 'revoked'].includes(ownerStatus)) {
      res.status(400);
      return next(new Error('ownerStatus must be granted, pending, or revoked'));
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }
    if (user.role !== 'owner') {
      res.status(400);
      return next(new Error('Approval toggle applies only to Owner accounts'));
    }

    user.ownerStatus = ownerStatus;
    await user.save();

    await logAudit({
      actor: req.user,
      action: ownerStatus === 'granted' ? 'OWNER_APPROVED' : 'OWNER_STATUS_CHANGED',
      entityType: 'User',
      entityId: user._id,
      details: `Set owner "${user.name}" (${user.email}) status to ${ownerStatus}`,
    });

    res.json({
      success: true,
      message: `Owner "${user.name}" status updated to ${ownerStatus}`,
      user,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllPropertiesAdmin = async (req, res, next) => {
  try {
    const properties = await Property.find()
      .populate('ownerId', 'name email phone ownerStatus')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: properties.length, properties });
  } catch (err) {
    next(err);
  }
};

export const getAllBookingsAdmin = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('propertyId', 'title locality city rentAmount propertyType adType')
      .populate('ownerId', 'name email phone')
      .populate('tenantId', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, count: logs.length, logs });
  } catch (err) {
    next(err);
  }
};

export const getAdminOverview = async (req, res, next) => {
  try {
    const [totalUsers, pendingOwners, totalProperties, availableProperties, totalBookings, openTickets] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: 'owner', ownerStatus: 'pending' }),
        Property.countDocuments(),
        Property.countDocuments({ isAvailable: true }),
        Booking.countDocuments(),
        SupportTicket.countDocuments({ status: { $ne: 'Resolved' } }),
      ]);

    res.json({
      success: true,
      summary: {
        totalUsers,
        pendingOwners,
        totalProperties,
        availableProperties,
        totalBookings,
        openTickets,
      },
    });
  } catch (err) {
    next(err);
  }
};
