import dotenv from 'dotenv';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env, anchored to this project root
// so the server works regardless of the current working directory.
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parseAllowedOrigins = (raw) => {
  const source = raw || 'http://localhost:5173';
  return source
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const parseDnsServers = (raw) => {
  const source = raw === undefined ? '8.8.8.8,1.1.1.1' : raw;
  const entries = source
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  const valid = [];
  const invalid = [];

  for (const entry of entries) {
    if (net.isIP(entry) !== 0) {
      valid.push(entry);
    } else {
      invalid.push(entry);
    }
  }

  return { valid, invalid };
};

const parsedDns = parseDnsServers(process.env.DNS_SERVERS);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: parsePositiveInt(process.env.PORT, 5000),
  mongoUri: process.env.MONGO_URI?.trim() || '',
  dnsServers: parsedDns.valid,
  invalidDnsServers: parsedDns.invalid,
  allowedOrigins: parseAllowedOrigins(process.env.CLIENT_URL),
  bodyLimit: process.env.BODY_LIMIT || '100kb',
  rateLimitWindowMs: parsePositiveInt(
    process.env.RATE_LIMIT_WINDOW_MS,
    15 * 60 * 1000
  ),
  rateLimitMax: parsePositiveInt(process.env.RATE_LIMIT_MAX, 100),
  publicRateLimitMax: parsePositiveInt(process.env.PUBLIC_RATE_LIMIT_MAX, 300),
  adminRateLimitMax: parsePositiveInt(process.env.ADMIN_RATE_LIMIT_MAX, 300),
  loginRateLimitWindowMs: parsePositiveInt(
    process.env.LOGIN_RATE_LIMIT_WINDOW_MS,
    process.env.NODE_ENV === 'production' ? 15 * 60 * 1000 : 5 * 60 * 1000
  ),
  loginRateLimitMax: parsePositiveInt(
    process.env.LOGIN_RATE_LIMIT_MAX,
    process.env.NODE_ENV === 'production' ? 10 : 20
  ),
  jwtSecret: process.env.JWT_SECRET?.trim() || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '15m',
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN?.trim() || '7d',
  refreshCookieName: process.env.REFRESH_COOKIE_NAME?.trim() || 'ace_refresh_token',
  refreshTokenCookieMaxAgeMs: parsePositiveInt(
    process.env.REFRESH_TOKEN_COOKIE_MAX_AGE_MS,
    7 * 24 * 60 * 60 * 1000
  ),
  cookieName: process.env.AUTH_COOKIE_NAME?.trim() || 'ace_access_token',
  cookieMaxAgeMs: parsePositiveInt(
    process.env.AUTH_COOKIE_MAX_AGE_MS,
    15 * 60 * 1000
  ),
};

export const hasValidMongoUri = () =>
  Boolean(
    env.mongoUri &&
      !env.mongoUri.includes('<username>') &&
      !env.mongoUri.includes('<password>')
  );
