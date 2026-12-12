import { prisma } from '../../config/db';

export const createBooking = async (userId: string, eventId: string, tickets: number) => {
  // 1. Validate ticket count
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new Error('Ticket count must be a whole number of at least 1');
  }

  // 2. Find the event
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new Error('Event not found');
  }

  // 3. Check if event is in the past
  if (new Date(event.dateTime) < new Date()) {
    throw new Error('Cannot book past events');
  }

  // 4. Check available seats
  if (tickets > event.seatsAvailable) {
    throw new Error('Not enough seats available');
  }

  // 5. Calculate total price (price at booking time * tickets)
  const totalPrice = event.ticketPrice * tickets;

  // 6. Use a transaction to create booking and decrease seats safely
  const [booking] = await prisma.$transaction([
    prisma.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice,
        status: 'CONFIRMED',
      },
    }),
    prisma.event.update({
      where: { id: eventId },
      data: {
        seatsAvailable: {
          decrement: tickets,
        },
      },
    }),
  ]);

  return booking;
};


export const cancelBooking = async (userId: string, bookingId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { event: true },
  });

  if (!booking) {
    throw new Error('Booking not found');
  }

  if (booking.userId !== userId) {
    throw new Error('You can only cancel your own booking');
  }

  if (booking.status === 'CANCELLED') {
    throw new Error('Booking is already cancelled');
  }

  if (new Date(booking.event.dateTime) < new Date()) {
    throw new Error('Cannot cancel past events');
  }

  const [updatedBooking] = await prisma.$transaction([
    prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
    }),
    prisma.event.update({
      where: { id: booking.eventId },
      data: {
        seatsAvailable: {
          increment: booking.tickets,
        },
      },
    }),
  ]);

  return updatedBooking;
};