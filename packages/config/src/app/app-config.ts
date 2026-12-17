/**
 * Application-wide configuration. One responsibility: identity, product-level defaults and
 * feature flags. No API URLs, theme values or route paths here.
 */

export const APP_CONFIG = {
  name: 'The Evidence',
  /** Neutral name shown when discreet mode is on. */
  discreetName: 'Notes',
  tagline: 'A private place to keep meaningful moments and find them again when you need them.',
  /** Closing line shown on the first-visit and empty states. */
  reassurance: 'All of this was you. It still is.',
  /** Max items a single Replay run will play (PRD R1: "first 20 of N"). */
  replayMaxItems: 20,
  /** Days a deleted post stays restorable before it and its media are purged. */
  undoRetentionDays: 30,
  /** Largest single image the server accepts, in bytes. */
  maxUploadBytes: 25 * 1024 * 1024,
} as const;

export type AppConfig = typeof APP_CONFIG;
