/**
 * Application-wide configuration. One responsibility: identity, product-level defaults and
 * feature flags. No API URLs, theme values or route paths here.
 */

export const APP_CONFIG = {
  name: 'Mira',
  /** Neutral name shown when discreet mode is on. */
  discreetName: 'Notes',
  tagline: 'A private place to keep meaningful moments and find them again when you need them.',
  /** Closing line shown on the first-visit and empty states. */
  reassurance: 'All of this was you. It still is.',
  /** Days a deleted memory stays restorable before it and its media are purged. */
  undoRetentionDays: 30,
  /** Largest single image the server accepts, in bytes. Vercel refuses request bodies over
   *  4.5 MB, and the multipart form around the file needs some of that. */
  maxUploadBytes: 4 * 1024 * 1024,
} as const;

export type AppConfig = typeof APP_CONFIG;
