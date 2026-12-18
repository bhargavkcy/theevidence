/**
 * The single place errors become HTTP responses. Every error leaves as
 * `{ error: { code, message } }` (ApiErrorSchema). Unexpected errors are logged server-side
 * without request bodies — memory content must never reach logs.
 */

import type { ErrorRequestHandler, RequestHandler } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { APP_CONFIG } from '@evidence/config';
import { API_ERROR, SESSION_COOKIE, type ApiErrorCode } from '@evidence/constants';
import { HttpError } from '../utils/http-error';

const uploadMb = APP_CONFIG.maxUploadBytes / (1024 * 1024);

function send(
  res: Parameters<ErrorRequestHandler>[2],
  status: number,
  code: ApiErrorCode,
  message: string,
): void {
  res.status(status).json({ error: { code, message } });
}

/** True for body-parser's "request entity too large" error. */
function isTooLarge(err: unknown): boolean {
  return (
    typeof err === 'object' && err !== null && 'type' in err && err.type === 'entity.too.large'
  );
}

function isMalformedJson(err: unknown): boolean {
  return (
    typeof err === 'object' && err !== null && 'type' in err && err.type === 'entity.parse.failed'
  );
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  send(res, 404, API_ERROR.notFound, 'No such endpoint.');
};

export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, _next) => {
  if (err instanceof HttpError) {
    // A dead cookie must go, or the web guard (which only sees that one exists) bounces
    // /login back to / forever.
    if (err.code === API_ERROR.unauthenticated) res.clearCookie(SESSION_COOKIE, { path: '/' });
    return send(res, err.status, err.code, err.message);
  }
  if (err instanceof ZodError) {
    const first = err.issues[0];
    const where = first && first.path.length ? `${first.path.join('.')}: ` : '';
    return send(res, 400, API_ERROR.validation, `${where}${first?.message ?? 'Invalid input.'}`);
  }
  if (err instanceof MulterError) {
    return err.code === 'LIMIT_FILE_SIZE'
      ? send(
          res,
          413,
          API_ERROR.payloadTooLarge,
          `That photo is too large. The limit is ${uploadMb} MB.`,
        )
      : send(res, 400, API_ERROR.validation, 'The upload was not in the expected format.');
  }
  if (isTooLarge(err))
    return send(res, 413, API_ERROR.payloadTooLarge, 'That request is too large.');
  if (isMalformedJson(err))
    return send(res, 400, API_ERROR.validation, 'The request body is not valid JSON.');

  const name = err instanceof Error ? err.name : 'UnknownError';
  console.error(
    `[error] ${req.method} ${req.path} → ${name}`,
    err instanceof Error ? err.stack : '',
  );
  return send(res, 500, API_ERROR.internal, 'Something went wrong on our side. Please try again.');
};
