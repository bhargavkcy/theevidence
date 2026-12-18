/**
 * Upload and serve a user's images. Uploads are size-capped and keyed; downloads are owner-
 * scoped and served with headers that stop a hostile "image" (HTML/SVG) from running script
 * on our origin.
 */

import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { APP_CONFIG } from '@evidence/config';
import { MediaKeySchema } from '@evidence/validation';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { badRequest, notFound } from '../../utils/http-error';
import { createMediaRepository } from './media.repository';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: APP_CONFIG.maxUploadBytes, files: 1, fields: 2 },
});

const UploadFieldsSchema = z.object({ key: MediaKeySchema });

const ParamsSchema = z.object({
  imageId: z.string().regex(/^[A-Za-z0-9_-]{1,100}$/),
  variant: z.enum(['thumb', 'original']),
});

/** Originals can be HEIC with no browser-recognised type; anything not an image or a voice note
 *  is stored opaque. The sandbox CSP below stops either from running script. */
const storedMime = (mime: string): string =>
  /^(image|audio)\//.test(mime) ? mime : 'application/octet-stream';

export function mediaRoutes({ db }: AppDeps): Router {
  const media = createMediaRepository(db);
  const router = Router();

  router.post('/', upload.single('file'), async (req, res) => {
    const { key } = UploadFieldsSchema.parse(req.body);
    if (!req.file) throw badRequest('file: an image is required.');
    await media.put(userIdOf(req), key, req.file.buffer, storedMime(req.file.mimetype));
    res.status(201).json({ key });
  });

  router.get('/:imageId/:variant', async (req, res) => {
    const { imageId, variant } = ParamsSchema.parse(req.params);
    const file = await media.open(userIdOf(req), `${imageId}:${variant}`);
    if (!file) throw notFound('Image');
    res.set({
      'Content-Type': storedMime(file.mime),
      'Content-Length': String(file.length),
      'Cache-Control': 'private, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    });
    file.stream.on('error', () => res.destroy());
    file.stream.pipe(res);
  });

  return router;
}
