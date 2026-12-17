import { Router, type Response } from 'express';
import { SESSION_COOKIE } from '@evidence/constants';
import { LoginSchema, RegisterSchema, type User } from '@evidence/validation';
import {
  DEFAULT_ATTEMPT_LIMITS,
  DEFAULT_MAX_PASSWORD_CHECKS,
  attemptLimit,
  concurrencyLimit,
} from '../../middleware/attempt-limit';
import { requireAuth, userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { sessionCookieOptions, signSession } from '../../utils/session';
import { createAuthService } from './auth.service';

export function authRoutes(deps: AppDeps): Router {
  const service = createAuthService(deps);
  const router = Router();
  const limited = attemptLimit(deps.attemptLimits ?? DEFAULT_ATTEMPT_LIMITS);
  // One counter shared by sign-in and sign-up: both run the same memory-heavy password hash.
  const notBusy = concurrencyLimit(DEFAULT_MAX_PASSWORD_CHECKS);

  async function startSession(res: Response, user: User, status: number): Promise<void> {
    res.cookie(
      SESSION_COOKIE,
      await signSession(deps.env, user.id),
      sessionCookieOptions(deps.env),
    );
    res.status(status).json({ user });
  }

  router.post('/register', limited, notBusy, async (req, res) => {
    const user = await service.register(RegisterSchema.parse(req.body));
    await startSession(res, user, 201);
  });

  router.post('/login', limited, notBusy, async (req, res) => {
    const user = await service.login(LoginSchema.parse(req.body));
    await startSession(res, user, 200);
  });

  router.post('/logout', (_req, res) => {
    const { maxAge: _maxAge, ...opts } = sessionCookieOptions(deps.env);
    res.clearCookie(SESSION_COOKIE, opts);
    res.json({ ok: true });
  });

  router.get('/me', requireAuth, async (req, res) => {
    res.json({ user: await service.me(userIdOf(req)) });
  });

  return router;
}
