import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import ApiError from '../utils/ApiError.js';

export const securityHeaders = helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || env.allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new ApiError(403, 'Origin not allowed by CORS policy'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

export const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  limit: env.rateLimitMax,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many requests. Please try again later.',
  },
});

export const publicLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  limit: env.publicRateLimitMax ?? 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many requests. Please try again later.',
  },
});

export const adminLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  limit: env.adminRateLimitMax ?? 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many requests. Please try again later.',
  },
});

export const loginLimiter = rateLimit({
  windowMs: env.loginRateLimitWindowMs,
  limit: env.loginRateLimitMax,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    status: 'error',
    message: 'Too many login attempts. Please try again later.',
  },
});

export const csrfOriginCheck = (req, res, next) => {
  const origin = req.get('origin');
  const referer = req.get('referer');

  if (origin && !env.allowedOrigins.includes(origin)) {
    return next(new ApiError(403, 'CSRF origin check failed'));
  }

  if (!origin && referer) {
    try {
      const refererOrigin = new URL(referer).origin;
      if (!env.allowedOrigins.includes(refererOrigin)) {
        return next(new ApiError(403, 'CSRF referer check failed'));
      }
    } catch {
      return next(new ApiError(403, 'Invalid referer header'));
    }
  }

  return next();
};
