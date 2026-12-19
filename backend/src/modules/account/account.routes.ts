/**
 * "Erase everything" (PRD P5) keeps the account, so she is not signed out mid-flow. "Delete my
 * account" takes the account too, after her password.
 */

import { Router, type RequestHandler } from 'express';
import { SESSION_COOKIE } from '@evidence/constants';
import { AccountDeleteSchema } from '@evidence/validation';
import { DEFAULT_ATTEMPT_LIMITS, attemptLimit } from '../../middleware/attempt-limit';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { sessionCookieOptions } from '../../utils/session';
import { createAccountService } from './account.service';

/** `passwordChecks` is the server-wide cap on password hashes running at once. */
export function accountRoutes(deps: AppDeps, passwordChecks: RequestHandler): Router {
  const service = createAccountService(deps);
  const router = Router();
  const limited = attemptLimit(deps.db, deps.attemptLimits ?? DEFAULT_ATTEMPT_LIMITS);

  router.delete('/data', async (req, res) => {
    await service.eraseData(userIdOf(req));
    res.json({ ok: true });
  });

  router.delete('/', limited, passwordChecks, async (req, res) => {
    const { password } = AccountDeleteSchema.parse(req.body);
    await service.deleteAccount(userIdOf(req), password);
    const { maxAge: _maxAge, ...opts } = sessionCookieOptions(deps.env);
    res.clearCookie(SESSION_COOKIE, opts);
    res.json({ ok: true });
  });

  return router;
}
