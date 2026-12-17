import { Fragment, useEffect, useRef, useState } from 'react';
import { now, useEvidence } from '../lib/context';
import {
  bucket,
  gist,
  monthYear,
  newestFirst,
  readMs,
  sizeOf,
  stamp,
  type Mem,
} from '../lib/memory';
import { useSettings } from '../lib/settings';
import { useMedia, useStill } from '../lib/useMedia';
import { Card, Photo, usePaged } from './Cards';
import { Composer } from './Composer';
import { Icon, tint } from './Icons';
import { actionRow } from './lists';
import { Empty, FilterBar, FilterButton, MonthHead } from './Page';
import { Pip } from './Pip';

const DAY = 864e5;

/* ---------- Remember this? Up to ten older memories, sliding on by themselves ---------- */
let kept: string[] | null = null; // the same ten for the whole visit
let at = 0;

const dayOfYear = (d: Date) =>
  Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / DAY);
/** Within three days of today's date, in any year. */
const nearToday = (m: Mem) => {
  const gap = Math.abs(dayOfYear(m.when) - dayOfYear(new Date()));
  return Math.min(gap, 365 - gap) <= 3;
};

/** Days from this week in past years come first; the rest are random. One memory a day. */
function tenOlder(mems: Mem[], again = false): Mem[] {
  const pool = mems.filter((m) => m.back && Date.now() - m.when.getTime() > 30 * DAY);
  // The ones already picked stay, unless they can no longer come back; new ones fill the gaps.
  const still = again ? [] : (kept ?? []).flatMap((id) => pool.find((m) => m.id === id) ?? []);
  if (still.length === 10) return still;
  const days = new Set(still.map((m) => m.day));
  const more = pool
    .map((m) => ({ m, k: Math.random() + (nearToday(m) ? 1 : 0) }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.m)
    .filter((m) => !days.has(m.day) && days.add(m.day))
    .slice(0, 10 - still.length);
  const picks = [...still, ...more];
  kept = picks.map((m) => m.id);
  if (again) at = 0;
  return picks;
}

function whyNow(m: Mem): string {
  const years = new Date().getFullYear() - m.when.getFullYear();
  if (years > 0 && nearToday(m))
    return `${years === 1 ? 'One year' : `${years} years`} ago this week`;
  return m.fav ? 'One of your favourites' : '';
}
const wordsOf = (m: Mem) => (m.type === 'quote' ? `“${m.text}”` : m.title || m.text);

function Remember({ list, again }: { list: Mem[]; again: () => void }) {
  const { space, open, pop, play, quieten } = useEvidence();
  const still = useStill();
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(at);
  const [paused, setPaused] = useState(false);
  const n = i % list.length;
  const m = list[n];
  const show = (to: number) => {
    at = (to + list.length) % list.length;
    setI(at);
  };

  // Each stays long enough to read. It holds while hovered, focused, paused or its menu is open.
  useEffect(() => {
    if (still || !m || list.length < 2) return;
    let left = readMs(m);
    const t = setInterval(() => {
      const el = ref.current;
      if (
        paused ||
        !el ||
        document.hidden ||
        el.matches(':hover') ||
        el.contains(document.activeElement) ||
        document.querySelector('.pop')
      )
        return;
      left -= 1000;
      if (left <= 0) {
        at = (n + 1) % list.length;
        setI(at);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [list.length, m, n, paused, still]);

  if (!m) return null;
  const menu = (anchor: HTMLElement) =>
    pop({
      anchor,
      id: 'remember',
      label: 'Remember this',
      header: 'This slideshow',
      rows: () => [
        actionRow('not', 'eyeoff', 'Not this one', () => quieten(m.id)),
        actionRow('others', 'shuffle', 'Pick ten others', again),
        actionRow('full', 'play', 'Watch full screen', () =>
          play({
            list: [...list.slice(n), ...list.slice(0, n)],
            end: 'That’s all of them for now.',
          }),
        ),
      ],
    });
  return (
    <section
      ref={ref}
      className={`remember${m.images.length ? ' onphoto' : ''}`}
      aria-label="Remember this?"
      aria-roledescription="slideshow"
    >
      <div className="rtop">
        Remember this?
        <span className="rcount">
          {n + 1} / {list.length}
        </span>
        <button
          className="rbtn ic"
          type="button"
          aria-haspopup="dialog"
          aria-label="More"
          onClick={(e) => menu(e.currentTarget)}
        >
          <Icon name="more" />
        </button>
      </div>
      {list.map((x, j) => {
        const [photo] = x.images;
        const why = whyNow(x);
        return (
          <div
            key={x.id}
            className={`rslide${photo ? '' : ' textonly'}${j === n ? ' on' : ''}`}
            style={tint(space(x.space)?.c)}
            aria-hidden={j !== n}
          >
            {photo && <Photo im={photo} alt="" />}
            <div className="rbody">
              <span className={`serif ${sizeOf(wordsOf(x))}`}>{wordsOf(x)}</span>
              {x.from && <small>— {x.from}</small>}
              <small>
                {why && (
                  <>
                    {why}
                    <br />
                  </>
                )}
                {stamp(x)}
              </small>
            </div>
          </div>
        );
      })}
      <div className="rctrl">
        <button className="rbtn" type="button" onClick={() => open({ kind: 'read', id: m.id })}>
          Open
        </button>
        <span className="grow" />
        {list.length > 1 && (
          <>
            <button
              className="rbtn ic"
              type="button"
              aria-label="Previous"
              onClick={() => show(n - 1)}
            >
              <Icon name="prev" />
            </button>
            <button
              className="rbtn ic"
              type="button"
              aria-label={paused ? 'Play' : 'Pause'}
              onClick={() => setPaused(!paused)}
            >
              <Icon name={paused ? 'play' : 'pause'} />
            </button>
            <button className="rbtn ic" type="button" aria-label="Next" onClick={() => show(n + 1)}>
              <Icon name="next" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/** Phone: the slideshow becomes one real memory to open, with the way in for hard days under it. */
function Doors({ list }: { list: Mem[] }) {
  const { space, play, ask } = useEvidence();
  const [m] = list;
  const photo = m?.images[0];
  return (
    <div className="doors">
      {m && (
        <button
          className="door"
          type="button"
          style={tint(space(m.space)?.c)}
          onClick={() => play({ list, end: 'That’s all of them for now.' })}
        >
          <span className="th">
            {photo ? <Photo im={photo} alt="" /> : <span aria-hidden="true">“</span>}
          </span>
          <span>
            <small>{whyNow(m) || monthYear(m.when)}</small>
            <b>{gist(m)}</b>
          </span>
          <Icon name="next" />
        </button>
      )}
      <button className="door quietdoor" type="button" onClick={ask}>
        <Icon name="quote" />
        <span>Hard day? Ask for proof</span>
        <Icon name="next" />
      </button>
    </div>
  );
}

export function Home() {
  const { mems, filtered } = useEvidence();
  const { moments } = useSettings();
  const phone = useMedia('(max-width:900px)');
  const [, redraw] = useState(0);
  const older = moments ? tenOlder(mems) : [];
  const { page, end } = usePaged('home', filtered(mems).sort(newestFirst));
  const heads = page.map((m) => bucket(m.when));
  return (
    <div className="page">
      <div className="grid-home">
        <div className="feed">
          <h1 className="sr">Home</h1>
          <Composer />
          {phone && <Doors list={older} />}
          <div className="tbar">
            <FilterButton />
          </div>
          <FilterBar />
          <div id="feed">
            {page.map((m, i) => (
              <Fragment key={m.id}>
                {heads[i] !== heads[i - 1] && (
                  <h2 className="day">
                    <MonthHead>{heads[i] ?? ''}</MonthHead>
                  </h2>
                )}
                <Card m={m} />
              </Fragment>
            ))}
            {!page.length && <Empty>Post something above. One line is enough.</Empty>}
            {end}
          </div>
        </div>
        {!phone && (
          <aside className="rail" aria-label="Look back">
            {older.length > 0 && (
              <Remember
                key={older[0]?.id}
                list={older}
                again={() => {
                  tenOlder(now().mems, true);
                  redraw((x) => x + 1);
                }}
              />
            )}
            <Pip />
          </aside>
        )}
      </div>
    </div>
  );
}
