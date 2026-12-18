/**
 * The browser's API client: same-origin requests (proxied to the backend by Next.js), cookies
 * included. When a session expires, the browser goes to /login; inside the app, native owns
 * sign-in, so we ask it to take over instead (ARCHITECTURE D4).
 */

import { createApiClient } from '@evidence/api-client';
import { ROUTES } from '@evidence/config';
import { forgetDraft } from '@/features/evidence/lib/draft';
import { deviceFetch } from './device-api';
import { DEVICE_ONLY } from './device-only';
import { isInNativeApp, sendToNative } from '@/features/native-bridge/bridge';

let redirecting = false;

function handleUnauthenticated(): void {
  if (redirecting || typeof window === 'undefined') return;
  redirecting = true;
  forgetDraft(); // unsent words never outlive the session on this device
  if (isInNativeApp()) {
    sendToNative({ type: 'AUTH_REQUIRED', payload: {} });
    return;
  }
  const next = `${window.location.pathname}${window.location.search}`;
  window.location.assign(`${ROUTES.login}?next=${encodeURIComponent(next)}`);
}

export const api = createApiClient({
  origin: '',
  onUnauthenticated: handleUnauthenticated,
  ...(DEVICE_ONLY ? { fetchImpl: deviceFetch } : {}),
});
