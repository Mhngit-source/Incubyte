import { Router } from 'express';
import { addEvent, getEvents } from './events.controller';
import { protect, adminOnly } from '../../middleware/auth';
import { bookTickets } from '../bookings/bookings.controller'; // Import the controller

const router = Router();

router.get('/', getEvents);
router.post('/', protect, adminOnly, addEvent);
router.post('/:id/book', protect, bookTickets); // Add the booking route here!

export default router;