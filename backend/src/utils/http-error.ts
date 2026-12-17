import { API_ERROR, type ApiErrorCode } from '@evidence/constants';

/** An expected failure with a status, a stable code and a user-safe message. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const unauthenticated = (): HttpError =>
  new HttpError(401, API_ERROR.unauthenticated, 'Please sign in again.');

export const notFound = (what: string): HttpError =>
  new HttpError(404, API_ERROR.notFound, `${what} not found.`);

export const badRequest = (message: string): HttpError =>
  new HttpError(400, API_ERROR.validation, message);
