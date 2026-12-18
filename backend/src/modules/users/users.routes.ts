import { Router, type RequestHandler } from 'express';
import { PasswordChangeSchema, ProfilePatchSchema } from '@evidence/validation';
import { DEFAULT_ATTEMPT_LIMITS, attemptLimit } from '../../middleware/attempt-limit';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { setSessionCookie } from '../../utils/session';
import { createUsersService } from './users.service';

/** `passwordChecks` is the server-wide cap on password hashes running at once. */
export function usersRoutes(deps: AppDeps, passwordChecks: RequestHandler): Router {
  const service = createUsersService(deps);
  const router = Router();
  const limited = attemptLimit(deps.db, deps.attemptLimits ?? DEFAULT_ATTEMPT_LIMITS);

  router.patch('/me', async (req, res) => {
    res.json({ user: await service.update(userIdOf(req), ProfilePatchSchema.parse(req.body)) });
  });

  router.post('/me/password', limited, passwordChecks, async (req, res) => {
    const userId = userIdOf(req);
    const changedAt = await service.changePassword(userId, PasswordChangeSchema.parse(req.body));
    // This device gets a token from the same moment, so only the other devices are signed out.
    await setSessionCookie(res, deps.env, userId, changedAt);
    res.json({ ok: true });
  });

  return router;
}
