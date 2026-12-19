import { useState, type FormEvent } from 'react';
import { DEVICE_ONLY } from '@/lib/device-only';
import { hashPin, useSettings } from '../lib/settings';
import { Mark } from './Icons';

/** Shown on open when a passcode is set. Nothing tender is visible behind it. */
export function LockScreen({
  onUnlock,
  signOut,
}: {
  onUnlock: () => void;
  signOut: () => Promise<void>;
}) {
  const s = useSettings();
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pin) return;
    if ((await hashPin(pin)) === s.lockHash) onUnlock();
    else {
      setWrong(true);
      setPin('');
    }
  };
  return (
    <div className="first">
      <form className="stage" onSubmit={(e) => void submit(e)}>
        {!s.discreet && <Mark />}
        <h1>{s.discreet ? 'Notes' : 'Welcome back'}</h1>
        <input
          autoFocus
          className="minput"
          style={{ width: 200, margin: 0, textAlign: 'center', fontSize: 20 }}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={8}
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, ''));
            setWrong(false);
          }}
          aria-label="Passcode"
          placeholder="Passcode"
        />
        <button className="btn ink big" type="submit" disabled={pin.length < 4}>
          Open
        </button>
        <p role="alert">{wrong && 'That passcode didn’t match. Try again.'}</p>
        {DEVICE_ONLY ? (
          <small className="lockhelp">
            Forgot it? The passcode lives only in this browser. Clearing this site’s data removes
            it, and your memories here with it.
          </small>
        ) : (
          // Signing out forgets this browser's passcode; her password brings everything back.
          <button className="link lockhelp" type="button" onClick={() => void signOut()}>
            Forgot it? Sign out, then sign in with your password
          </button>
        )}
      </form>
    </div>
  );
}
