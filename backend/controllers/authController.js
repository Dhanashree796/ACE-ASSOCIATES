import { env } from '../config/env.js';
import { loginAdmin } from '../services/authService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'strict' : 'lax',
  path: '/',
  maxAge: env.cookieMaxAgeMs,
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await loginAdmin({ email, password });

  res.cookie(env.cookieName, token, getCookieOptions());
  return sendSuccess(res, 200, { user }, 'Login successful');
});

export const logout = asyncHandler(async (req, res) => {
  const { maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie(env.cookieName, clearOptions);
  return sendSuccess(res, 200, null, 'Logged out successfully');
});

export const me = asyncHandler(async (req, res) =>
  sendSuccess(res, 200, { user: req.user })
);
