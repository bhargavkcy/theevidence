import type { CSSProperties } from 'react';

const PATHS = {
  home: 'M3 10l9-7 9 7v11h-6v-7H9v7H3Z',
  // two stacked photos: Moments is an album of weeks
  moments: 'M7 5h14v11M3 9h14v10H3zM3 16.5l4-3.5 4 3.5 2.5-2 3.5 3',
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0M15.5 15.5 21 21',
  heart: 'M12 20.5C-6 9 5-1.5 12 6.5c7-8 18 2.5 0 14Z',
  plus: 'M12 5v14M5 12h14',
  image: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15.5 8.5h.01',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 3.6-6 8-6s8 2 8 6',
  tag: 'M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01',
  flag: 'M5 21V4h13l-3 4.5L18 13H5',
  folder: 'M3 6h7l2 2h9v11H3z',
  // a winding path with where she is at the end
  journey:
    'M4 20c4 0 7-1 7-4s-4-3-4-6 3-4 7-4h2M19 6m-1.8 0a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0',
  more: 'M5 12h.1M12 12h.1M19 12h.1',
  chev: 'M9 6l6 6-6 6',
  up: 'M7 14l5-5 5 5',
  // a rounded square with a circle in it: the same shape as each space's tile
  spaces: 'M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM12 12m-2.6 0a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  shuffle:
    'M3 6h3c3 0 5 3 6 6s3 6 6 6h3m-3-3 3 3-3 3M3 18h3c1.5 0 2.7-.8 3.7-2M14.3 8c1-1.2 2.2-2 3.7-2h3m-3-3 3 3-3 3',
  eye: 'M2.5 12C4 9 7.5 6 12 6s8 3 9.5 6c-1.5 3-5 6-9.5 6s-8-3-9.5-6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  eyeoff:
    'M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c5 0 8.5 4 9.5 6a13 13 0 0 1-2.6 3.4M6.6 7.6C4.6 9 3.2 10.8 2.5 12c1 2 4.5 6 9.5 6 1.6 0 3-.4 4.3-1',
  play: 'M7 4v16l13-8z',
  pause: 'M8 5v14M16 5v14',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  down: 'M6 9l6 6 6-6',
  filter: 'M4 6h16M7 12h10M10 18h4',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  help: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01',
  out: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  wall: 'M3 3h8v10H3zM13 3h8v6h-8zM3 15h8v6H3zM13 11h8v10h-8z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z',
  quote: 'M5 18c3-1 4-3.5 4-7V7H4v5h5M15 18c3-1 4-3.5 4-7V7h-5v5h5',
  text: 'M5 6h14M5 12h14M5 18h9',
} as const;
export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size,
  style,
}: {
  name: IconName;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      className="i"
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{
        ...(size ? { width: size, height: size } : {}),
        ...(name === 'more' ? { strokeWidth: 3 } : {}),
        ...style,
      }}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export const Mark = () => (
  <span className="mark">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21C-8 8 6-2 12 7c6-9 20 1 0 14Z" />
    </svg>
  </span>
);

/** A space's colour as the CSS variable its card, dot or page reads. */
export const tint = (c: string | undefined): CSSProperties => ({
  ['--c' as string]: `var(--${c ?? 'stone'})`,
});
export const Dot = ({ c }: { c: string }) => <span className="dot" style={tint(c)} />;
