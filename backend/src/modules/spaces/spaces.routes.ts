import { Router } from 'express';
import { z } from 'zod';
import { SpaceSchema } from '@evidence/validation';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { badRequest } from '../../utils/http-error';
import { createSpacesRepository } from './spaces.repository';

const IdParams = z.object({ id: z.string().min(1).max(100) });

export function spacesRoutes({ db }: AppDeps): Router {
  const spaces = createSpacesRepository(db);
  const router = Router();

  router.get('/', async (req, res) => {
    res.json({ spaces: await spaces.list(userIdOf(req)) });
  });

  router.put('/:id', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    const space = SpaceSchema.parse(req.body);
    if (space.id !== id) throw badRequest('id: must match the URL.');
    await spaces.put(userIdOf(req), space);
    res.json({ ok: true });
  });

  router.delete('/:id', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    await spaces.remove(userIdOf(req), id);
    res.json({ ok: true });
  });

  return router;
}
