import app from './app.js';
import { configureDns, connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

let server;

const startServer = async () => {
  configureDns();
  await connectDB();

  server = app.listen(env.port, () => {
    console.log(
      `[Server] ACE ASSOCIATES API running in ${env.nodeEnv} mode on port ${env.port}`
    );
  });
};

const shutdown = async (signal) => {
  console.log(`[Server] ${signal} received. Shutting down gracefully...`);

  const closeHttp = () =>
    new Promise((resolve) => {
      if (!server) return resolve();
      server.close(() => resolve());
    });

  await closeHttp();
  await disconnectDB();
  console.log('[Server] Shutdown complete.');
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
