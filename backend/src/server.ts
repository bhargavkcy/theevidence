/**
 * Process entry point: load .env, validate it, connect, serve, and shut down cleanly.
 */

import { existsSync } from 'node:fs';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { connectMongo } from './database/mongo';
import { schedulePurge } from './jobs/purge-deleted-memories';

async function main(): Promise<void> {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const env = loadEnv();
  const { client, database } = await connectMongo(env.MONGODB_URI, env.MONGODB_DB);
  const deps = { env, db: database };

  const server = createApp(deps).listen(env.PORT, () => {
    console.info(`[backend] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
  const stopPurge = schedulePurge(deps);

  const shutdown = (signal: string): void => {
    console.info(`[backend] ${signal} received, shutting down`);
    stopPurge();
    server.close(() => {
      void client.close().finally(() => process.exit(0));
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
