import { createBooking } from './bookings.service';
import { prisma } from '../../config/db';

describe('Bookings Service - Create', () => {
  let testEvent: any;
  let testUser: any;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    // Create a test user
    testUser = await prisma.user.create({
      data: { email: 'booker@example.com', password: 'hashedpassword' },
    });

    // Create a test event (future date, 10 seats, $50 price)
    testEvent = await prisma.event.create({
      data: {
        eventCode: 'EVT-BOOK-1',
        name: 'Booking Test Event',
        venue: 'Test Venue',
        category: 'concert',
        dateTime: new Date(Date.now() + 86400000), // Tomorrow
        ticketPrice: 50,
        seatsAvailable: 10,
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a booking and decrease available seats', async () => {
    const booking = await createBooking(testUser.id, testEvent.id, 2);

    expect(booking).toBeDefined();
    expect(booking.tickets).toBe(2);
    expect(booking.totalPrice).toBe(100); // 2 * 50
    expect(booking.status).toBe('CONFIRMED');

    // Verify seats decreased
    const updatedEvent = await prisma.event.findUnique({ where: { id: testEvent.id } });
    expect(updatedEvent?.seatsAvailable).toBe(8); // 10 - 2
  });

  it('should throw an error if tickets < 1', async () => {
    await expect(createBooking(testUser.id, testEvent.id, 0)).rejects.toThrow(
      'Ticket count must be a whole number of at least 1'
    );
  });

  it('should throw an error if tickets is not a whole number', async () => {
    await expect(createBooking(testUser.id, testEvent.id, 1.5)).rejects.toThrow(
      'Ticket count must be a whole number of at least 1'
    );
  });

  it('should throw an error if tickets > available seats', async () => {
    await expect(createBooking(testUser.id, testEvent.id, 11)).rejects.toThrow(
      'Not enough seats available'
    );

    // Verify seats did NOT change
    const updatedEvent = await prisma.event.findUnique({ where: { id: testEvent.id } });
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });

  it('should throw an error if the event is in the past', async () => {
    // Update event to be in the past
    await prisma.event.update({
      where: { id: testEvent.id },
      data: { dateTime: new Date(Date.now() - 86400000) }, // Yesterday
    });

    await expect(createBooking(testUser.id, testEvent.id, 1)).rejects.toThrow(
      'Cannot book past events'
    );
  });
});

describe('Bookings Service - Cancel', () => {
  let testEvent: any;
  let testUser: any;
  let testBooking: any;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    testUser = await prisma.user.create({
      data: { email: 'cancel@example.com', password: 'hashedpassword' },
    });

    testEvent = await prisma.event.create({
      data: {
        eventCode: 'EVT-CANCEL-1',
        name: 'Cancel Test Event',
        venue: 'Test Venue',
        category: 'concert',
        dateTime: new Date(Date.now() + 86400000), // Tomorrow
        ticketPrice: 50,
        seatsAvailable: 10,
      },
    });

    // Create a confirmed booking (3 tickets)
    testBooking = await prisma.booking.create({
      data: {
        userId: testUser.id,
        eventId: testEvent.id,
        tickets: 3,
        totalPrice: 150,
        status: 'CONFIRMED',
      },
    });

    // Manually decrease seats to simulate the booking
    await prisma.event.update({
      where: { id: testEvent.id },
      data: { seatsAvailable: 7 },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should cancel a booking, update status, and return seats', async () => {
    const { cancelBooking } = require('./bookings.service');
    const result = await cancelBooking(testUser.id, testBooking.id);

    expect(result.status).toBe('CANCELLED');

    const updatedEvent = await prisma.event.findUnique({ where: { id: testEvent.id } });
    expect(updatedEvent?.seatsAvailable).toBe(10); // 7 + 3 returned
  });

  it('should throw an error if a different user tries to cancel', async () => {
    const { cancelBooking } = require('./bookings.service');
    const wrongUser = await prisma.user.create({
      data: { email: 'wrong@example.com', password: 'hashedpassword' },
    });

    await expect(cancelBooking(wrongUser.id, testBooking.id)).rejects.toThrow(
      'You can only cancel your own booking'
    );
  });

  it('should throw an error if the event has already started', async () => {
    const { cancelBooking } = require('./bookings.service');
    
    // Update event to be in the past
    await prisma.event.update({
      where: { id: testEvent.id },
      data: { dateTime: new Date(Date.now() - 86400000) },
    });

    await expect(cancelBooking(testUser.id, testBooking.id)).rejects.toThrow(
      'Cannot cancel past events'
    );
  });

  it('should throw an error if booking is already cancelled', async () => {
    const { cancelBooking } = require('./bookings.service');
    
    await cancelBooking(testUser.id, testBooking.id); // Cancel first time

    await expect(cancelBooking(testUser.id, testBooking.id)).rejects.toThrow(
      'Booking is already cancelled'
    );
  });
});