import { PUBLIC_ROUTES, ROUTES } from '@evidence/config';

const BASE = 'http://same.invalid';

/**
 * Where to go after signing in. Only paths on this site are honoured. Resolving with the URL
 * parser (instead of string checks) also catches tricks browsers "repair", such as
 * `/<tab>/evil.example`, which becomes `//evil.example`.
 */
export function safeNext(raw: string | null): string {
  if (!raw) return ROUTES.home;
  let url: URL;
  try {
    url = new URL(raw, BASE);
  } catch {
    return ROUTES.home;
  }
  if (url.origin !== BASE) return ROUTES.home;
  return (PUBLIC_ROUTES as readonly string[]).includes(url.pathname)
    ? ROUTES.home
    : `${url.pathname}${url.search}${url.hash}`;
}
