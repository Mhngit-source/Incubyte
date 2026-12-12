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

describe('Events Service - Search', () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();

    // Create some dummy events for testing
    await prisma.event.createMany({
      data: [
        {
          eventCode: 'EVT-101',
          name: 'Rock Concert',
          venue: 'Stadium A',
          category: 'concert',
          dateTime: new Date('2027-05-01T10:00:00Z'),
          ticketPrice: 150,
          seatsAvailable: 1000,
        },
        {
          eventCode: 'EVT-102',
          name: 'Tech Conference',
          venue: 'Convention Center',
          category: 'conference',
          dateTime: new Date('2027-06-15T09:00:00Z'),
          ticketPrice: 300,
          seatsAvailable: 500,
        },
        {
          eventCode: 'EVT-103',
          name: 'Jazz Night',
          venue: 'Stadium A',
          category: 'concert',
          dateTime: new Date('2027-07-20T20:00:00Z'),
          ticketPrice: 80,
          seatsAvailable: 200,
        }
      ],
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should search by name (partial match)', async () => {
    const { searchEvents } = require('./events.service');
    const results = await searchEvents({ name: 'Tech' });
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('Tech Conference');
  });

  it('should search by venue', async () => {
    const { searchEvents } = require('./events.service');
    const results = await searchEvents({ venue: 'Stadium A' });
    expect(results).toHaveLength(2);
  });

  it('should search by category', async () => {
    const { searchEvents } = require('./events.service');
    const results = await searchEvents({ category: 'conference' });
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('Tech Conference');
  });

  it('should search by price range (min and max)', async () => {
    const { searchEvents } = require('./events.service');
    const results = await searchEvents({ minPrice: 100, maxPrice: 200 });
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('Rock Concert');
  });

  it('should search by date range', async () => {
    const { searchEvents } = require('./events.service');
    const results = await searchEvents({ 
      startDate: new Date('2027-06-01T00:00:00Z'), 
      endDate: new Date('2027-08-01T00:00:00Z') 
    });
    expect(results).toHaveLength(2); // Tech Conference and Jazz Night
  });
});