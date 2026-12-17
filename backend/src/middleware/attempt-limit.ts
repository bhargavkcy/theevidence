/**
 * Caps sign-in and sign-up attempts per IP address and per email, so passwords cannot be
 * guessed at speed and a flood of (memory-heavy) password checks cannot exhaust the server.
 *
 * shortcut: counts live in this process's memory, so they reset on restart and are not shared;
 * move them to MongoDB or Redis when running more than one backend process.
 * shortcut: the per-IP cap needs a load balancer that sets X-Forwarded-For (Vercel and most
 * hosts do; Next.js rewrites do not). Without one every visitor looks like the Next.js server,
 * so the IP cap is skipped and only the per-email cap applies; add the header at the edge.
 */

import type { RequestHandler } from 'express';
import { API_ERROR } from '@evidence/constants';
import { HttpError } from '../utils/http-error';

interface Window {
  count: number;
  resetAt: number;
}

export interface AttemptLimits {
  perIp: number;
  perEmail: number;
  windowMs: number;
}

export const DEFAULT_ATTEMPT_LIMITS: AttemptLimits = {
  perIp: 30,
  perEmail: 10,
  windowMs: 15 * 60 * 1000,
};

/** Never let the table grow without bound under a flood of made-up emails. */
const SWEEP_ABOVE = 10_000;

export function attemptLimit(limits: AttemptLimits, now: () => number = Date.now): RequestHandler {
  const windows = new Map<string, Window>();

  function hit(key: string, max: number): boolean {
    const t = now();
    if (windows.size > SWEEP_ABOVE) {
      for (const [k, w] of windows) if (w.resetAt <= t) windows.delete(k);
    }
    const w = windows.get(key);
    if (!w || w.resetAt <= t) {
      windows.set(key, { count: 1, resetAt: t + limits.windowMs });
      return true;
    }
    w.count += 1;
    return w.count <= max;
  }

  return (req, _res, next) => {
    const body: unknown = req.body;
    const rawEmail =
      typeof body === 'object' && body !== null && 'email' in body ? body.email : undefined;
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
    const ipOk = req.get('x-forwarded-for') ? hit(`ip:${req.ip ?? ''}`, limits.perIp) : true;
    const emailOk = email ? hit(`email:${email}`, limits.perEmail) : true;
    if (!ipOk || !emailOk) {
      throw new HttpError(
        429,
        API_ERROR.tooManyRequests,
        'Too many tries. Please wait a few minutes, then try again.',
      );
    }
    next();
  };
}

/** Password checks running at once across sign-in and sign-up (each scrypt holds ~64 MB). */
export const DEFAULT_MAX_PASSWORD_CHECKS = 16;

/**
 * Turns requests away while `max` are already in progress, so a burst from many addresses
 * (which the per-IP and per-email caps let through) cannot stack up memory-heavy checks.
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
