/**
 * Builds the Express app from injected dependencies — no I/O here, so tests construct it
 * against an in-memory MongoDB.
 */

import cookieParser from 'cookie-parser';
import express, { Router, type Express } from 'express';
import { API_CONFIG } from '@evidence/config';
import { attachSession, requireAuth } from './middleware/auth';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { originGuard } from './middleware/origin-guard';
import { accountRoutes } from './modules/account/account.routes';
import { authRoutes } from './modules/auth/auth.routes';
import { mediaRoutes } from './modules/media/media.routes';
import { metaRoutes } from './modules/meta/meta.routes';
import { postsRoutes } from './modules/posts/posts.routes';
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
  app.use(attachSession(deps.env));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const api = Router();
  api.use('/auth', authRoutes(deps));
  api.use('/posts', requireAuth, postsRoutes(deps));
  api.use('/media', requireAuth, mediaRoutes(deps));
  api.use('/meta', requireAuth, metaRoutes(deps));
  api.use('/account', requireAuth, accountRoutes(deps));
  api.use('/voice', requireAuth, voiceRoutes(deps));
  app.use(API_CONFIG.basePath, api);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
