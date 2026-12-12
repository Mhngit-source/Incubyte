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