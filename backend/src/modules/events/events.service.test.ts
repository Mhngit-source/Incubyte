import { createEvent } from './events.service';
import { prisma } from '../../config/db';

describe('Events Service - Create', () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a new event successfully', async () => {
    const eventData = {
      eventCode: 'EVT-001',
      name: 'Tech Conference',
      venue: 'Convention Center',
      category: 'conference',
      dateTime: new Date('2027-01-01T10:00:00Z'),
      ticketPrice: 100,
      seatsAvailable: 500,
    };

    const event = await createEvent(eventData);

    expect(event).toBeDefined();
    expect(event.id).toBeDefined();
    expect(event.eventCode).toBe('EVT-001');
    expect(event.name).toBe('Tech Conference');
    
    const dbEvent = await prisma.event.findUnique({ where: { eventCode: 'EVT-001' } });
    expect(dbEvent).not.toBeNull();
  });

  it('should throw an error if the event code already exists', async () => {
    const eventData = {
      eventCode: 'EVT-001',
      name: 'Tech Conference',
      venue: 'Convention Center',
      category: 'conference',
      dateTime: new Date('2027-01-01T10:00:00Z'),
      ticketPrice: 100,
      seatsAvailable: 500,
    };

    await createEvent(eventData); // Create first time

    // Try to create again with the same eventCode
    await expect(createEvent(eventData)).rejects.toThrow(
      'Event code must be unique'
    );
  });

  it('should throw an error if the date is in the past', async () => {
    const eventData = {
      eventCode: 'EVT-002',
      name: 'Past Event',
      venue: 'Old Venue',
      category: 'concert',
      dateTime: new Date('2020-01-01T10:00:00Z'), // Past date
      ticketPrice: 50,
      seatsAvailable: 100,
    };

    await expect(createEvent(eventData)).rejects.toThrow(
      'Event date must be in the future'
    );
  });
});