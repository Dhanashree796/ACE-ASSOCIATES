import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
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

// Public: only designated image directories are directly accessible (resumes and company-profile PDFs stay private)
app.use('/uploads/products', express.static(path.join(__dirname, 'uploads', 'products')));
app.use('/uploads/gallery', express.static(path.join(__dirname, 'uploads', 'gallery')));
app.use('/uploads/clients', express.static(path.join(__dirname, 'uploads', 'clients')));

// Versioned API routes
app.use('/api/v1', v1Router);

app.use(notFound);
app.use(errorHandler);

export default app;
