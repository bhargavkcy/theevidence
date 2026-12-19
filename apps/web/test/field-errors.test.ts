import { describe, expect, it } from 'vitest';
import { fieldErrors } from '@/features/auth/lib/field-errors';

const good = { email: 'sam@example.com', password: 'long enough' };

describe('fieldErrors', () => {
  it('names every empty sign-up field in plain words', () => {
    expect(fieldErrors('register', { email: '', password: '' })).toEqual({
      email: 'Check the email address. It should look like name@example.com.',
      password: 'Use at least 8 characters.',
    });
  });

  it('flags only the field that is wrong', () => {
    expect(fieldErrors('register', { ...good, password: 'short' })).toEqual({
      password: 'Use at least 8 characters.',
    });
  });

  it('passes a good sign-in, however short the password', () => {
    expect(fieldErrors('login', { ...good, password: 'x' })).toEqual({});
  });
});
