/**
 * Caps sign-in and sign-up attempts per IP address, failed sign-ins per email, and uploads per
 * user, so passwords cannot be guessed at speed and a flood of memory-heavy requests cannot
 * exhaust the server.
 *
 * shortcut: counts live in this process's memory, so they reset on restart and are not shared;
 * move them to MongoDB or Redis when running more than one backend process.
 * shortcut: the IP is X-Forwarded-For when a proxy sets it, else the socket address. Behind a
 * proxy that sets no header (plain Next.js rewrites) every visitor shares the proxy's address
 * and so one per-IP count; add the header at the edge if sign-ins start hitting the cap.
 */

import type { Request, RequestHandler } from 'express';
import { API_ERROR } from '@evidence/constants';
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
  uploadsPerUser: 300,
  windowMs: 15 * 60 * 1000,
};

/** Never let the table grow without bound under a flood of made-up emails. */
const SWEEP_ABOVE = 10_000;

const tooMany = (): HttpError =>
  new HttpError(
    429,
    API_ERROR.tooManyRequests,
    'Too many tries. Please wait a few minutes, then try again.',
  );

/** Fixed-window counters: `add` counts one more, `count` reads the current window. */
function windows(windowMs: number, now: () => number) {
  const table = new Map<string, { count: number; resetAt: number }>();
  const live = (key: string) => {
    const w = table.get(key);
    return w && w.resetAt > now() ? w : undefined;
  };
  return {
    count: (key: string): number => live(key)?.count ?? 0,
    add(key: string): number {
      const t = now();
      if (table.size > SWEEP_ABOVE) {
        for (const [k, w] of table) if (w.resetAt <= t) table.delete(k);
      }
      const w = live(key) ?? { count: 0, resetAt: t + windowMs };
      w.count += 1;
      table.set(key, w);
      return w.count;
    },
  };
}

const ipOf = (req: Request): string => req.ip ?? req.socket.remoteAddress ?? '';

/**
 * Every attempt counts toward its IP. Only a failed sign-in (401) counts toward its email, so
 * sign-ups and correct passwords never use up someone's tries.
 */
export function attemptLimit(limits: AttemptLimits, now: () => number = Date.now): RequestHandler {
  const counts = windows(limits.windowMs, now);

  return (req, res, next) => {
    const body: unknown = req.body;
    const rawEmail =
      typeof body === 'object' && body !== null && 'email' in body ? body.email : undefined;
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
    const emailKey = `email:${email}`;
    if (counts.add(`ip:${ipOf(req)}`) > limits.perIp) throw tooMany();
    if (email && counts.count(emailKey) >= limits.perEmail) throw tooMany();
    if (email) {
      res.once('finish', () => {
        if (res.statusCode === 401) counts.add(emailKey);
      });
    }
    next();
  };
}

/** Uploads one user may have in progress at once; the apps send them one at a time. */
const UPLOADS_AT_ONCE = 4;

/**
 * Uploads per signed-in user, per window and at once (each is held in memory, up to 25 MB).
 * Checked before the body is read, so a refused file costs nothing.
 */
export function uploadLimit(limits: AttemptLimits, now: () => number = Date.now): RequestHandler {
  const counts = windows(limits.windowMs, now);
  const inFlight = new Map<string, number>();
  return (req, res, next) => {
    const userId = userIdOf(req);
    const busy = inFlight.get(userId) ?? 0;
    if (busy >= UPLOADS_AT_ONCE || counts.add(`user:${userId}`) > limits.uploadsPerUser)
      throw tooMany();
    inFlight.set(userId, busy + 1);
    res.once('close', () => {
      const left = (inFlight.get(userId) ?? 1) - 1;
      if (left > 0) inFlight.set(userId, left);
      else inFlight.delete(userId);
    });
    next();
  };
}

/** Password checks running at once across the server (each scrypt holds ~128 MB). */
export const DEFAULT_MAX_PASSWORD_CHECKS = 8;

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
