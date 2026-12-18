/**
 * Caps sign-in and sign-up attempts per IP address, failed sign-ins per email, and uploads per
 * user, so passwords cannot be guessed at speed and a flood of memory-heavy requests cannot
 * exhaust the server. The counts live in MongoDB (`rateLimits`), so every server instance
 * shares them.
 *
 * shortcut: uploads in progress and password checks at once are counted in this process's
 * memory, so each instance has its own cap; that is the point of them (they guard this
 * instance's memory), but move them to a shared store if one instance must see the others.
 * shortcut: off Vercel the IP is X-Forwarded-For when a proxy sets it, else the socket
 * address. Behind a proxy that sets no header (plain Next.js rewrites) every visitor shares
 * the proxy's address and so one per-IP count; add the header at the edge if sign-ins start
 * hitting the cap.
 */

import type { Request, RequestHandler } from 'express';
import { API_ERROR } from '@evidence/constants';
import type { Database } from '../database/mongo';
import { HttpError } from '../utils/http-error';
import { userIdOf } from './auth';

export interface AttemptLimits {
  perIp: number;
  perEmail: number;
  uploadsPerUser: number;
  windowMs: number;
}

export const DEFAULT_ATTEMPT_LIMITS: AttemptLimits = {
  perIp: 30,
  perEmail: 10,
  // A restore sends two files per photo, so 300 stopped it at ~150 photos. Memory is
  // guarded by UPLOADS_AT_ONCE; this count only slows a flood.
  uploadsPerUser: 1000,
  windowMs: 15 * 60 * 1000,
};

const tooMany = (): HttpError =>
  new HttpError(
    429,
    API_ERROR.tooManyRequests,
    'Too many tries. Please wait a few minutes, then try again.',
  );

/** Fixed-window counters: `add` counts one more, `count` reads the current window. */
export function windows(db: Database, windowMs: number, now: () => number) {
  return {
    async count(key: string): Promise<number> {
      const w = await db.rateLimits.findOne({ _id: key, expiresAt: { $gt: new Date(now()) } });
      return w?.count ?? 0;
    },
    /** One atomic step: a live window counts one more, an expired or missing one starts at 1. */
    async add(key: string): Promise<number> {
      const t = new Date(now());
      const live = { $gt: ['$expiresAt', t] };
      const w = await db.rateLimits.findOneAndUpdate(
        { _id: key },
        [
          {
            $set: {
              count: { $cond: [live, { $add: ['$count', 1] }, 1] },
              expiresAt: { $cond: [live, '$expiresAt', new Date(t.getTime() + windowMs)] },
            },
          },
        ],
        { upsert: true, returnDocument: 'after' },
      );
      return w?.count ?? 1;
    },
  };
}

/** On Vercel, its own header: Vercel sets it and a client cannot. */
const ipOf = (req: Request): string =>
  (process.env.VERCEL ? req.get('x-vercel-forwarded-for') : undefined) ??
  req.ip ??
  req.socket.remoteAddress ??
  '';

/**
 * Every attempt counts toward its IP. Only a failed sign-in (401) counts toward its email, so
 * sign-ups and correct passwords never use up someone's tries.
 */
export function attemptLimit(
  db: Database,
  limits: AttemptLimits,
  now: () => number = Date.now,
): RequestHandler {
  const counts = windows(db, limits.windowMs, now);

  return async (req, res, next) => {
    const body: unknown = req.body;
    const rawEmail =
      typeof body === 'object' && body !== null && 'email' in body ? body.email : undefined;
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
    const emailKey = `email:${email}`;
    if ((await counts.add(`ip:${ipOf(req)}`)) > limits.perIp) throw tooMany();
    if (email && (await counts.count(emailKey)) >= limits.perEmail) throw tooMany();
    if (email) {
      res.once('finish', () => {
        if (res.statusCode === 401)
          counts.add(emailKey).catch((err: unknown) => console.error('[limit] failed', err));
      });
    }
    next();
  };
}

/** Uploads one user may have in progress at once; the apps send them one at a time. */
const UPLOADS_AT_ONCE = 4;

/**
 * Uploads per signed-in user, per window and at once (each is held in memory, up to
 * APP_CONFIG.maxUploadBytes). Checked before the body is read, so a refused file costs nothing.
 */
export function uploadLimit(
  db: Database,
  limits: AttemptLimits,
  now: () => number = Date.now,
): RequestHandler {
  const counts = windows(db, limits.windowMs, now);
  const inFlight = new Map<string, number>();
  return async (req, res, next) => {
    const userId = userIdOf(req);
    const busy = inFlight.get(userId) ?? 0;
    if (busy >= UPLOADS_AT_ONCE) throw tooMany();
    inFlight.set(userId, busy + 1);
    res.once('close', () => {
      const left = (inFlight.get(userId) ?? 1) - 1;
      if (left > 0) inFlight.set(userId, left);
      else inFlight.delete(userId);
    });
    if ((await counts.add(`user:${userId}`)) > limits.uploadsPerUser) throw tooMany();
    next();
  };
}

/** Password checks running at once in one instance: ~128 MB each, so ~512 MB in all. */
export const DEFAULT_MAX_PASSWORD_CHECKS = 4;

/**
 * Turns requests away while `max` are already in progress, so a burst from many addresses
 * (which the per-IP and per-email caps let through) cannot stack up memory-heavy work.
 */
export function concurrencyLimit(max: number): RequestHandler {
  let inFlight = 0;
  return (_req, res, next) => {
    if (inFlight >= max) {
      throw new HttpError(
        429,
        API_ERROR.tooManyRequests,
        'Lots of people are signing in right now. Please try again in a moment.',
      );
    }
    inFlight += 1;
    // 'close' fires once per response, whether it finished or the client went away.
    res.once('close', () => {
      inFlight -= 1;
    });
    next();
  };
}
