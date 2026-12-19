import { useState } from 'react';
import { useEvidence } from '../lib/context';
import { useSettings } from '../lib/settings';
import { Icon } from './Icons';

let line = 0;

/** Pip, a duck in a knitted scarf, who keeps things safe; or Pebble, a penguin in the same scarf. */
export function Pip() {
  const { mems, ask } = useEvidence();
  const { name, mascot } = useSettings();
  const pen = mascot === 'penguin';
  const who = pen ? 'Pebble' : 'Pip';
  const coat = pen ? '#2b3a40' : '#fffdf7';
  const [at, setAt] = useState(line);
  const h = new Date().getHours();
  const part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  const lines = [
    `Good ${part}${name ? `, ${name}` : ''}.`,
    ...(mems.length > 1 ? ['I know where every one of your memories is.'] : []),
    'Type @ while writing to add a person or a chapter, or # to add a tag.',
    'Drag any memory onto a space in the sidebar to move it there.',
    'Come back whenever you like. Nothing here runs out.',
    'Someone knitted me this scarf. I keep everything people give me.',
    pen
      ? 'Penguins huddle close to the ones they love. Your people are here too.'
      : 'Ducks stay close to the ones they love. Your people are here too.',
  ];
  return (
    <section className="pal" aria-label={`${who}, who looks after your memories`}>
      <button
        // A new key restarts the hop.
        key={at}
        className={`pipbtn${at ? ' hop' : ''}`}
        type="button"
        aria-label={`${who}. Tap for another note.`}
        ref={(el) => {
          if (el && at !== line) el.focus({ preventScroll: true });
          line = at;
        }}
        onClick={() => setAt(at + 1)}
      >
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <g className="whole">
            <ellipse cx="60" cy="113" rx="30" ry="4" fill="rgba(0,0,0,.09)" />
            <ellipse cx="50" cy="109" rx="8" ry="3.6" fill="#ff9933" />
            <ellipse cx="70" cy="109" rx="8" ry="3.6" fill="#ff9933" />
            <ellipse
              cx="60"
              cy="86"
              rx="29"
              ry="24"
              fill={coat}
              stroke="#272626"
              strokeWidth="1.5"
            />
            {pen && <ellipse cx="60" cy="90" rx="19" ry="17" fill="#fffdf7" />}
            <g className="stone">
              <ellipse
                cx="34"
                cy="88"
                rx="7"
                ry="12"
                transform="rotate(22 34 88)"
                fill={coat}
                stroke="#272626"
                strokeWidth="1.5"
              />
            </g>
            <ellipse
              cx="86"
              cy="88"
              rx="7"
              ry="12"
              transform="rotate(-22 86 88)"
              fill={coat}
              stroke="#272626"
              strokeWidth="1.5"
            />
            <circle cx="60" cy="45" r="22" fill={coat} stroke="#272626" strokeWidth="1.5" />
            {pen ? (
              <ellipse cx="60" cy="48" rx="15" ry="13" fill="#fffdf7" />
            ) : (
              <path
              d="M57 24c0-6 5-9 9-6c-4 0-5 3-4 6"
              fill="none"
              stroke="#272626"
              strokeWidth="1.5"
              strokeLinecap="round"
              />
            )}
            <g className="eye">
              <circle cx="51.5" cy="43" r="2.7" fill="#272626" />
              <circle cx="68.5" cy="43" r="2.7" fill="#272626" />
              <circle cx="52.4" cy="42.1" r=".85" fill="#fff" />
              <circle cx="69.4" cy="42.1" r=".85" fill="#fff" />
            </g>
            <path d="M51 51.5q9-4 18 0q-1 6-9 6.5q-8-.5-9-6.5z" fill="#ff9933" />
            <path
              d="M53 52.6q7 2.2 14 0"
              fill="none"
              stroke="#c46a10"
              strokeWidth=".9"
              strokeLinecap="round"
            />
            <circle cx="44.5" cy="50" r="3" fill="#ffb98a" opacity=".65" />
            <circle cx="75.5" cy="50" r="3" fill="#ffb98a" opacity=".65" />
            <path d="M37 63q23 9 46 0l1 9q-24 10-48 0z" fill="#ff9933" />
            <path
              d="M46 66.5l-1 9M56 68.5v9M66 68.2l.6 9M75 66l1.2 8.8"
              stroke="#2a4954"
              strokeWidth="2.2"
              opacity=".85"
            />
            <g className="tail">
              <path d="M66 70l12-3 5 25-12 3z" fill="#ff9933" />
              <path
                d="M68.6 78.4l11.5-2.6M70.4 86.4l11.4-2.6"
                stroke="#2a4954"
                strokeWidth="2.2"
                opacity=".85"
              />
              <path
                d="M72 95.2l-.6 4M75.5 94.4l-.4 4M79 93.6l-.2 4"
                stroke="#ff9933"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
      </button>
      <p aria-live="polite">{lines[at % lines.length]}</p>
      {mems.length > 0 && (
        <button className="proof" type="button" onClick={ask}>
          <Icon name="proof" />
          <span>Hard day? See what you have kept</span>
        </button>
      )}
    </section>
  );
}
