/**
 * Upload and serve a user's photos. Uploads are rate-limited, size-capped and checked by their
 * first bytes; downloads are owner-scoped and served with headers that stop a hostile file from
 * running script on our origin.
 */

import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { APP_CONFIG } from '@evidence/config';
import { API_ERROR } from '@evidence/constants';
import { PhotoKeySchema } from '@evidence/validation';
import { DEFAULT_ATTEMPT_LIMITS, uploadLimit } from '../../middleware/attempt-limit';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { HttpError, badRequest, notFound } from '../../utils/http-error';
import { createPhotosRepository } from './photos.repository';
import { photoTypeOf } from './photos.service';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: APP_CONFIG.maxUploadBytes, files: 1, fields: 2 },
});

const UploadFieldsSchema = z.object({ key: PhotoKeySchema });

const ParamsSchema = z.object({
  photoId: z.string().regex(/^[A-Za-z0-9_-]{1,100}$/),
  variant: z.enum(['thumb', 'original']),
});

export function photosRoutes(deps: AppDeps): Router {
  const photos = createPhotosRepository(deps.db);
  const router = Router();

  router.post(
    '/',
    uploadLimit(deps.db, deps.attemptLimits ?? DEFAULT_ATTEMPT_LIMITS),
    upload.single('file'),
    async (req, res) => {
      const { key } = UploadFieldsSchema.parse(req.body);
      if (!req.file) throw badRequest('file: a photo is required.');
      const type = photoTypeOf(req.file.buffer);
      if (!type) {
        throw new HttpError(
          415,
          API_ERROR.unsupportedMedia,
          'That file is not a photo or voice note Myraa can keep. Try a JPEG, PNG, HEIC or WebP.',
        );
      }
      const [photoId = '', variant = ''] = key.split(':');
      await photos.put(userIdOf(req), photoId, variant, req.file.buffer, type);
      res.status(201).json({ key });
    },
  );

  router.get('/:photoId/:variant', async (req, res) => {
    const { photoId, variant } = ParamsSchema.parse(req.params);
    const file = await photos.open(userIdOf(req), photoId, variant);
    if (!file) throw notFound('Photo');
    res.set({
      // Files from before the upload check may be anything; only an image or audio type is passed on.
      'Content-Type': /^(image|audio)\//.test(file.type) ? file.type : 'application/octet-stream',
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
