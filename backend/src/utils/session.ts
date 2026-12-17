/**
 * Session tokens (ARCHITECTURE D5): an HS256 JWT carried only in an httpOnly cookie, so page
 * scripts and the WebView bridge can never read it.
 */

import { SignJWT, jwtVerify } from 'jose';
import type { CookieOptions } from 'express';
import type { Env } from '../config/env';

const ISSUER = 'the-evidence';

const keyOf = (env: Env): Uint8Array => new TextEncoder().encode(env.SESSION_SECRET);

export async function signSession(env: Env, userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${env.SESSION_TTL_DAYS}d`)
    .sign(keyOf(env));
}

/** The user id for a valid, unexpired token; null for anything else. */
export async function verifySession(env: Env, token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, keyOf(env), {
      issuer: ISSUER,
      algorithms: ['HS256'],
    });
    return typeof payload.sub === 'string' ? payload.sub : null;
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
