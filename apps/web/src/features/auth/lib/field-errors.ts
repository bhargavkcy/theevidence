/**
 * Checks the sign-in / sign-up fields with the same schemas the server uses, before sending,
 * and turns each problem into a plain sentence for the field it belongs to.
 */

import { LoginSchema, RegisterSchema } from '@evidence/validation';

export type AuthField = 'name' | 'username' | 'email' | 'password';
export type FieldErrors = Partial<Record<AuthField, string>>;

const MESSAGES: Record<'login' | 'register', Record<AuthField, string>> = {
  register: {
    name: 'Tell us what to call you.',
    username: 'Use 3 to 30 letters, numbers, dots or underscores.',
    email: 'Check the email address. It should look like name@example.com.',
    password: 'Use at least 8 characters.',
  },
  login: {
    name: '',
    username: '',
    email: 'Check the email address. It should look like name@example.com.',
    password: 'Enter your password.',
  },
};

const isField = (key: unknown): key is AuthField =>
  key === 'name' || key === 'username' || key === 'email' || key === 'password';

export function fieldErrors(
  mode: 'login' | 'register',
  values: Record<AuthField, string>,
): FieldErrors {
  const parsed = (mode === 'login' ? LoginSchema : RegisterSchema).safeParse(values);
  if (parsed.success) return {};
  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (isField(key)) errors[key] = MESSAGES[mode][key];
  }
  return errors;
}
