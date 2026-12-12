import { Router } from 'express';
import { bookTickets, cancel, myBookings } from './bookings.controller';
import { protect } from '../../middleware/auth';

const router = Router();

// Note: The route for booking is mounted under /api/events/:id/book in the PDF, 
// but for simplicity, we can put it here or handle it in events routes.
// Let's put it here as /api/bookings/:id/book for now, or handle it in events.routes.
router.get('/me', protect, myBookings);
router.post('/:id/cancel', protect, cancel);

export default router;