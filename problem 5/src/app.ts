import express, { Application } from 'express';
import postRoutes from './routes/postRoutes';
import { errorHandler } from './middleware/errorHandler';
// Import dotenv to ensure env vars are loaded
import 'dotenv/config';

const app: Application = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/posts', postRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;

