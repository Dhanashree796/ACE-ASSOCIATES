import { env } from '../config/env.js';
import { getActiveUserById, verifyAccessToken } from '../services/authService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.cookieName];

  if (!token) {
    return next(new ApiError(401, 'Authentication required'));
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    if (err instanceof ApiError) {
      return next(err);
    }
    return next(new ApiError(401, 'Invalid or expired session'));
  }

  if (!decoded?.sub) {
    return next(new ApiError(401, 'Invalid session token'));
  }

  req.user = await getActiveUserById(decoded.sub);
  return next();
});

export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, 'Insufficient permissions'));
  }

  return next();
};
