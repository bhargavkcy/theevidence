import { useEffect, useState } from 'react';
import type { Mood } from '../lib/sections';

/** Naming the feeling is itself calming (affect labeling). */
export function CheckIn({
  moods,
  title,
  sub,
  onPick,
  onClose,
  onHelp,
}: {
  moods: Mood[];
  title: string;
  sub: string;
  onPick: (m: Mood | undefined) => void;
  onClose: () => void;
  onHelp: () => void;
}) {
  const [leaving, setLeaving] = useState(false);
  const [safety, setSafety] = useState<Mood | null>(null);
  const exit = () => {
    setLeaving(true);
    setTimeout(onClose, 500);
  };
  const pick = (m: Mood | undefined) => {
    if (m?.safety) setSafety(m);
    else onPick(m);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (safety) setSafety(null);
        else exit();
        return;
      }
      if (safety) return;
      const n = Number(e.key);
      if (n >= 1 && n <= moods.length) pick(moods[n - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      className={`night checkin${leaving ? ' leave' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {safety?.safety ? (
        <div className="checkin-inner">
          <h1 className="display rise" style={{ ['--d' as string]: '100ms' }}>
            {safety.safety.question}
          </h1>
          <p className="checkin-sub rise" style={{ ['--d' as string]: '450ms' }}>
            {safety.safety.sub}
          </p>
          <div className="moods">
            <button
              className="mood rise"
              style={{ ['--d' as string]: '700ms' }}
              onClick={() => onPick(safety)}
            >
              No — just hurt
            </button>
            <button
              className="mood rise"
              style={{ ['--d' as string]: '780ms' }}
              onClick={() => {
                setLeaving(true);
                setTimeout(() => {
                  onClose();
                  onHelp();
                }, 300);
              }}
            >
              Yes, a little
            </button>
          </div>
          <button
            className="link-btn night-link rise"
            style={{ ['--d' as string]: '1000ms' }}
            onClick={() => setSafety(null)}
          >
            ← back
          </button>
        </div>
      ) : (
        <div className="checkin-inner">
          <h1 className="display rise" style={{ ['--d' as string]: '200ms' }}>
            {title}
          </h1>
          <p className="checkin-sub rise" style={{ ['--d' as string]: '600ms' }}>
            {sub}
          </p>
          <div className="moods">
            {moods.map((m, i) => (
              <button
                key={m.id}
                className="mood rise"
                style={{ ['--d' as string]: `${850 + i * 80}ms` }}
                onClick={() => pick(m)}
              >
                {m.label}
                <kbd>{i + 1}</kbd>
              </button>
            ))}
          </div>
          <button
            className="link-btn night-link rise"
            style={{ ['--d' as string]: '1500ms' }}
            onClick={() => pick(undefined)}
          >
            Just play →
          </button>
        </div>
      )}
      <button className="night-close" onClick={exit}>
        esc
      </button>
    </div>
  );
}
