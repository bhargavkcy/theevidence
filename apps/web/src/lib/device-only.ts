/**
 * True when this build has no backend: the app opens without signing in and keeps everything in
 * this browser. Decided at build time in next.config.ts.
 */
export const DEVICE_ONLY = process.env.NEXT_PUBLIC_DEVICE_ONLY === '1';
