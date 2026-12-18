import { getDatabaseStatus } from '../config/db.js';
import { env } from '../config/env.js';

export const getHealthPayload = () => ({
  status: 'ok',
  service: 'ACE ASSOCIATES API',
  version: 'v1',
  timestamp: new Date().toISOString(),
  uptimeSeconds: Math.floor(process.uptime()),
  environment: env.nodeEnv,
  database: getDatabaseStatus(),
});
