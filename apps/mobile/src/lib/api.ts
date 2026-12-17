/**
 * The app's single API client. Requests go to the web origin's /api/v1 (Next.js forwards them
 * to the backend), so the session cookie is set for the same host the web view loads. On iOS
 * and Android the native networking stack and the web view share that cookie store, which is
 * how signing in natively also signs the web view in — no token ever crosses the bridge.
 */

import { createApiClient } from '@evidence/api-client';
import { WEB_ORIGIN } from '@/config/env';

type Listener = () => void;
const unauthenticatedListeners = new Set<Listener>();

/** Subscribe to "the server says this session is gone". Returns an unsubscribe function. */
export function onSessionExpired(listener: Listener): () => void {
  unauthenticatedListeners.add(listener);
  return () => unauthenticatedListeners.delete(listener);
}

export const api = createApiClient({
  // When the origin is missing the root layout shows a setup screen and never calls the API.
  origin: WEB_ORIGIN.ok ? WEB_ORIGIN.origin : '',
  onUnauthenticated: () => unauthenticatedListeners.forEach((listener) => listener()),
});
