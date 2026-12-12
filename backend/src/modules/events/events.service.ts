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