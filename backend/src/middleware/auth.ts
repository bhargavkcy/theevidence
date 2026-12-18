/**
 * Session middleware. `attachSession` reads the cookie on every request; `requireAuth` guards
 * private routes; `userIdOf` gives controllers a typed user id. The id lives in a WeakMap keyed
 * by the request — typed, no global type augmentation, and freed with the request.
 */

import type { Request, RequestHandler } from 'express';
import { ObjectId } from 'mongodb';
import { SESSION_COOKIE } from '@evidence/constants';
import type { Env } from '../config/env';
import type { Database } from '../database/mongo';
import { unauthenticated } from '../utils/http-error';
import { verifySession } from '../utils/session';

const sessions = new WeakMap<Request, string>();

function readCookie(req: Request): string | null {
  const cookies: unknown = req.cookies;
  if (typeof cookies !== 'object' || cookies === null || !(SESSION_COOKIE in cookies)) return null;
  const value: unknown = Reflect.get(cookies, SESSION_COOKIE);
  return typeof value === 'string' && value.length > 0 ? value : null;
}

/**
 * A valid token still fails when its account is gone or its password changed after it was
 * issued. That costs one primary-key read per signed-in request.
 */
export function attachSession(env: Env, db: Database): RequestHandler {
  return async (req, _res, next) => {
    const token = readCookie(req);
    const session = token ? await verifySession(env, token) : null;
    if (session && ObjectId.isValid(session.userId)) {
      const user = await db.users.findOne(
        { _id: new ObjectId(session.userId) },
        { projection: { _id: 0, passwordChangedAt: 1 } },
      );
      const changedAt = user?.passwordChangedAt?.getTime() ?? 0;
      if (user && session.issuedAtMs >= changedAt) sessions.set(req, session.userId);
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
