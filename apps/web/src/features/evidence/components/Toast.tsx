import { useEffect, useState } from 'react';

export interface ToastData {
  text: string;
  stamp: number;
  /** Optional action, e.g. Undo or Move. */
  action?: { label: string; run: () => void };
  tone?: 'normal' | 'error';
  /** ms before it fades (longer when there's an action). */
  duration?: number;
}

export function Toast({ data }: { data: ToastData }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    setShow(true);
    const t = setTimeout(() => setShow(false), data.duration ?? (data.action ? 6000 : 2400));
    return () => clearTimeout(t);
  }, [data]);
  const action = data.action;
  return (
    <div
      className={`toast${show ? ' show' : ''}${data.tone === 'error' ? ' toast-error' : ''}`}
      role="status"
      aria-live="polite"
      key={data.stamp}
    >
      <span className="toast-glow" aria-hidden="true" />
      <span className="toast-text">{data.text}</span>
      {action && (
        <button
          className="toast-action"
          onClick={() => {
            action.run();
            setShow(false);
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
