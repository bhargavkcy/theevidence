/**
 * API transport configuration. One responsibility: where the API lives and how long to wait.
 * Every client calls the WEB origin; Next.js proxies `/api/*` to the backend (ARCHITECTURE D1),
 * so no client ever knows the backend's address.
 */

export const API_CONFIG = {
  /** Path prefix on the web origin. The browser uses it as-is; mobile prefixes the web origin. */
  basePath: '/api/v1',
  /** Request timeout in milliseconds. */
  timeoutMs: 15_000,
  /** Upload timeout — originals can be large on slow mobile links. */
  uploadTimeoutMs: 120_000,
} as const;

export type ApiConfig = typeof API_CONFIG;
