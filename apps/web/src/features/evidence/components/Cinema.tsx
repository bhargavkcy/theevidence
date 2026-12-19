import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useEvidence, type Playlist } from '../lib/context';
import { dayStamp, gist, proofPicks, readMs, sizeOf, type Mem } from '../lib/memory';
import { useStill } from '../lib/useMedia';
import { Photo } from './Cards';
import { Icon, tint } from './Icons';

/** Full screen: focus moves in when it opens, Esc leaves, and focus goes back where it was. */
function Full({
  label,
  c,
  paper = false,
  close,
  children,
}: {
  label: string;
  c: string | undefined;
  paper?: boolean;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const from = document.activeElement;
    ref.current?.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true });
    return () => {
      // The page behind is inert until this screen has gone.
      requestAnimationFrame(() => {
        if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
      });
    };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [close]);
  const screen = (
    <div
      ref={ref}
      className={`cinema${paper ? ' paper' : ''}`}
      style={tint(c)}
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      {children}
    </div>
  );
  // On a computer, playing is a large window over the dimmed page; a click on the dim closes it.
  return paper ? (
    screen
  ) : (
    <div className="cinescrim" onClick={(e) => e.target === e.currentTarget && close()}>
      {screen}
    </div>
  );
}

const CloseButton = ({ close }: { close: () => void }) => (
  <button className="cbtn" type="button" aria-label="Close" onClick={close}>
    <Icon name="close" />
  </button>
);

