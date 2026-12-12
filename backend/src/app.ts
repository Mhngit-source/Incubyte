import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes';
import eventRoutes from './modules/events/events.routes';
import bookingRoutes from './modules/bookings/bookings.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  res.status(400).json({ error: err.message || 'Something went wrong' });
});

export default app;