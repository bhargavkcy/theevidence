/**
 * Small per-user key/value records (e.g. the mood check-in log). Values are opaque JSON,
 * size-capped. They are the user's own data — never analytics.
 */

import { Router } from 'express';
import { z } from 'zod';
import { API_ERROR } from '@evidence/constants';
import { MetaPutSchema } from '@evidence/validation';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { HttpError } from '../../utils/http-error';

const KeyParams = z.object({ key: z.string().regex(/^[a-z0-9_-]{1,64}$/) });
const MAX_VALUE_BYTES = 512 * 1024;

export function metaRoutes({ db }: AppDeps): Router {
  const router = Router();

  router.get('/:key', async (req, res) => {
    const { key } = KeyParams.parse(req.params);
    const doc = await db.meta.findOne({ userId: userIdOf(req), key });
    res.json({ value: doc?.value ?? null });
  });

  router.put('/:key', async (req, res) => {
    const { key } = KeyParams.parse(req.params);
    const { value } = MetaPutSchema.parse(req.body);
    if (Buffer.byteLength(JSON.stringify(value) ?? '') > MAX_VALUE_BYTES) {
      throw new HttpError(413, API_ERROR.payloadTooLarge, 'That record is too large.');
    }
    const userId = userIdOf(req);
    await db.meta.updateOne(
      { userId, key },
      { $set: { value, updatedAt: new Date() } },
      { upsert: true },
    );
    res.json({ ok: true });
  });

  return router;
}
