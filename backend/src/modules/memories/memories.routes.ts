import { Router } from 'express';
import { z } from 'zod';
import { MemoryPageQuerySchema, MemorySchema } from '@evidence/validation';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { createMemoriesService } from './memories.service';

const IdParams = z.object({ id: z.string().min(1).max(100) });
const DeleteQuery = z.object({ keep: z.enum(['0', '1']).default('0') });

export function memoriesRoutes(deps: AppDeps): Router {
  const service = createMemoriesService(deps);
  const router = Router();

  router.get('/', async (req, res) => {
    const { cursor, limit } = MemoryPageQuerySchema.parse(req.query);
    res.json(await service.page(userIdOf(req), cursor, limit));
  });

  router.get('/deleted', async (req, res) => {
    res.json({ deleted: await service.listDeleted(userIdOf(req)) });
  });

  router.put('/:id', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    const memory = await service.put(userIdOf(req), id, MemorySchema.parse(req.body));
    res.json({ memory });
  });

  router.delete('/:id', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    const { keep } = DeleteQuery.parse(req.query);
    await service.remove(userIdOf(req), id, keep === '1');
    res.json({ ok: true });
  });

  router.post('/:id/restore', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    res.json({ memory: await service.restore(userIdOf(req), id) });
  });

  return router;
}
