import { prisma } from '../../config/db';

interface CreateEventDTO {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export const createEvent = async (data: CreateEventDTO) => {
  // 1. Check for unique event code
  const existingEvent = await prisma.event.findUnique({
    where: { eventCode: data.eventCode },
  });

  if (existingEvent) {
    throw new Error('Event code must be unique');
  }

  // 2. Check if date is in the past
  const now = new Date();
  if (new Date(data.dateTime) < now) {
    throw new Error('Event date must be in the future');
  }

  // 3. Create the event
  const event = await prisma.event.create({
    data,
  });

  return event;
};

interface SearchEventDTO {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export const searchEvents = async (filters: SearchEventDTO) => {
  const { name, venue, category, startDate, endDate, minPrice, maxPrice } = filters;

  const whereClause: any = {};

  if (name) {
    whereClause.name = { contains: name };
  }

  if (venue) {
    whereClause.venue = { contains: venue };
  }

  if (category) {
    whereClause.category = { equals: category };
  }

  if (startDate || endDate) {
    whereClause.dateTime = {};
    if (startDate) whereClause.dateTime.gte = startDate;
    if (endDate) whereClause.dateTime.lte = endDate;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    whereClause.ticketPrice = {};
    if (minPrice !== undefined) whereClause.ticketPrice.gte = minPrice;
    if (maxPrice !== undefined) whereClause.ticketPrice.lte = maxPrice;
  }

  return prisma.event.findMany({
    where: whereClause,
  });
};