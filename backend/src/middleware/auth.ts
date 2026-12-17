/**
 * Session middleware. `attachSession` reads the cookie on every request; `requireAuth` guards
 * private routes; `userIdOf` gives controllers a typed user id. The id lives in a WeakMap keyed
 * by the request — typed, no global type augmentation, and freed with the request.
 */

import type { Request, RequestHandler } from 'express';
import { SESSION_COOKIE } from '@evidence/constants';
import type { Env } from '../config/env';
import { unauthenticated } from '../utils/http-error';
import { verifySession } from '../utils/session';

const sessions = new WeakMap<Request, string>();

function readCookie(req: Request): string | null {
  const cookies: unknown = req.cookies;
  if (typeof cookies !== 'object' || cookies === null || !(SESSION_COOKIE in cookies)) return null;
  const value: unknown = Reflect.get(cookies, SESSION_COOKIE);
  return typeof value === 'string' && value.length > 0 ? value : null;
}

export function attachSession(env: Env): RequestHandler {
  return async (req, _res, next) => {
    const token = readCookie(req);
    if (token) {
      const userId = await verifySession(env, token);
      if (userId) sessions.set(req, userId);
    }
    next();
  };
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  if (!sessions.has(req)) throw unauthenticated();
  next();
};

/** The signed-in user's id. Only call behind requireAuth. */
export function userIdOf(req: Request): string {
  const userId = sessions.get(req);
  if (userId === undefined) throw unauthenticated();
  return userId;
}
