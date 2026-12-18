/**
 * Route guard: pages need a session cookie, auth pages don't. This only checks that a cookie
 * exists — the backend verifies it on every API call, and an expired one bounces the user to
 * /login through the API client's 401 handler.
 *
 * The matcher MUST exclude /api: requests proxy.ts runs on have their bodies buffered (10 MB
 * default), which would truncate image uploads on their way to the backend.
 */

import { NextResponse, type NextRequest } from 'next/server';
import { PUBLIC_ROUTES, ROUTES, type RoutePath } from '@evidence/config';
import { SESSION_COOKIE } from '@evidence/constants';
import { DEVICE_ONLY } from '@/lib/device-only';

const isPublic = (path: string): path is RoutePath =>
  (PUBLIC_ROUTES as readonly string[]).includes(path);

export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;
  const hasSession = DEVICE_ONLY || request.cookies.has(SESSION_COOKIE);

  if (isPublic(pathname)) {
    return hasSession
      ? NextResponse.redirect(new URL(ROUTES.home, request.url))
      : NextResponse.next();
  }
  if (!hasSession) {
    const login = new URL(ROUTES.login, request.url);
    if (pathname !== ROUTES.home) login.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon\\.svg|icon\\.svg|apple-touch-icon\\.png|manifest\\.webmanifest|sw\\.js|share-target).*)',
  ],
};
