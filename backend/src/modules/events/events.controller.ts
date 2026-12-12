import { Request, Response } from 'express';
import { createEvent, searchEvents } from './events.service';

export const addEvent = async (req: Request, res: Response) => {
  try {
    const event = await createEvent(req.body);
    res.status(201).json(event);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const getEvents = async (req: Request, res: Response) => {
  try {
    // Parse query params for search
    const filters = {
      name: req.query.name as string,
      venue: req.query.venue as string,
      category: req.query.category as string,
      minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
      maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
    };
    const events = await searchEvents(filters);
    res.json(events);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};