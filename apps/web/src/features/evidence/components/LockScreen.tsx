import { useState, type FormEvent } from 'react';
import { hashPin, useSettings } from '../lib/settings';
import { Mark } from './Icons';

/** Shown on open when a passcode is set. Nothing tender is visible behind it. */
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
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
      </form>
    </div>
  );
}
