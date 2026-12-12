import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { createBooking, cancelBooking } from './bookings.service';
import { prisma } from '../../config/db';

export const bookTickets = async (req: AuthRequest, res: Response) => {
  try {
    const booking = await createBooking(req.user!.userId, req.params.id, Number(req.body.tickets));
    res.status(201).json(booking);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const cancel = async (req: AuthRequest, res: Response) => {
  try {
    const booking = await cancelBooking(req.user!.userId, req.params.id);
    res.json(booking);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const myBookings = async (req: AuthRequest, res: Response) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user!.userId },
      include: { event: true },
    });
    res.json(bookings);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};