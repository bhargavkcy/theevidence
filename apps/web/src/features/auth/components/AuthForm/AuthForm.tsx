'use client';

/**
 * Sign in / create account for the web. (Inside the app, native screens handle this instead —
 * ARCHITECTURE D4.) Copy stays calm and second-person, per the product's voice.
 */

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { APP_CONFIG, ROUTES } from '@evidence/config';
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
    title: 'Keep the good things.',
    sub: 'A private place for the good things, for the days you forget them.',
    submit: 'Create account',
    busy: 'Creating…',
    switchText: 'Already have an account?',
    switchLink: 'Sign in',
    switchHref: ROUTES.login,
  },
};

const FIELD_ORDER: readonly AuthField[] = ['email', 'password'];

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
  const [shown, setShown] = useState(false);
  const [forgot, setForgot] = useState(false);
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
    const result =
      mode === 'login' ? await api.auth.login(values) : await api.auth.register(values);
    if (!result.ok) {
      setError(result.message);
      setBusy(false);
      return;
    }
    // A full load so the app boots fresh with the new session.
    window.location.assign(safeNext(new URLSearchParams(window.location.search).get('next')));
  }

  return (
    <main className="auth-form">
      <section className="auth-form__brand">
        <p className="auth-form__mark">{APP_CONFIG.name}</p>
        <p className="auth-form__line">Keep the good things. Have them back on the hard days.</p>
        <figure className="auth-form__sample">
          <figcaption>
            17 Dec 2026 <span>Example</span>
          </figcaption>
          <blockquote>“You explained it so calmly that I stopped being scared.”</blockquote>
          <p>— Isha</p>
        </figure>
        <ul className="auth-form__facts">
          <li>Keep kind words, small wins, photos and people.</li>
          <li>No feed, no followers, no streaks.</li>
          <li>Download everything, or erase it, whenever you like.</li>
        </ul>
      </section>

      <form className="auth-form__card" onSubmit={onSubmit} noValidate>
        <h1 className="auth-form__title">{copy.title}</h1>
        <p className="auth-form__sub">{copy.sub}</p>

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
        <div className="auth-form__field">
          <span className="auth-form__row">
            <label className="auth-form__label" htmlFor="auth-password">
              Password
            </label>
            {mode === 'login' && (
              <button
                className="auth-form__text"
                type="button"
                aria-expanded={forgot}
                onClick={() => setForgot(!forgot)}
              >
                Forgot password?
              </button>
            )}
          </span>
          {forgot && (
            // shortcut: no reset until an email sender is set up; then this asks for her email.
            <p className="auth-form__note" role="status">
              Myraa can’t send reset emails yet. Your memories are safe. Try the password saved in
              your browser or phone, or use a device where you’re still signed in.
            </p>
          )}
          <span className="auth-form__secret">
            <input
              id="auth-password"
              className="auth-form__input"
              name="password"
              type={shown ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={mode === 'register' ? 8 : undefined}
              required
              onChange={clear('password')}
              {...invalid('password')}
              {...(mode === 'register' && !fields.password
                ? { 'aria-describedby': 'auth-password-hint' }
                : {})}
            />
            <button
              className="auth-form__text"
              type="button"
              aria-label={shown ? 'Hide password' : 'Show password'}
              onClick={() => setShown(!shown)}
            >
              {shown ? 'Hide' : 'Show'}
            </button>
          </span>
          {fieldMessage('password') ??
            (mode === 'register' && (
              <small className="auth-form__hint" id="auth-password-hint">
                At least 8 characters
              </small>
            ))}
        </div>

        <p className="auth-form__error" role="alert" aria-live="polite">
          {error}
        </p>

        <button className="btn primary auth-form__submit" type="submit" disabled={busy}>
          {busy ? copy.busy : copy.submit}
        </button>

        {mode === 'register' && (
          <p className="auth-form__hint">
            Private to your account. You can download or erase everything, any time, in Settings.
          </p>
        )}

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
            Get Myraa on your iPhone
            <br />
            {IPHONE_STEPS}
          </p>
        )}
      </form>
    </main>
  );
}
