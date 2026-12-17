import { describe, expect, it } from 'vitest';
import { fieldErrors } from '@/features/auth/lib/field-errors';

describe('fieldErrors', () => {
  it('names every empty sign-up field in plain words', () => {
    expect(fieldErrors('register', { displayName: ' ', email: '', password: '' })).toEqual({
      displayName: 'Tell us what to call you.',
      email: 'Check the email address. It should look like name@example.com.',
      password: 'Use at least 8 characters.',
    });
  });

  it('flags only the field that is wrong', () => {
    expect(
      fieldErrors('register', { displayName: 'Sam', email: 'sam@example.com', password: 'short' }),
    ).toEqual({ password: 'Use at least 8 characters.' });
  });

  it('passes a good sign-in, ignoring the unused name field', () => {
    expect(
      fieldErrors('login', { displayName: '', email: 'sam@example.com', password: 'x' }),
    ).toEqual({});
  });
});
