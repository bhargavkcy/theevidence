import { useState } from 'react';
import { hashPin, useSettings } from '../lib/settings';

/** Shown on open when a PIN is set. Nothing tender is visible behind it. */
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const s = useSettings();
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin) return;
    if ((await hashPin(pin)) === s.lockHash) onUnlock();
    else {
      setWrong(true);
      setPin('');
      setTimeout(() => setWrong(false), 600);
    }
  };

  return (
    <div className="lock">
      <form className={`lock-inner${wrong ? ' shake' : ''}`} onSubmit={submit}>
        <span className="lock-mark" aria-hidden="true">
          ♥
        </span>
        <h1 className="display">{s.discreet ? 'Notes' : 'Welcome back'}</h1>
        <input
          autoFocus
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={8}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          placeholder="PIN"
          aria-label="PIN"
          className="lock-input"
        />
        <button className="btn btn-accent btn-lg" disabled={pin.length < 4}>
          Open
        </button>
        {wrong && <p className="lock-wrong">That PIN didn’t match. Try again.</p>}
      </form>
    </div>
  );
}
