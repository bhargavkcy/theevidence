/**
 * Session tokens (ARCHITECTURE D5): an HS256 JWT carried only in an httpOnly cookie, so page
 * scripts and the WebView bridge can never read it.
 */

import { SignJWT, jwtVerify } from 'jose';
import type { CookieOptions, Response } from 'express';
import { SESSION_COOKIE } from '@evidence/constants';
import type { Env } from '../config/env';

const ISSUER = 'the-evidence';

const keyOf = (env: Env): Uint8Array => new TextEncoder().encode(env.SESSION_SECRET);

/**
 * `issuedAt` is kept to the millisecond (a JWT allows a fractional `iat`), so a token made in
 * the same second as a password change is still told apart from one made before it.
 */
export async function signSession(
  env: Env,
  userId: string,
  issuedAt: Date = new Date(),
): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setIssuedAt(issuedAt.getTime() / 1000)
    .setExpirationTime(`${env.SESSION_TTL_DAYS}d`)
    .sign(keyOf(env));
}

/** The user id and issue time (ms) of a valid, unexpired token; null for anything else. */
export async function verifySession(
  env: Env,
  token: string,
): Promise<{ userId: string; issuedAtMs: number } | null> {
  try {
    const { payload } = await jwtVerify(token, keyOf(env), {
      issuer: ISSUER,
      algorithms: ['HS256'],
    });
    if (typeof payload.sub !== 'string' || typeof payload.iat !== 'number') return null;
    return { userId: payload.sub, issuedAtMs: Math.round(payload.iat * 1000) };
  } catch {
    return null;
  }
}

export function sessionCookieOptions(env: Env): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
    maxAge: env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

export async function setSessionCookie(
  res: Response,
  env: Env,
  userId: string,
  issuedAt?: Date,
): Promise<void> {
  res.cookie(SESSION_COOKIE, await signSession(env, userId, issuedAt), sessionCookieOptions(env));
}
