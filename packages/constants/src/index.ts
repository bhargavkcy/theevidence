/**
 * Behaviour-bearing constants shared by core, backend, web and mobile. Design tokens live in
 * @evidence/config; these are values two sides of a wire must agree on.
 */

/** Name of the httpOnly session cookie (backend sets it; web middleware checks it exists). */
export const SESSION_COOKIE = 'ev_session';

/** Stable API error codes so clients never match on English messages. */
export const API_ERROR = {
  validation: 'VALIDATION_FAILED',
  unauthenticated: 'UNAUTHENTICATED',
  invalidCredentials: 'INVALID_CREDENTIALS',
  emailTaken: 'EMAIL_TAKEN',
  usernameTaken: 'USERNAME_TAKEN',
  /** A newer copy is already saved (another device changed it first). */
  conflict: 'CONFLICT',
  forbiddenOrigin: 'FORBIDDEN_ORIGIN',
  notFound: 'NOT_FOUND',
  payloadTooLarge: 'PAYLOAD_TOO_LARGE',
  unsupportedMedia: 'UNSUPPORTED_MEDIA',
  tooManyRequests: 'TOO_MANY_REQUESTS',
  /** A feature the server has not been set up for, such as voice notes without their keys. */
  unavailable: 'UNAVAILABLE',
  internal: 'INTERNAL_ERROR',
} as const;
export type ApiErrorCode = (typeof API_ERROR)[keyof typeof API_ERROR];

/** Client-side failures that never reached the server, or whose reply was unusable. */
export const CLIENT_ERROR = {
  network: 'NETWORK_ERROR',
  timeout: 'TIMEOUT',
  badResponse: 'BAD_RESPONSE',
} as const;
export type ClientErrorCode = (typeof CLIENT_ERROR)[keyof typeof CLIENT_ERROR];
