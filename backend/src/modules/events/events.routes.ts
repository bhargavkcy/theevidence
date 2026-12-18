import { Router } from 'express';
import { z } from 'zod';
import { EventSchema } from '@evidence/validation';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { badRequest } from '../../utils/http-error';
import { createEventsRepository } from './events.repository';

const IdParams = z.object({ id: z.string().min(1).max(100) });

export function eventsRoutes({ db }: AppDeps): Router {
  const events = createEventsRepository(db);
  const router = Router();

  router.get('/', async (req, res) => {
    res.json({ events: await events.list(userIdOf(req)) });
  });

  router.put('/:id', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    const event = EventSchema.parse(req.body);
    if (event.id !== id) throw badRequest('id: must match the URL.');
    await events.put(userIdOf(req), event);
    res.json({ ok: true });
  });

  router.delete('/:id', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    await events.remove(userIdOf(req), id);
    res.json({ ok: true });
  });

  return router;
}
