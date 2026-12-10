import express from 'express';
import { createTicket, getTickets, updateTicketStatus } from '../controllers/ticketController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getTickets);
router.post('/', protect, createTicket);
router.patch('/:id/status', protect, updateTicketStatus);

export default router;
