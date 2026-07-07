import express from 'express';
import cors from 'cors';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';
import documentsRouter from './routes/documents';
import queryRouter from './routes/query';

const app = express();

// Middleware
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api', documentsRouter);
app.use('/api', queryRouter);

// Error handler (must be last)
app.use(errorHandler);

export default app;
