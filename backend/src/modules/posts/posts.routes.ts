import { Router } from 'express';
import { z } from 'zod';
import { PostSchema } from '@evidence/validation';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { createPostsService } from './posts.service';

const IdParams = z.object({ id: z.string().min(1).max(100) });
const DeleteQuery = z.object({ tombstone: z.enum(['0', '1']).default('1') });

export function postsRoutes(deps: AppDeps): Router {
  const service = createPostsService(deps);
  const router = Router();

  router.get('/', async (req, res) => {
    res.json({ posts: await service.list(userIdOf(req)) });
  });

  router.put('/:id', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    const post = await service.put(userIdOf(req), id, PostSchema.parse(req.body));
    res.json({ post });
  });

  router.delete('/:id', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    const { tombstone } = DeleteQuery.parse(req.query);
    await service.remove(userIdOf(req), id, tombstone === '1');
    res.json({ ok: true });
  });

  router.post('/:id/restore', async (req, res) => {
    const { id } = IdParams.parse(req.params);
    res.json({ post: await service.restore(userIdOf(req), id) });
  });

  return router;
}
