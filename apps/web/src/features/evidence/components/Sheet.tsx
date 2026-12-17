import { useEffect, useRef, useState, type ReactNode } from 'react';

interface Props {
  onClose: () => void;
  children: ReactNode;
  className?: string;
  label?: string;
  style?: React.CSSProperties;
  /** Escape handled by the sheet unless the child wants it. */
  escape?: boolean;
  position?: 'center' | 'bottom' | 'top';
}

/** Glass sheet with a blurred backdrop. Animates in and out. */
export function Sheet({
  onClose,
  children,
  className = '',
  label = 'Dialog',
  style,
  escape = true,
  position = 'center',
}: Props) {
  const [closing, setClosing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(onClose, 180);
  };

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    if (el && !el.contains(document.activeElement)) {
      const first = el.querySelector<HTMLElement>('[autofocus], input, textarea, button');
      (first ?? el).focus({ preventScroll: true });
    }
    return () => prev?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!escape) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  return (
    <div
      className={`scrim scrim-${position}${closing ? ' closing' : ''}`}
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        ref={ref}
        className={`sheet ${className}`}
        style={style}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  );
}
