import express from 'express';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import {
  apiLimiter,
  corsMiddleware,
  securityHeaders,
} from './middleware/security.js';
import v1Router from './routes/v1/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(securityHeaders);
app.use(corsMiddleware);
app.use('/api', apiLimiter);

app.use(express.json({ limit: env.bodyLimit }));
app.use(express.urlencoded({ extended: true, limit: env.bodyLimit }));
app.use(cookieParser());

// Versioned API routes
app.use('/api/v1', v1Router);

app.use(notFound);
app.use(errorHandler);

export default app;
