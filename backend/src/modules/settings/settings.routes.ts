import { Router } from 'express';
import { SettingsPatchSchema } from '@evidence/validation';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { createSettingsRepository } from './settings.repository';

export function settingsRoutes({ db }: AppDeps): Router {
  const settings = createSettingsRepository(db);
  const router = Router();

  router.get('/', async (req, res) => {
    res.json({ settings: await settings.get(userIdOf(req)) });
  });

  router.put('/', async (req, res) => {
    await settings.put(userIdOf(req), SettingsPatchSchema.parse(req.body));
    res.json({ ok: true });
  });

  return router;
}
