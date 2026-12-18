import { Router, type RequestHandler, type Response } from 'express';
import { SESSION_COOKIE } from '@evidence/constants';
import { LoginSchema, RegisterSchema, type User } from '@evidence/validation';
import { DEFAULT_ATTEMPT_LIMITS, attemptLimit } from '../../middleware/attempt-limit';
import { requireAuth, userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { sessionCookieOptions, setSessionCookie } from '../../utils/session';
import { createUsersService } from '../users/users.service';
import { createAuthService } from './auth.service';

/** `passwordChecks` is the server-wide cap on password hashes running at once. */
export function authRoutes(deps: AppDeps, passwordChecks: RequestHandler): Router {
  const service = createAuthService(deps);
  const users = createUsersService(deps);
  const router = Router();
  const limited = attemptLimit(deps.db, deps.attemptLimits ?? DEFAULT_ATTEMPT_LIMITS);

  async function startSession(res: Response, user: User, status: number): Promise<void> {
    await setSessionCookie(res, deps.env, user.id);
    res.status(status).json({ user });
  }

  router.post('/register', limited, passwordChecks, async (req, res) => {
    const user = await service.register(RegisterSchema.parse(req.body));
    await startSession(res, user, 201);
  });

  router.post('/login', limited, passwordChecks, async (req, res) => {
    const user = await service.login(LoginSchema.parse(req.body));
    await startSession(res, user, 200);
  });

  router.post('/logout', (_req, res) => {
    const { maxAge: _maxAge, ...opts } = sessionCookieOptions(deps.env);
    res.clearCookie(SESSION_COOKIE, opts);
    res.json({ ok: true });
  });

  router.get('/me', requireAuth, async (req, res) => {
    res.json({ user: await users.me(userIdOf(req)) });
  });

  return router;
}
