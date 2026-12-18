import multer from 'multer';
import { env } from '../config/env.js';
import ApiError from '../utils/ApiError.js';

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload';
  } else if (err instanceof multer.MulterError) {
    statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the maximum allowed size'
        : err.message;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Database validation failed';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
  }

  if (statusCode >= 500 && env.isProduction) {
    message = 'Internal Server Error';
    details = null;
  }

  res.status(statusCode).json({
    status: 'error',
    message,
    ...(details && { details }),
    ...(!env.isProduction && { stack: err.stack }),
  });
};
