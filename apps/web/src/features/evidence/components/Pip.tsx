import { useState } from 'react';
import { useEvidence } from '../lib/context';
import { useSettings } from '../lib/settings';

let line = 0;

/** Pip: a panda, slow and patient, who keeps things safe. A placeholder drawing for now. */
export function Pip() {
  const { mems, ask } = useEvidence();
  const { name } = useSettings();
  const [at, setAt] = useState(line);
  const h = new Date().getHours();
  const part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  const lines = [
    `Good ${part}${name ? `, ${name}` : ''}. Anything worth keeping today?`,
    ...(mems.length > 1
      ? [`I’ve tucked away ${mems.length} memories for you. I know where every one is.`]
      : []),
    'Type @ while writing to add a person or an event, or # to add a tag.',
    'Drag any memory onto a space in the sidebar to move it there.',
    'Come back whenever you like. Nothing here runs out.',
    'Pandas take things slowly. Your memories can wait for you.',
  ];
  return (
    <section className="pal" aria-label="Pip, who looks after your memories">
      <div className="bubble">
        <p aria-live="polite">{lines[at % lines.length]}</p>
        <button className="link" type="button" onClick={ask}>
          Hard day? Ask me for proof
        </button>
      </div>
      <button
        // A new key restarts the hop.
        key={at}
        className={`pipbtn${at ? ' hop' : ''}`}
        type="button"
        aria-label="Pip. Tap for another note."
        ref={(el) => {
          if (el && at !== line) el.focus({ preventScroll: true });
          line = at;
        }}
        onClick={() => setAt(at + 1)}
      >
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <g className="whole">
            <ellipse cx="60" cy="112" rx="34" ry="4" fill="rgba(0,0,0,.09)" />
            <ellipse
              cx="60"
              cy="86"
              rx="27"
              ry="23"
              fill="#fbfaf7"
              stroke="#2a2324"
              strokeWidth="1.5"
            />
            <ellipse cx="45" cy="106" rx="10" ry="6" fill="#2a2324" />
            <ellipse cx="75" cy="106" rx="10" ry="6" fill="#2a2324" />
            <circle cx="40" cy="30" r="9" fill="#2a2324" />
            <circle cx="80" cy="30" r="9" fill="#2a2324" />
            <circle cx="60" cy="48" r="24" fill="#fbfaf7" stroke="#2a2324" strokeWidth="1.5" />
            <ellipse
              cx="50"
              cy="47"
              rx="6.5"
              ry="8.5"
              transform="rotate(25 50 47)"
              fill="#2a2324"
            />
            <ellipse
              cx="70"
              cy="47"
              rx="6.5"
              ry="8.5"
              transform="rotate(-25 70 47)"
              fill="#2a2324"
            />
            <g className="eye">
              <circle cx="51" cy="46.5" r="2.4" fill="#fff" />
              <circle cx="69" cy="46.5" r="2.4" fill="#fff" />
            </g>
            <ellipse cx="60" cy="57" rx="3.6" ry="2.6" fill="#2a2324" />
            <path
              d="M56 61q4 3 8 0"
              stroke="#2a2324"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="44" cy="58" r="3.2" fill="#f2a1a8" opacity=".6" />
            <circle cx="76" cy="58" r="3.2" fill="#f2a1a8" opacity=".6" />
            <g className="bamboo">
              <rect x="82" y="50" width="6" height="48" rx="3" fill="#7fb069" />
              <path d="M82 64h6M82 80h6" stroke="#5c8a4a" strokeWidth="1.5" />
              <path d="M88 58q10-6 14 2q-9 2-14-2z" fill="#9cc47a" />
            </g>
            <ellipse cx="40" cy="82" rx="8" ry="11" fill="#2a2324" />
            <ellipse cx="83" cy="78" rx="8" ry="10" fill="#2a2324" />
          </g>
        </svg>
      </button>
    </section>
  );
}
