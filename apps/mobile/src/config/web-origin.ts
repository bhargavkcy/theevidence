/**
 * Validates the web origin the app talks to. Pure (no React Native imports) so it is unit-tested.
 *
 * Rules: an http(s) origin with no path. Release builds require https, because the session
 * cookie is Secure in production and must never cross the network in the clear.
 */

import { originOf } from '@evidence/bridge';

export type WebOriginResult = { ok: true; origin: string } | { ok: false; problem: string };

export function parseWebOrigin(raw: string | undefined, isDev: boolean): WebOriginResult {
  const value = raw?.trim() ?? '';
  if (!value) {
    return {
      ok: false,
      problem:
        'EXPO_PUBLIC_WEB_ORIGIN is not set. Copy apps/mobile/.env.example to apps/mobile/.env and fill it in.',
    };
  }
  const origin = originOf(value);
  if (!origin || origin !== value.replace(/\/+$/, '').toLowerCase()) {
    return {
      ok: false,
      problem: `EXPO_PUBLIC_WEB_ORIGIN must be an origin like https://app.example.com (got "${value}").`,
    };
  }
  if (!isDev && !origin.startsWith('https://')) {
    return { ok: false, problem: 'Release builds need an https EXPO_PUBLIC_WEB_ORIGIN.' };
  }
  return { ok: true, origin };
}