/** Weeks play on a timer in the dark; proof is read on warm paper at her own pace. */
export function Player({ show, close }: { show: Playlist; close: () => void }) {
  const { quieten, space, share, talk } = useEvidence();
  const still = useStill();
  const [list, setList] = useState(show.list);
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(still);
  const bar = useRef<HTMLElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const calm = !!show.calm;
  const done = at >= list.length;
  const m = list[at];

  const move = (n: number) => setAt((i) => Math.min(list.length, Math.max(0, i + n)));
  const spent = useRef(0);
  useEffect(() => {
    spent.current = 0;
  }, [at, list]);
  useEffect(() => {
    if (calm || paused || !m) return;
    let last = performance.now();
    let raf = 0;
    const long = readMs(m);
    const step = (t: number) => {
      spent.current += t - last;
      last = t;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, spent.current / long)})`;
      if (spent.current >= long) setAt((i) => i + 1);
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [calm, paused, m]);
  useEffect(() => {
    if (calm) return;
    const hide = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, [calm]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setAt((i) => Math.min(list.length, i + 1));
      else if (e.key === 'ArrowLeft') setAt((i) => Math.max(0, i - 1));
      else if (e.key === ' ' && !calm && !(e.target as Element).closest('button')) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [calm, list.length]);
  // The last button she used disappears on the closing line; keep the keyboard on the main one.
  useEffect(() => {
    if (done) main.current?.focus({ preventScroll: true });
  }, [done]);

  const skip = (x: Mem) => {
    quieten(x.id); // says so, with Undo
    const rest = list.filter((y) => y !== x);
    if (rest.length) setList(rest);
    else close();
  };

  return (
    <Full
      label={calm ? 'What you have kept' : 'Moments'}
      c={m ? space(m.space)?.color : 'kw'}
      paper={calm}
      close={close}
    >
      <div className="ctop">
        {calm ? (
          <span className="progress" />
        ) : (
          <div className="progress" aria-hidden="true">
            {list.map((x, i) => (
              <i key={x.id} className={i < at ? 'done' : i === at ? 'at' : ''}>
                {i === at && <b key={at} ref={bar} />}
              </i>
            ))}
          </div>
        )}
        {m && (
          <button className="ghostbtn" type="button" onClick={() => skip(m)}>
            Not this one
          </button>
        )}
        {m && !calm && (
          <button
            className="cbtn"
            type="button"
            aria-label="Share"
            title="Share"
            onClick={() => {
              setPaused(true); // she can press Play again when she is back
              share(m.id);
            }}
          >
            <Icon name="share" />
          </button>
        )}
        <CloseButton close={close} />
      </div>
      <div
        className={`slide in${m?.images.length ? ' withphoto' : ''}`}
        key={m?.id ?? 'end'}
        aria-live="polite"
      >
        {m ? (
          <Slide m={m} whole={calm} />
        ) : (
          <div>
            <p>{show.end}</p>
          </div>
        )}
      </div>
      <div className="cctrl">
        {!done && (
          <button
            className="cbtn"
            type="button"
            aria-label="Previous"
            disabled={!at}
            onClick={() => move(-1)}
          >
            <Icon name="prev" />
          </button>
        )}
        {done && !calm && (
          <button
            className="cbtn"
            type="button"
            onClick={() => {
              setAt(0);
              setPaused(still);
            }}
          >
            Watch again
          </button>
        )}
        <button
          ref={main}
          className="cbtn main"
          type="button"
          data-first=""
          onClick={done ? close : calm ? () => move(1) : () => setPaused(!paused)}
        >
          {done ? (
            calm ? (
              'Back to Home'
            ) : (
              'Done'
            )
          ) : calm ? (
            <>
              Next
              <Icon name="next" />
            </>
          ) : (
            <>
              <Icon name={paused ? 'play' : 'pause'} />
              {paused ? 'Play' : 'Pause'}
            </>
          )}
        </button>
        {!done && !calm && (
          <button className="cbtn" type="button" aria-label="Next" onClick={() => move(1)}>
            <Icon name="next" />
          </button>
        )}
        {/* A way out and a way to a person, on every page of it. */}
        {calm && (
          <div className="ways">
            {!done && (
              <button className="talk" type="button" onClick={close}>
                That’s enough for now
              </button>
            )}
            <button className="talk" type="button" onClick={talk}>
              Talk to someone
            </button>
          </div>
        )}
      </div>
    </Full>
  );
}

function Slide({ m, whole }: { m: Mem; whole: boolean }) {
  const text =
    m.type === 'quote'
      ? `“${m.text}”`
      : [m.title, m.text].filter(Boolean).join(/[.!?]$/.test(m.title) ? ' ' : '. ');
  // A timed slide shows only what can be read before it moves on.
  const words = whole || text.length <= 280 ? text : `${text.slice(0, 280).replace(/\s\S*$/, '')}…`;
  const [photo] = m.images;
  return (
    <>
      {photo && <Photo im={photo} alt={gist(m)} full />}
      <div>
        {words && <p className={sizeOf(text)}>{words}</p>}
        {(m.from || m.met) && <span className="who">{m.from || m.met}</span>}
        <small>{dayStamp(m)}</small>
      </div>
    </>
  );
}

/* ---------- A hard day: a few of her own good things, one at a time, with a way out on each. ---------- */
/** What it has shown since the app opened, so it comes back to the same ones last. */
const shownLately = new Set<string>();

export function AskProof({ close }: { close: () => void }) {
  const { mems, play, talk, go } = useEvidence();
  const picks = (from = proofPicks(mems, shownLately)) => {
    from.forEach((m) => shownLately.add(m.id));
    play({ list: from, calm: true, end: 'That’s all for now. They’re here when you want them.' });
  };
  const mine = mems.filter((m) => !m.sample);
  const some = mine.some((m) => m.back);
  const examples = mems.filter((m) => m.sample && m.back);
  return (
    <Full label="Something good" c="kw" paper close={close}>
      <div className="ctop">
        <span style={{ flex: 1 }} />
        <CloseButton close={close} />
      </div>
      <div className="ask">
        <h1 tabIndex={-1} data-first="">
          {some
            ? 'Would something good help right now?'
            : mine.length
              ? 'Nothing to show right now, and that’s all right.'
              : 'Nothing kept here yet, and that’s all right.'}
        </h1>
        <p>
          {some
            ? 'These are things you kept, one at a time. Stop whenever you like.'
            : 'You can add one small good thing now, or just talk to someone.'}
        </p>
        <div className="askways">
          {some ? (
            <button className="btn primary big" type="button" onClick={() => picks()}>
              Show me something good
            </button>
          ) : (
            <button
              className="btn primary big"
              type="button"
              onClick={() => {
                close();
                go('post');
              }}
            >
              Add one small good thing
            </button>
          )}
          <button className="btn ghost big" type="button" onClick={talk}>
            Talk to someone
          </button>
        </div>
        {!some && examples.length > 0 && (
          <button
            className="talk"
            type="button"
            onClick={() => picks([...examples].sort(() => Math.random() - 0.5).slice(0, 5))}
          >
            See how it looks, with the examples
          </button>
        )}
      </div>
      <div className="cctrl" />
    </Full>
  );
}

/* ---------- A moral floor, not a feature: real people to call. ---------- */
type Country = 'India' | 'United States' | 'UK and Ireland';
interface Line {
  name: string;
  about: string;
  /** Each way to reach it: what it says, and where it goes. */
  ways: [string, string][];
}
const call = (n: string): [string, string] => [`Call ${n}`, `tel:${n.replace(/\D/g, '')}`];
/** Numbers and hours were checked against official pages on this day. */
const CHECKED = '19 Dec 2026';
/** Open day and night comes first. */
const LINES: Record<Country, Line[]> = {
  India: [
    { name: 'Tele-MANAS', about: 'Free, day and night, many languages', ways: [call('14416')] },
    { name: 'iCall (TISS)', about: 'Mon to Sat, 10 AM to 8 PM', ways: [call('9152987821')] },
  ],
  'United States': [
    {
      name: '988 Suicide & Crisis Lifeline',
      about: 'Free, day and night',
      ways: [call('988'), ['Text 988', 'sms:988']],
    },
  ],
  'UK and Ireland': [{ name: 'Samaritans', about: 'Free, day and night', ways: [call('116 123')] }],
};
const SAFETY: Record<Country, Line[]> = {
  India: [{ name: 'Women Helpline', about: 'Day and night', ways: [call('181')] }],
  'United States': [
    {
      name: 'Domestic Violence Hotline',
      about: 'Day and night. To text, send START',
      ways: [call('1-800-799-7233'), ['Text 88788', 'sms:88788']],
    },
  ],
  'UK and Ireland': [
    {
      name: 'National Domestic Abuse Helpline',
      about: 'UK. Free, day and night',
      ways: [call('0808 2000 247')],
    },
  ],
};
const ANYWHERE: Line = {
  name: 'Find a Helpline',
  about: 'Free, private lines in other countries',
  ways: [['Open the list', 'https://findahelpline.com']],
};

/** Where she probably is, from the clock first: many phones in India are set to US English. */
function whereabouts(): { country: Country | null; emergency: string | null } {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (/^Asia\/(Kolkata|Calcutta)$/.test(zone)) return { country: 'India', emergency: '112' };
  if (zone === 'Europe/London') return { country: 'UK and Ireland', emergency: '999' };
  if (zone === 'Europe/Dublin') return { country: 'UK and Ireland', emergency: '112' };
  // shortcut: a zone in the Americas with US English counts as the US; ask if people correct it.
  if (/^(America|US)\/|^Pacific\/Honolulu$/.test(zone) && navigator.language === 'en-US')
    return { country: 'United States', emergency: '911' };
  return { country: null, emergency: null };
}

const Lines = ({ list }: { list: Line[] }) => (
  <ul className="lines">
    {list.map((l) => (
      <li key={l.name}>
        <span>
          {l.name}
          <small>{l.about}</small>
        </span>
        {l.ways.map(([label, href], i) => (
          <a
            key={href}
            // The first one covers the whole row, so there is no small number to hit.
            className={`btn ${i ? 'ghost' : 'primary'}${l.ways.length === 1 ? ' whole' : ''}`}
            href={href}
            aria-label={`${label}, ${l.name}`}
            {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
          >
            {label}
          </a>
        ))}
      </li>
    ))}
  </ul>
);

export function Talk({ close }: { close: () => void }) {
  const { country, emergency } = whereabouts();
  const rest = (Object.keys(LINES) as Country[]).filter((c) => c !== country);
  const near = country ? [country] : [];
  const byCountry = (all: Record<Country, Line[]>, list: Country[]) =>
    list.map((c) => (
      <div key={c}>
        <h3>{c}</h3>
        <Lines list={all[c]} />
      </div>
    ));
  return (
    <Full label="Talk to someone" c="little" paper close={close}>
      <div className="ctop">
        <span style={{ flex: 1 }} />
        <CloseButton close={close} />
      </div>
      <div className="ask">
        <h1 tabIndex={-1} data-first="">
          You don’t have to carry it alone.
        </h1>
        {emergency ? (
          <a className="btn danger big sos" href={`tel:${emergency}`}>
            In danger now? Call {emergency}
          </a>
        ) : (
          <p>
            <b>In danger now?</b> Call your local emergency number.
          </p>
        )}
        <p>
          If you’re thinking about ending your life, or just can’t carry today, please talk to
          someone. You don’t need to know what to say.
        </p>
        {byCountry(LINES, near)}
        <h2>If you feel unsafe with someone you love</h2>
        <p>
          Fights are normal. Fear isn’t. Good memories never mean you have to stay somewhere that
          hurts you. These lines are for anyone.
        </p>
        {byCountry(SAFETY, near)}
        <h2>{country ? 'Other countries' : 'By country'}</h2>
        {rest.map((c) => (
          <div key={c}>
            <h3>{c}</h3>
            <Lines list={[...LINES[c], ...SAFETY[c]]} />
          </div>
        ))}
        <Lines list={[ANYWHERE]} />
        <p className="helper">Numbers and hours last checked {CHECKED}.</p>
      </div>
      <div className="cctrl" />
    </Full>
  );
}
