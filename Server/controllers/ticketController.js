import SupportTicket from '../models/SupportTicket.js';
import Property from '../models/Property.js';
import { logAudit } from '../utils/audit.js';

export const createTicket = async (req, res, next) => {
  try {
    const { propertyId, bookingId, category = 'Plumbing', priority = 'Medium', subject, description } = req.body;

    if (!propertyId || !subject || !description) {
      res.status(400);
      return next(new Error('Property, subject, and issue description are required'));
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      res.status(404);
      return next(new Error('Property not found'));
    }

    const ticket = await SupportTicket.create({
      tenantId: req.user._id,
      ownerId: property.ownerId,
      propertyId: property._id,
      bookingId: bookingId || null,
      category,
      priority,
      subject: subject.trim(),
      description: description.trim(),
      status: 'Open',
    });

    await logAudit({
      actor: req.user,
      action: 'TICKET_CREATED',
      entityType: 'SupportTicket',
      entityId: ticket._id,
      details: `${priority} ${category} ticket raised for "${property.title}": ${subject.trim()}`,
    });

    const populated = await SupportTicket.findById(ticket._id)
      .populate('propertyId', 'title locality city')
      .populate('tenantId', 'name email phone')
      .populate('ownerId', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Maintenance ticket submitted! The owner has been notified.',
      ticket: populated,
    });
  } catch (err) {
    next(err);
  }
};

export const getTickets = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'renter') filter = { tenantId: req.user._id };
    else if (req.user.role === 'owner') filter = { ownerId: req.user._id };

    const tickets = await SupportTicket.find(filter)
      .populate('propertyId', 'title locality city address')
      .populate('tenantId', 'name email phone')
      .populate('ownerId', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tickets.length, tickets });
  } catch (err) {
    next(err);
  }
};

export const updateTicketStatus = async (req, res, next) => {
  try {
    const { status, resolutionNote = '' } = req.body;
    const allowed = ['Open', 'In Progress', 'Resolved'];
    if (!allowed.includes(status)) {
      res.status(400);
      return next(new Error(`Invalid status. Allowed: ${allowed.join(', ')}`));
    }

    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) {
      res.status(404);
      return next(new Error('Support ticket not found'));
    }

    const isOwner = String(ticket.ownerId) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      res.status(403);
      return next(new Error('Only the property owner or admin can update ticket status'));
    }

    ticket.status = status;
    if (resolutionNote) ticket.resolutionNote = resolutionNote.trim();
    await ticket.save();

    await logAudit({
      actor: req.user,
      action: 'TICKET_UPDATED',
      entityType: 'SupportTicket',
      entityId: ticket._id,
      details: `Ticket "${ticket.subject}" updated to ${status}`,
    });

    const populated = await SupportTicket.findById(ticket._id)
      .populate('propertyId', 'title locality city')
      .populate('tenantId', 'name email phone')
      .populate('ownerId', 'name email phone');

    res.json({ success: true, message: `Ticket updated to ${status}`, ticket: populated });
  } catch (err) {
    next(err);
  }
};
