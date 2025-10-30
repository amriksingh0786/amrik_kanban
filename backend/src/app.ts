import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { randomUUID } from 'crypto';
import logger from './utils/logger';
import { errorHandler, notFoundHandler } from './api/middleware/errorHandler';
import boardRoutes from './api/routes/boards';
import taskRoutes from './api/routes/tasks';

const app = express();

// Request ID middleware for logging context
app.use((req: Request, _res: Response, next: NextFunction) => {
  (req as any).id = randomUUID();
  next();
});

// Request logging middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  const requestId = (req as any).id;
  logger.info('Incoming request', {
    requestId,
    method: req.method,
    path: req.path,
    query: req.query,
  });
  next();
});

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
};
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/v1/boards', boardRoutes);
app.use('/api/v1/tasks', taskRoutes);

// 404 handler (must be after all routes)
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;
