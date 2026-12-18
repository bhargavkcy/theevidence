/** Server error codes said in plain words. Anything else keeps the server's own message. */

import type { ApiFailure } from '@evidence/api-client';
import { API_ERROR } from '@evidence/constants';

const PLAIN: Partial<Record<ApiFailure['code'], string>> = {
  [API_ERROR.usernameTaken]: 'That username is taken. Try another one.',
  [API_ERROR.emailTaken]: 'There is already an account with that email. Try signing in.',
  [API_ERROR.tooManyRequests]: 'Too many tries. Wait a minute, then try again.',
};

export const plainMessage = (failure: Pick<ApiFailure, 'code' | 'message'>): string =>
  PLAIN[failure.code] ?? failure.message;
