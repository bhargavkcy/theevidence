import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useEvidence, type Playlist } from '../lib/context';
import { fullStamp, gist, readMs, sizeOf, type Mem } from '../lib/memory';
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
  const { change, space, share } = useEvidence();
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
    void change(x.id, { quiet: true });
    const rest = list.filter((y) => y !== x);
    if (rest.length) setList(rest);
    else close();
  };

  return (
    <Full
      label={calm ? 'Your proof' : 'Moments'}
      c={m ? space(m.space)?.color : 'kw'}
      paper={calm}
      close={close}
    >
      <div className="ctop">
        <div className="progress" aria-hidden="true">
          {list.map((x, i) => (
            <i key={x.id} className={i < at ? 'done' : i === at ? 'at' : ''}>
              {i === at && !calm && <b key={at} ref={bar} />}
            </i>
          ))}
        </div>
        {m && (
          <button className="ghostbtn" type="button" onClick={() => skip(m)}>
            Not this one
          </button>
        )}
        {m && (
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
      <div className="slide in" key={m?.id ?? 'end'} aria-live="polite">
        {m ? (
          <Slide m={m} whole={calm} />
        ) : (
          <div>
            <p>{show.end}</p>
            {show.sub && <small style={{ fontSize: 17 }}>{show.sub}</small>}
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
        {done && (
          <button
            className="cbtn"
            type="button"
            onClick={() => {
              setAt(0);
              setPaused(still);
            }}
          >
            {calm ? 'Read them again' : 'Watch again'}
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
              'I’m ready to go back'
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
        <small>{fullStamp(m)}</small>
      </div>
    </>
  );
}

/* ---------- Proof: for a hard day. She says what she needs to hear, and her own words answer. ---------- */
const tagged = (m: Mem, ...t: string[]) => t.some((x) => m.tags.includes(x));
const NEEDS: { t: string; end: string; pick: (m: Mem) => boolean }[] = [
  {
    t: 'That I’m good at what I do',
    end: 'You did all of this.',
    pick: (m) =>
      m.space === 'wins' || m.type === 'win' || (m.type === 'quote' && tagged(m, 'Work')),
  },
  {
    t: 'That I’m loved',
    end: 'They meant every word.',
    pick: (m) =>
      (m.type === 'quote' && !tagged(m, 'Work')) || m.type === 'person' || m.space === 'loved',
  },
  {
    t: 'That I’ve been brave before',
    end: 'You’ve done hard things before.',
    pick: (m) =>
      m.space === 'through' ||
      tagged(m, 'Courage', 'Health', 'I tried anyway') ||
      (m.type === 'quote' && /brave|proud|strong|handling/i.test(m.text)),
  },
  {
    t: 'Something small and good',
    end: 'Small, and real.',
    pick: (m) => m.space === 'joys',
  },
];

export function AskProof({ close }: { close: () => void }) {
  const { mems, play, talk } = useEvidence();
  const [none, setNone] = useState(false);
  const answer = ({ pick, end }: (typeof NEEDS)[number]) => {
    const [best, ...rest] = mems
      .filter((m) => m.back && pick(m))
      .map((m) => ({ m, k: Math.random() + (m.fav ? 0.6 : 0) }))
      .sort((a, b) => b.k - a.k)
      .slice(0, 5)
      .map((x) => x.m);
    if (!best) return setNone(true);
    play({
      list: [...rest, best], // the strongest one comes last
      calm: true,
      end,
      // Fewer than five is never her fault, and never an empty screen.
      sub:
        rest.length < 4
          ? 'Every time someone says it, keep it here. It’ll be waiting next time.'
          : 'You kept the evidence. It’s here whenever you need it.',
    });
  };
  return (
    <Full label="What do you need to hear?" c="kw" paper close={close}>
      <div className="ctop">
        <span style={{ flex: 1 }} />
        <CloseButton close={close} />
      </div>
      <div className="ask">
        <h1 tabIndex={-1} data-first="">
          What do you need to hear?
        </h1>
        <p role="status">
          {none
            ? 'Nothing kept for that one yet. When it happens, keep it here. Try another for now.'
            : 'Five things you kept, just as you kept them. Take as long as you like.'}
        </p>
        {NEEDS.map((n) => (
          <button className="need" type="button" key={n.t} onClick={() => answer(n)}>
            {n.t}
            <Icon name="next" />
          </button>
        ))}
      </div>
      <div className="cctrl">
        <button className="talk" type="button" onClick={talk}>
          More than a hard day? Talk to someone
        </button>
      </div>
    </Full>
  );
}

/* ---------- A moral floor, not a feature: real people to call. ---------- */
type Line = { name: string; about: string; show: string; href: string };
const LINES: Line[] = [
  {
    name: 'Tele-MANAS',
    about: 'India. Free, 24/7, many languages',
    show: '14416',
    href: 'tel:14416',
  },
  {
    name: 'iCall (TISS)',
    about: 'India. Mon–Sat, 8am–10pm',
    show: '9152987821',
    href: 'tel:9152987821',
  },
  {
    name: '988 Suicide & Crisis Lifeline',
    about: 'United States. 24/7, call or text',
    show: '988',
    href: 'tel:988',
  },
  {
    name: 'Samaritans',
    about: 'UK & Ireland. Free, 24/7',
    show: '116 123',
    href: 'tel:116123',
  },
  {
    name: 'Find a Helpline',
    about: 'Anywhere else. Free, confidential lines',
    show: 'Open',
    href: 'https://findahelpline.com',
  },
];
const SAFETY: Line[] = [
  { name: 'Women Helpline', about: 'India. 24/7', show: '181', href: 'tel:181' },
  { name: 'Emergency', about: 'India. Police or ambulance', show: '112', href: 'tel:112' },
  {
    name: 'Domestic Violence Hotline',
    about: 'United States. Or text START to 88788',
    show: '1-800-799-7233',
    href: 'tel:18007997233',
  },
  {
    name: 'National Domestic Abuse Helpline',
    about: 'UK. Free, 24/7',
    show: '0808 2000 247',
    href: 'tel:08082000247',
  },
];
const Lines = ({ list }: { list: Line[] }) => (
  <ul className="lines">
    {list.map((l) => (
      <li key={l.name}>
        <span>
          {l.name}
          <small>{l.about}</small>
        </span>
        <a
          href={l.href}
          {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
        >
          {l.show}
        </a>
      </li>
    ))}
  </ul>
);

export function Talk({ close }: { close: () => void }) {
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
        <p>
          If you’re thinking about ending your life, or just can’t carry today, please talk to
          someone. If you’re in immediate danger, call your local emergency number.
        </p>
        <Lines list={LINES} />
        <h2>If you feel unsafe with someone you love</h2>
        <p>
          Fights are normal. Fear isn’t. Good memories never mean you have to stay somewhere that
          hurts you. These lines are for anyone.
        </p>
        <Lines list={SAFETY} />
      </div>
      <div className="cctrl" />
    </Full>
  );
}
