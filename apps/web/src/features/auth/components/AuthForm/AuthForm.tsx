'use client';

/**
 * Sign in / create account for the web. (Inside the app, native screens handle this instead —
 * ARCHITECTURE D4.) Copy stays calm and second-person, per the product's voice.
 */

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { APP_CONFIG, ROUTES } from '@evidence/config';
import { plainMessage } from '@evidence/api-client';
import { API_ERROR } from '@evidence/constants';
import { ANDROID_APK_URL, IPHONE_STEPS, phoneApp } from '@/lib/android-app';
import { api } from '@/lib/api';
import { fieldErrors, type AuthField, type FieldErrors } from '../../lib/field-errors';
import { safeNext } from '../../lib/safe-next';

export type AuthMode = 'login' | 'register';

const COPY: Record<
  AuthMode,
  {
    title: string;
    sub: string;
    submit: string;
    busy: string;
    switchText: string;
    switchLink: string;
    switchHref: string;
  }
> = {
  login: {
    title: 'Welcome back.',
    sub: 'Your memories are right where you left them.',
    submit: 'Sign in',
    busy: 'Signing in…',
    switchText: 'New here?',
    switchLink: 'Create an account',
    switchHref: ROUTES.register,
  },
  register: {
    title: 'Start keeping what matters.',
    sub: 'A private place for the good things — for the days you forget.',
    submit: 'Create account',
    busy: 'Creating…',
    switchText: 'Already have an account?',
    switchLink: 'Sign in',
    switchHref: ROUTES.login,
  },
};

const FIELD_ORDER: readonly AuthField[] = ['name', 'username', 'email', 'password'];

function readField(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const copy = COPY[mode];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});
  // Decided after load: the server can't see the device, and both renders must match.
  const [phone, setPhone] = useState<ReturnType<typeof phoneApp>>(null);
  useEffect(() => setPhone(phoneApp()), []);

  /** aria props tying an input to its own message, so screen readers read it with the field. */
  const invalid = (name: AuthField) =>
    fields[name]
      ? { 'aria-invalid': true, 'aria-describedby': `auth-${name}-error` }
      : { 'aria-invalid': false };
  const fieldMessage = (name: AuthField) =>
    fields[name] ? (
      <small className="auth-form__field-error" id={`auth-${name}-error`}>
        {fields[name]}
      </small>
    ) : null;
  // Editing a field clears its message; the rest stay until the next submit.
  const clear = (name: AuthField) => () => setFields(({ [name]: _gone, ...rest }) => rest);

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (busy) return; // a second click while waiting must not send twice
    const form = new FormData(event.currentTarget);
    const values = {
      name: readField(form, 'name'),
      username: readField(form, 'username'),
      email: readField(form, 'email'),
      password: readField(form, 'password'),
    };
    const problems = fieldErrors(mode, values);
    setFields(problems);
    setError(null);
    // Focus the first problem in the order the fields appear on screen.
    const first = FIELD_ORDER.find((name) => problems[name]);
    if (first) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setBusy(true);
    const { email, password, name, username } = values;
    const result =
      mode === 'login'
        ? await api.auth.login({ email, password })
        : await api.auth.register({ email, password, name, username });
    if (!result.ok) {
      if (result.code === API_ERROR.usernameTaken) setFields({ username: plainMessage(result) });
      else setError(result.message);
      setBusy(false);
      return;
    }
    // A full load so the app boots fresh with the new session.
    window.location.assign(safeNext(new URLSearchParams(window.location.search).get('next')));
  }

  return (
    <main className="auth-form">
      <section className="auth-form__brand" aria-hidden="true">
        <p className="auth-form__mark">{APP_CONFIG.name}</p>
        <p className="auth-form__line">{APP_CONFIG.reassurance}</p>
      </section>

      <form className="auth-form__card" onSubmit={onSubmit} noValidate>
        <h1 className="auth-form__title">{copy.title}</h1>
        <p className="auth-form__sub">{copy.sub}</p>

        {mode === 'register' && (
          <>
            <label className="auth-form__field">
              <span className="auth-form__label">What should we call you?</span>
              <input
                className="auth-form__input"
                name="name"
                autoComplete="given-name"
                required
                maxLength={80}
                onChange={clear('name')}
                {...invalid('name')}
              />
              {fieldMessage('name')}
            </label>
            <label className="auth-form__field">
              <span className="auth-form__label">Pick a username</span>
              <input
                className="auth-form__input"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                maxLength={30}
                onChange={clear('username')}
                {...invalid('username')}
              />
              {fieldMessage('username')}
            </label>
          </>
        )}
        <label className="auth-form__field">
          <span className="auth-form__label">Email</span>
          <input
            className="auth-form__input"
            name="email"
            type="email"
            autoComplete="email"
            required
            onChange={clear('email')}
            {...invalid('email')}
          />
          {fieldMessage('email')}
        </label>
        <label className="auth-form__field">
          <span className="auth-form__label">Password</span>
          <input
            className="auth-form__input"
            name="password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={mode === 'register' ? 8 : undefined}
            required
            onChange={clear('password')}
            {...invalid('password')}
          />
          {fieldMessage('password')}
        </label>

        <p className="auth-form__error" role="alert" aria-live="polite">
          {error}
        </p>

        <button className="btn primary auth-form__submit" type="submit" disabled={busy}>
          {busy ? copy.busy : copy.submit}
        </button>

        <p className="auth-form__switch">
          {copy.switchText} <Link href={copy.switchHref}>{copy.switchLink}</Link>
        </p>

        {phone === 'android' && (
          <p className="auth-form__switch">
            <a href={ANDROID_APK_URL}>Get the Android app</a>
            <br />
            Android may ask you to allow installs from this browser.
          </p>
        )}
        {phone === 'iphone' && (
          <p className="auth-form__switch">
            Get Mira on your iPhone
            <br />
            {IPHONE_STEPS}
          </p>
        )}
      </form>
    </main>
  );
}
