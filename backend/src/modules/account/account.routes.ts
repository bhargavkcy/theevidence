/**
 * "Erase everything" (PRD P5). The account itself stays so she is not signed out mid-flow.
 */

import { Router } from 'express';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { createAccountService } from './account.service';

export function accountRoutes(deps: AppDeps): Router {
  const service = createAccountService(deps);
  const router = Router();

  router.delete('/data', async (req, res) => {
    await service.eraseData(userIdOf(req));
    res.json({ ok: true });
  });

  return router;
}
