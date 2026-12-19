/**
 * Builds the Express app from injected dependencies — no I/O here, so tests construct it
 * against an in-memory MongoDB.
 */

import cookieParser from 'cookie-parser';
import express, { Router, type Express } from 'express';
import { API_CONFIG } from '@evidence/config';
import { DEFAULT_MAX_PASSWORD_CHECKS, concurrencyLimit } from './middleware/attempt-limit';
import { attachSession, requireAuth } from './middleware/auth';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { originGuard } from './middleware/origin-guard';
import { accountRoutes } from './modules/account/account.routes';
import { authRoutes } from './modules/auth/auth.routes';
import { eventsRoutes } from './modules/events/events.routes';
import { memoriesRoutes } from './modules/memories/memories.routes';
import { photosRoutes } from './modules/photos/photos.routes';
import { settingsRoutes } from './modules/settings/settings.routes';
import { spacesRoutes } from './modules/spaces/spaces.routes';
import { usersRoutes } from './modules/users/users.routes';
import { voiceRoutes } from './modules/voice/voice.routes';
import type { AppDeps } from './types/deps';

export function createApp(deps: AppDeps): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // behind the Next.js proxy / a load balancer

  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(originGuard(deps.env.WEB_ORIGINS));
  app.use(attachSession(deps.env, deps.db));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // One counter for sign-in, sign-up and password change: all run the same memory-heavy hash.
  const passwordChecks = concurrencyLimit(DEFAULT_MAX_PASSWORD_CHECKS);

  const api = Router();
  api.use('/auth', authRoutes(deps, passwordChecks));
  api.use('/users', requireAuth, usersRoutes(deps, passwordChecks));
  api.use('/memories', requireAuth, memoriesRoutes(deps));
  api.use('/spaces', requireAuth, spacesRoutes(deps));
  api.use('/events', requireAuth, eventsRoutes(deps));
  api.use('/settings', requireAuth, settingsRoutes(deps));
  api.use('/photos', requireAuth, photosRoutes(deps));
  api.use('/account', requireAuth, accountRoutes(deps, passwordChecks));
  api.use('/voice', requireAuth, voiceRoutes(deps));
  app.use(API_CONFIG.basePath, api);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
