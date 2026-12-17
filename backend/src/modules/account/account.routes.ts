/**
 * "Erase everything" (PRD P5): removes every post, undo copy, meta record and image the user
 * has stored. The account itself stays so they are not signed out mid-flow.
 */

import { Router } from 'express';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { createMediaRepository } from '../media/media.repository';
import { createPostsRepository } from '../posts/posts.repository';

export function accountRoutes({ db }: AppDeps): Router {
  const posts = createPostsRepository(db);
  const media = createMediaRepository(db);
  const router = Router();

  router.delete('/data', async (req, res) => {
    const userId = userIdOf(req);
    await posts.removeAllForUser(userId);
    await db.meta.deleteMany({ userId });
    await media.deleteAllForUser(userId);
    res.json({ ok: true });
  });

  return router;
}
