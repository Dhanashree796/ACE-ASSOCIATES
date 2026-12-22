import { env } from '../config/env.js';
import {
  loginAdmin,
  invalidateRefreshTokens,
  verifyRefreshToken,
  signAccessToken,
} from '../services/authService.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import ApiError from '../utils/ApiError.js';

const getAccessCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'strict' : 'lax',
  path: '/',
  maxAge: env.cookieMaxAgeMs,
});

const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'strict' : 'lax',
  path: '/',
  maxAge: env.refreshTokenCookieMaxAgeMs,
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await loginAdmin({ email, password });

  res.cookie(env.cookieName, accessToken, getAccessCookieOptions());
  res.cookie(env.refreshCookieName, refreshToken, getRefreshCookieOptions());
  return sendSuccess(res, 200, { user }, 'Login successful');
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.[env.refreshCookieName];
  if (refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      if (decoded?.sub) {
        await invalidateRefreshTokens(decoded.sub);
      }
    } catch {
      // Invalid refresh token; still clear cookies
    }
  }

  const { maxAge: _, ...clearOptions } = getAccessCookieOptions();
  res.clearCookie(env.cookieName, clearOptions);
  res.clearCookie(env.refreshCookieName, clearOptions);
  return sendSuccess(res, 200, null, 'Logged out successfully');
});

export const refresh = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies?.[env.refreshCookieName];

  if (!refreshToken) {
    return next(new ApiError(401, 'Refresh token required'));
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    return next(new ApiError(401, 'Invalid or expired refresh token'));
  }

  if (!decoded?.sub) {
    return next(new ApiError(401, 'Invalid refresh token'));
  }

  const user = await User.findById(decoded.sub);

  if (!user || !user.isActive) {
    return next(new ApiError(401, 'Authentication required'));
  }

  if (user.refreshTokenVersion !== decoded.version) {
    return next(new ApiError(401, 'Refresh token revoked'));
  }

  const accessToken = signAccessToken(user);

  res.cookie(env.cookieName, accessToken, getAccessCookieOptions());
  return sendSuccess(res, 200, { user }, 'Token refreshed');
});

export const me = asyncHandler(async (req, res) =>
  sendSuccess(res, 200, { user: req.user })
);
