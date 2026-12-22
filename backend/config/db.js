import dns from 'dns';
import mongoose from 'mongoose';
import { env, hasValidMongoUri } from './env.js';

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersAttached = false;
let dnsConfigured = false;

export const configureDns = () => {
  if (dnsConfigured) return;
  dnsConfigured = true;

  dns.setDefaultResultOrder('ipv4first');

  if (env.invalidDnsServers.length > 0) {
    console.warn(
      `[DNS] Ignoring invalid DNS_SERVERS entries: ${env.invalidDnsServers.join(', ')}`
    );
  }

  if (env.dnsServers.length === 0) {
    return;
  }

  try {
    dns.setServers(env.dnsServers);
    console.log(`[DNS] Using custom DNS servers: ${env.dnsServers.join(', ')}`);
  } catch (error) {
    console.warn(`[DNS] Failed to apply custom DNS servers: ${error.message}`);
  }
};

const redactCredentials = (text) =>
  String(text || '').replace(/\/\/([^:/\s]+):([^@/\s]+)@/g, '//***:***@');

const attachConnectionListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    console.log('[DB] Mongoose connection established.');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`[DB] Mongoose connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] Mongoose connection disconnected.');
  });
};

export const getDatabaseStatus = () => ({
  status: DB_STATES[mongoose.connection.readyState] || 'unknown',
  readyState: mongoose.connection.readyState,
});

export const connectDB = async () => {
  configureDns();
  attachConnectionListeners();

  if (!hasValidMongoUri()) {
    console.warn(
      '[DB] MONGO_URI is not configured with valid credentials. Skipping MongoDB connection.'
    );
    return { connected: false, reason: 'MONGO_URI not configured' };
  }

  try {
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return { connected: true, host: conn.connection.host };
  } catch (error) {
    const safeMessage = redactCredentials(error.message);
    console.error(`[DB] MongoDB connection failed: ${safeMessage}`);
    return { connected: false, reason: safeMessage };
  }
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState === 0) {
    return;
  }
  await mongoose.disconnect();
};
