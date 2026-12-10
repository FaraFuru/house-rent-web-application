import crypto from 'crypto';
import Booking from '../models/Booking.js';
import Property from '../models/Property.js';
import { logAudit } from '../utils/audit.js';

export const createBooking = async (req, res, next) => {
  try {
    const {
      propertyId,
      tenantName,
      tenantPhone,
      bookingType = 'Rental Booking',
      moveInDate,
      leaseMonths = 11,
      notes = '',
      agreementSigned = false,
    } = req.body;

    if (!propertyId || !tenantPhone || !moveInDate) {
      res.status(400);
      return next(new Error('Property ID, contact phone, and preferred date are required'));
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      res.status(404);
      return next(new Error('Property not found'));
    }

    if (!property.isAvailable && bookingType === 'Rental Booking') {
      res.status(409);
      return next(new Error('This property is currently unavailable for rental booking'));
    }

    if (String(property.ownerId) === String(req.user._id)) {
      res.status(400);
      return next(new Error('You cannot book your own property listing'));
    }

    // Prevent duplicate active booking for same property by same tenant
    const existingActive = await Booking.findOne({
      propertyId: property._id,
      tenantId: req.user._id,
      status: { $in: ['pending', 'booked'] },
    });

    if (existingActive) {
      res.status(409);
      return next(new Error('You already have an active booking request for this property'));
    }

    // Authoritative server-side pricing calculation
    const monthlyRent = property.rentAmount;
    const depositAmount = property.depositAmount || property.rentAmount * 2;
    const totalInitialPayment = bookingType === 'Rental Booking' ? monthlyRent + depositAmount : 0;
    const agreementCode = `HH-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const booking = await Booking.create({
      propertyId: property._id,
      ownerId: property.ownerId,
      tenantId: req.user._id,
      tenantName: (tenantName || req.user.name).trim(),
      tenantEmail: req.user.email,
      tenantPhone: tenantPhone.trim(),
      bookingType,
      moveInDate: new Date(moveInDate),
      leaseMonths: Math.max(1, Math.min(60, Number(leaseMonths) || 11)),
      monthlyRent,
      depositAmount,
      totalInitialPayment,
      notes: notes.trim(),
      status: 'pending',
      agreementSigned: Boolean(agreementSigned),
      agreementCode,
    });

    await logAudit({
      actor: req.user,
      action: 'BOOKING_CREATED',
      entityType: 'Booking',
      entityId: booking._id,
      details: `${bookingType} requested for "${property.title}" (${agreementCode})`,
    });

    const populated = await Booking.findById(booking._id)
      .populate('propertyId', 'title address city locality rentAmount depositAmount images propertyType adType ownerContact ownerName')
      .populate('ownerId', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Booking request submitted! Track status in your dashboard.',
      booking: populated,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ tenantId: req.user._id })
      .populate('propertyId', 'title address city locality rentAmount depositAmount images propertyType adType ownerName ownerContact')
      .populate('ownerId', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

export const getOwnerBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ ownerId: req.user._id })
      .populate('propertyId', 'title address city locality rentAmount depositAmount images propertyType adType status')
      .populate('tenantId', 'name email phone currentLocation')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['pending', 'booked', 'completed', 'cancelled', 'rejected'];
    if (!allowedStatuses.includes(status)) {
      res.status(400);
      return next(new Error(`Invalid booking status. Allowed: ${allowedStatuses.join(', ')}`));
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404);
      return next(new Error('Booking not found'));
    }

    const isOwner = String(booking.ownerId) === String(req.user._id);
    const isTenant = String(booking.tenantId) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (isTenant && !isOwner && !isAdmin) {
      if (status !== 'cancelled') {
        res.status(403);
        return next(new Error('Tenants may only cancel their own booking requests'));
      }
    } else if (!isOwner && !isAdmin) {
      res.status(403);
      return next(new Error('Not authorized to update this booking'));
    }

    booking.status = status;
    if (status === 'booked') {
      booking.agreementSigned = true;
    }
    await booking.save();

    // Sync property availability when a Rental Booking is confirmed or released
    if (booking.bookingType === 'Rental Booking') {
      if (status === 'booked') {
        await Property.findByIdAndUpdate(booking.propertyId, {
          isAvailable: false,
          status: 'Booked',
        });
      } else if (status === 'pending' || status === 'cancelled' || status === 'rejected') {
        const otherActive = await Booking.exists({
          propertyId: booking.propertyId,
          _id: { $ne: booking._id },
          bookingType: 'Rental Booking',
          status: 'booked',
        });
        if (!otherActive) {
          await Property.findByIdAndUpdate(booking.propertyId, {
            isAvailable: true,
            status: 'Available',
          });
        }
      }
    }

    await logAudit({
      actor: req.user,
      action: 'BOOKING_STATUS_UPDATED',
      entityType: 'Booking',
      entityId: booking._id,
      details: `Booking ${booking.agreementCode} status changed to "${status}"`,
    });

    const populated = await Booking.findById(booking._id)
      .populate('propertyId', 'title address city locality rentAmount depositAmount images status')
      .populate('tenantId', 'name email phone')
      .populate('ownerId', 'name email phone');

    res.json({ success: true, message: `Booking marked as ${status}`, booking: populated });
  } catch (err) {
    next(err);
  }
};

export const signDigitalAgreement = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404);
      return next(new Error('Booking not found'));
    }
    if (String(booking.tenantId) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      return next(new Error('Only the booking tenant can e-sign this rental agreement'));
    }
    booking.agreementSigned = true;
    await booking.save();

    await logAudit({
      actor: req.user,
      action: 'AGREEMENT_SIGNED',
      entityType: 'Booking',
      entityId: booking._id,
      details: `Digital rental agreement ${booking.agreementCode} e-signed by ${req.user.name}`,
    });

    res.json({ success: true, message: 'Digital Rental Agreement signed!', booking });
  } catch (err) {
    next(err);
  }
};
