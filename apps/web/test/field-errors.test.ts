import { describe, expect, it } from 'vitest';
import { fieldErrors } from '@/features/auth/lib/field-errors';

const good = { name: 'Sam', username: 'sam.k', email: 'sam@example.com', password: 'long enough' };

describe('fieldErrors', () => {
  it('names every empty sign-up field in plain words', () => {
    expect(fieldErrors('register', { name: ' ', username: '', email: '', password: '' })).toEqual({
      name: 'Tell us what to call you.',
      username: 'Use 3 to 30 letters, numbers, dots or underscores.',
      email: 'Check the email address. It should look like name@example.com.',
      password: 'Use at least 8 characters.',
    });
  });

  it('flags only the field that is wrong', () => {
    expect(fieldErrors('register', { ...good, password: 'short' })).toEqual({
      password: 'Use at least 8 characters.',
    });
    expect(fieldErrors('register', { ...good, username: 'no spaces' })).toEqual({
      username: 'Use 3 to 30 letters, numbers, dots or underscores.',
    });
  });

  it('passes a good sign-in, ignoring the unused fields', () => {
    expect(fieldErrors('login', { ...good, name: '', username: '', password: 'x' })).toEqual({});
  });
});
