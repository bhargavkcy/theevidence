/**
 * CSRF defence (ARCHITECTURE D6). Session cookies are SameSite=Lax; on top of that, every
 * state-changing request must (1) carry no Origin or an allow-listed one, and (2) use a body
 * type a cross-site HTML form cannot send as JSON. Native fetch sends no Origin header.
 */

import type { RequestHandler } from 'express';
import { API_ERROR } from '@evidence/constants';
import { HttpError } from '../utils/http-error';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);
const BODY_METHODS = new Set(['POST', 'PUT', 'PATCH']);

export function originGuard(allowedOrigins: readonly string[]): RequestHandler {
  const allowed = new Set(allowedOrigins);
  return (req, _res, next) => {
    if (SAFE.has(req.method)) return next();

    const origin = req.get('origin');
    if (origin !== undefined && !allowed.has(origin)) {
      throw new HttpError(
        403,
        API_ERROR.forbiddenOrigin,
        'This request came from an unknown site.',
      );
    }

    if (BODY_METHODS.has(req.method) && !req.is(['application/json', 'multipart/form-data'])) {
      throw new HttpError(415, API_ERROR.unsupportedMedia, 'Send JSON or multipart form data.');
    }
    next();
  };
}
