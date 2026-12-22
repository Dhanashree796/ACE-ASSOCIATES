import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

const BCRYPT_SALT_ROUNDS = 12;

const assertJwtSecret = () => {
  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    throw new ApiError(
      500,
      'Authentication service is not properly configured'
    );
  }
  return env.jwtSecret;
};

export const toSafeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const hashPassword = async (plainPassword) =>
  bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);

export const signAccessToken = (user) => {
  const secret = assertJwtSecret();
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      type: 'access',
    },
    secret,
    {
      expiresIn: env.jwtExpiresIn,
      issuer: 'ace-associates-api',
      audience: 'ace-associates-admin',
    }
  );
};

export const signRefreshToken = (user) => {
  const secret = assertJwtSecret();
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      type: 'refresh',
      version: user.refreshTokenVersion,
    },
    secret,
    {
      expiresIn: env.refreshTokenExpiresIn,
      issuer: 'ace-associates-api',
      audience: 'ace-associates-admin',
    }
  );
};

export const verifyAccessToken = (token) => {
  const secret = assertJwtSecret();
  return jwt.verify(token, secret, {
    issuer: 'ace-associates-api',
    audience: 'ace-associates-admin',
  });
};

export const verifyRefreshToken = (token) => {
  const secret = assertJwtSecret();
  return jwt.verify(token, secret, {
    issuer: 'ace-associates-api',
    audience: 'ace-associates-admin',
  });
};

export const invalidateRefreshTokens = async (userId) => {
  await User.findByIdAndUpdate(userId, { $inc: { refreshTokenVersion: 1 } });
};

const loginDiag = (message, meta = {}) => {
  if (process.env.LOGIN_DIAG !== 'true') return;
  console.log(`[AUTH DIAG] ${message}`, JSON.stringify(meta));
};

export const loginAdmin = async ({ email, password }) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  loginDiag('login attempt', { hasEmail: Boolean(normalizedEmail) });

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+passwordHash'
  );
  loginDiag('account lookup', { userFound: Boolean(user) });

  if (!user) {
    loginDiag('failure stage', { stage: 'account_lookup', reason: 'user_not_found' });
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    loginDiag('failure stage', { stage: 'account_lookup', reason: 'account_inactive' });
    throw new ApiError(403, 'Account is inactive. Contact the administrator.');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  loginDiag('bcrypt comparison', { passwordMatches });
  if (!passwordMatches) {
    loginDiag('failure stage', { stage: 'bcrypt_comparison', reason: 'password_mismatch' });
    throw new ApiError(401, 'Invalid email or password');
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  loginDiag('login success', { userId: user._id.toString() });
  return {
    user: toSafeUser(user),
    accessToken,
    refreshToken,
  };
};

export const getActiveUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(401, 'Authentication required');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Account is inactive. Contact the administrator.');
  }
  return toSafeUser(user);
};
