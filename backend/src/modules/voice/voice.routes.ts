/**
 * POST /voice/text: a recording in, tidy words out. The recording is never stored.
 * Answers 503 UNAVAILABLE until the speech-to-text key is set, so the app falls back to the
 * browser's own speech recognition.
 */

import { Router, type RequestHandler } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { API_ERROR } from '@evidence/constants';
import { userIdOf } from '../../middleware/auth';
import type { AppDeps } from '../../types/deps';
import { badRequest, HttpError } from '../../utils/http-error';
import { createVoiceEngine } from './voice.engine';

/** Five minutes of speech is well under this. */
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const PER_HOUR = 60;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AUDIO_BYTES, files: 1, fields: 2 },
});

const FieldsSchema = z.object({ names: z.string().max(4000).optional() });

/** shortcut: counts live in this process's memory; move them to MongoDB with more than one process. */
function perUserLimit(): RequestHandler {
  const seen = new Map<string, { count: number; resetAt: number }>();
  return (req, _res, next) => {
    const id = userIdOf(req);
    const now = Date.now();
    const w = seen.get(id);
    if (!w || w.resetAt < now) seen.set(id, { count: 1, resetAt: now + 3_600_000 });
    else if (++w.count > PER_HOUR)
      throw new HttpError(
        429,
        API_ERROR.tooManyRequests,
        'Too many voice notes for now. Try again later.',
      );
    next();
  };
}

export function voiceRoutes(deps: AppDeps): Router {
  const engine = deps.voice === undefined ? createVoiceEngine(deps.env) : deps.voice;
  const router = Router();

  router.post('/text', perUserLimit(), upload.single('file'), async (req, res) => {
    if (!engine)
      throw new HttpError(
        503,
        API_ERROR.unavailable,
        'Voice notes are written on the device for now.',
      );
    const { names } = FieldsSchema.parse(req.body);
    const file = req.file;
    if (!file || !/^(audio|video)\/(webm|mp4|ogg|mpeg|x-m4a|m4a|aac|wav)/.test(file.mimetype))
      throw badRequest('file: a recording is required.');
    const list = (names ?? '')
      .split(',')
      .map((n) => n.trim())
      .filter((n) => n && n.length <= 60)
      .slice(0, 50);
    const text = await engine.text(file.buffer, file.mimetype, list);
    res.json({ text: text.slice(0, 20_000) });
  });

  return router;
}
