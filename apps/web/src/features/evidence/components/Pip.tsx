import { useState } from 'react';
import { useEvidence } from '../lib/context';
import { useSettings } from '../lib/settings';
import { Icon } from './Icons';

let line = 0;

/** Pip: a sea otter who keeps things safe, the way otters keep a favourite stone. */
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
    'Type @ while writing to add a person or a chapter, or # to add a tag.',
    'Drag any memory onto a space in the sidebar to move it there.',
    'Come back whenever you like. Nothing here runs out.',
    'Otters keep a favourite stone tucked under one arm. I keep yours.',
    'Otters hold hands while they sleep, so they don’t drift apart. Your people are here too.',
  ];
  return (
    <section className="pal" aria-label="Pip, who looks after your memories">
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
            <ellipse cx="60" cy="113" rx="32" ry="4" fill="rgba(0,0,0,.09)" />
            <path className="tail" d="M76 104c14 5 27 1 32-10c-9 4-20 4-30 1z" fill="#6b4126" />
            <path
              d="M36 88c0-18 10-30 24-30s24 12 24 30c0 14-10 22-24 22s-24-8-24-22z"
              fill="#8b5a36"
            />
            <path
              d="M45 92c0-10 7-16 15-16s15 6 15 16c0 9-7 14-15 14s-15-5-15-14z"
              fill="#a9784f"
            />
            <ellipse cx="47" cy="109" rx="8.5" ry="4.5" fill="#6b4126" />
            <ellipse cx="73" cy="109" rx="8.5" ry="4.5" fill="#6b4126" />
            <circle cx="37" cy="40" r="4.2" fill="#6b4126" />
            <circle cx="83" cy="40" r="4.2" fill="#6b4126" />
            <ellipse cx="60" cy="46" rx="25" ry="20" fill="#8b5a36" />
            <path
              d="M37 50c2-9 11-13 23-13s21 4 23 13c-1 9-10 15-23 15s-22-6-23-15z"
              fill="#eadbc5"
            />
            <g className="eye">
              <circle cx="50" cy="46" r="2.8" fill="#2a2324" />
              <circle cx="70" cy="46" r="2.8" fill="#2a2324" />
              <circle cx="51" cy="45" r=".9" fill="#fff" />
              <circle cx="71" cy="45" r=".9" fill="#fff" />
            </g>
            <circle cx="55.6" cy="55" r="5" fill="#f7efe3" />
            <circle cx="64.4" cy="55" r="5" fill="#f7efe3" />
            <path d="M56.5 50.5h7c0 2.6-2 4-3.5 4s-3.5-1.4-3.5-4z" fill="#2a2324" />
            <path
              d="M58 59.5q2 1.6 4 0"
              stroke="#2a2324"
              strokeWidth="1.3"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M51 54.5l-11-2.5M51 57l-11 .5M69 54.5l11-2.5M69 57l11 .5"
              stroke="#b39a84"
              strokeWidth=".9"
              strokeLinecap="round"
            />
            <circle cx="43.5" cy="53" r="3" fill="#f2a1a8" opacity=".55" />
            <circle cx="76.5" cy="53" r="3" fill="#f2a1a8" opacity=".55" />
            <g className="stone">
              <ellipse cx="60" cy="82" rx="9.5" ry="7" fill="#dcd3ca" />
              <ellipse cx="57" cy="79.6" rx="3.4" ry="1.5" fill="#fff" opacity=".6" />
              <path
                d="M60 86l-2.6-2.5a1.6 1.6 0 0 1 2.6-1.9a1.6 1.6 0 0 1 2.6 1.9z"
                fill="#c2324f"
              />
            </g>
            <ellipse cx="50.5" cy="83.5" rx="5.6" ry="4.6" fill="#6b4126" />
            <ellipse cx="69.5" cy="83.5" rx="5.6" ry="4.6" fill="#6b4126" />
          </g>
        </svg>
      </button>
      <p aria-live="polite">{lines[at % lines.length]}</p>
      <button className="proof" type="button" onClick={ask}>
        <Icon name="quote" />
        <span>Hard day? Ask for proof</span>
        <Icon name="next" />
      </button>
    </section>
  );
}
