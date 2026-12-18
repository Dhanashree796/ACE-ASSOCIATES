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
    },
    secret,
    {
      expiresIn: env.jwtExpiresIn,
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

export const loginAdmin = async ({ email, password }) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+passwordHash'
  );

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account is inactive. Contact the administrator.');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signAccessToken(user);
  return {
    user: toSafeUser(user),
    token,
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
