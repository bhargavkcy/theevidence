/**
 * Vercel entry point: the app as one function. It connects on the first request and keeps the
 * connection for as long as Vercel keeps the instance warm. Adds the daily cleanup route that
 * Vercel Cron calls (backend/vercel.json), in place of server.ts's timer.
 */

import { createHash, timingSafeEqual } from 'node:crypto';
import express, { type Express } from 'express';
import { API_ERROR } from '@evidence/constants';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { connectMongo } from './database/mongo';
import { purgeOnce } from './jobs/purge-deleted-memories';
import { errorHandler } from './middleware/error-handler';
import type { AppDeps } from './types/deps';
import { HttpError } from './utils/http-error';

let ready: Promise<{ deps: AppDeps; app: Express }> | undefined;

function boot(): Promise<{ deps: AppDeps; app: Express }> {
  ready ??= (async () => {
    const env = loadEnv();
    const { database } = await connectMongo(env.MONGODB_URI, env.MONGODB_DB);
    const deps = { env, db: database };
    return { deps, app: createApp(deps) };
  })().catch((err: unknown) => {
    ready = undefined; // the next request tries again
    throw err;
  });
  return ready;
}

/** Compares hashes so the check takes the same time however much of the secret matches. */
const same = (a: string, b: string): boolean =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

const app: Express = express();
app.disable('x-powered-by');

app.get('/api/jobs/purge', async (req, res) => {
  const { deps } = await boot();
  const secret = deps.env.CRON_SECRET;
  if (!secret || !same(req.get('authorization') ?? '', `Bearer ${secret}`)) {
    throw new HttpError(401, API_ERROR.unauthenticated, 'Not allowed.');
  }
  res.json(await purgeOnce(deps));
});

app.use(async (req, res, next) => {
  (await boot()).app(req, res, next);
});

app.use(errorHandler);

export default app;
