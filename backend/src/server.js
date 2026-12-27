import app from './app.js';
import env, { validateEnv } from './config/env.js';
import { connectDB, closeDB } from './config/db.js';

validateEnv();

let server;

async function start() {
  await connectDB();
  server = app.listen(env.port, () => {
    console.log(`CloudCart API server running on port ${env.port} (${env.nodeEnv})`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

async function shutdown(signal) {
  console.log(`${signal} received. Starting graceful shutdown...`);
  if (!server) {
    await closeDB();
    process.exit(0);
  }
  server.close(async () => {
    try {
      await closeDB();
      console.log('Database connection closed. Exiting.');
      process.exit(0);
    } catch (err) {
      console.error('Error during shutdown:', err);
      process.exit(1);
    }
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
