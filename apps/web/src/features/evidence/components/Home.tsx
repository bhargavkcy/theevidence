import { Fragment, useEffect, useRef, useState } from 'react';
import { useEvidence } from '../lib/context';
import {
  bucket,
  gist,
  heldWeeks,
  daily,
  dateOf,
  newestFirst,
  readMs,
  sizeOf,
  stamp,
  weekKey,
  type Mem,
} from '../lib/memory';
import { useRemember, useSettings } from '../lib/settings';
import { useMedia } from '../lib/useMedia';
import { Card, Photo, usePaged } from './Cards';
import { Composer } from './Composer';
import { Icon, tint } from './Icons';
import { actionRow } from './lists';
import { Empty, FilterBar, FilterButton, MonthHead } from './Page';
import { Pip } from './Pip';

const DAY = 864e5;

/* ---------- Remember this? Up to ten older memories. Still until she presses Play ---------- */
let kept: string[] | null = null; // the same ten for the whole visit
let at = 0;

const dayOfYear = (d: Date) =>
  Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / DAY);
/** Within three days of today's date, in any year. */
const nearToday = (m: Mem) => {
  const gap = Math.abs(dayOfYear(m.when) - dayOfYear(new Date()));
  return Math.min(gap, 365 - gap) <= 3;
};

/** Days from this week in past years come first; the rest are shuffled once a day. One memory a day. */
function tenOlder(mems: Mem[]): Mem[] {
  const held = heldWeeks(mems);
  const pool = mems.filter(
    (m) => m.back && Date.now() - m.when.getTime() > 30 * DAY && !held.has(weekKey(m.when)),
  );
  // The ones already picked stay, unless they can no longer come back; new ones fill the gaps.
  const still = (kept ?? []).flatMap((id) => pool.find((m) => m.id === id) ?? []);
  if (still.length === 10) return still;
  const days = new Set(still.map((m) => m.day));
  const more = pool
    .map((m) => ({ m, k: daily(m.id) + (nearToday(m) ? 1 : 0) }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.m)
    .filter((m) => !days.has(m.day) && days.add(m.day))
    .slice(0, 10 - still.length);
  const picks = [...still, ...more];
  kept = picks.map((m) => m.id);
  return picks;
}

function whyNow(m: Mem): string {
  const years = new Date().getFullYear() - m.when.getFullYear();
  if (years > 0 && nearToday(m))
    return `${years === 1 ? 'One year' : `${years} years`} ago this week`;
  return m.fav ? 'One of your favourites' : '';
}
const wordsOf = (m: Mem) => (m.type === 'quote' ? `“${m.text}”` : m.title || m.text);

function Remember({ list }: { list: Mem[] }) {
  const { space, open, pop, quieten, silence, event } = useEvidence();
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(at);
  const [paused, setPaused] = useState(true);
  const [out, setOut] = useState<number | null>(null); // the one sliding away
  const n = i % list.length;
  const m = list[n];
  const show = (to: number) => {
    setOut(n);
    at = (to + list.length) % list.length;
    setI(at);
  };

  // By id: the list is rebuilt on every redraw, and that mustn't restart the count.
  const shown = m?.id;
  const long = m ? readMs(m) : 0;
  // Each stays long enough to read. It holds while hovered, focused, paused or its menu is open.
  useEffect(() => {
    if (paused || !shown || list.length < 2) return;
    let left = long;
    const t = setInterval(() => {
      const el = ref.current;
      if (
        !el ||
        document.hidden ||
        el.matches(':hover') ||
        el.contains(document.activeElement) ||
        document.querySelector('.pop')
      )
        return;
      left -= 1000;
      if (left <= 0) {
        setOut(n);
        at = (n + 1) % list.length;
        setI(at);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [list.length, shown, n, paused, long]);

  if (!m) return null;
  const menu = (anchor: HTMLElement) =>
    pop({
      anchor,
      id: 'remember',
      label: 'Remember this',
      header: list.length > 1 ? 'This slideshow' : 'This memory',
      rows: () => [
        actionRow('not', 'eyeoff', 'Not this one', () => quieten(m.id)),
        ...m.people
          .slice(0, 1)
          .map((p) =>
            actionRow('notwho', 'person', `Don’t bring back ${p}`, () =>
              silence('people', p, true),
            ),
          ),
        ...[event(m.ev)].flatMap((e) =>
          e
            ? [
                actionRow('notev', 'chapter', `Don’t bring back ${e.name}`, () =>
                  silence('events', e.id, true),
                ),
              ]
            : [],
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
        {list.length > 1 && (
          <span className="rcount">
            {n + 1} / {list.length}
          </span>
        )}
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
            className={`rslide${photo ? '' : ' textonly'}${j === n ? ' on' : j === out ? ' out' : ''}`}
            style={tint(space(x.space)?.color)}
            aria-hidden={j !== n}
          >
            {photo && (
              <>
                <span className="rblur">
                  <Photo im={photo} alt="" />
                </span>
                <span className="rpic">
                  <Photo im={photo} alt="" />
                </span>
              </>
            )}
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
        <small className="rnote">New ones each day</small>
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

/** The way in for a hard day. No switch hides it: it belongs to nothing else on the page. */
export function ProofDoor() {
  const { ask } = useEvidence();
  return (
    <button className="door quietdoor" type="button" onClick={ask}>
      <Icon name="proof" />
      <span>Hard day? See what you have kept</span>
      <Icon name="next" />
    </button>
  );
}

/** Phone: the slideshow becomes one real memory to open.
 *  The arrow shows the next memory; the rest of the card opens the slideshow from this one. */
function Doors({ list }: { list: Mem[] }) {
  const { space, play } = useEvidence();
  const [n, setN] = useState(0);
  if (!list.length) return null;
  const at = n % list.length;
  const m = list[at] as Mem;
  const photo = m.images[0];
  return (
    <div className="doors">
      <div className="door" style={tint(space(m.space)?.color)}>
        <button
          className="dopen"
          type="button"
          onClick={() =>
            play({
              list: [...list.slice(at), ...list.slice(0, at)],
              end: 'That’s all of them for now.',
            })
          }
        >
          <span className="th">
            {photo ? <Photo im={photo} alt="" /> : <span aria-hidden="true">“</span>}
          </span>
          <span>
            <small>{whyNow(m) || dateOf(m.when)}</small>
            <b>{gist(m)}</b>
          </span>
        </button>
        {list.length > 1 && (
          <button
            className="dnext"
            type="button"
            aria-label="Next memory"
            onClick={() => setN(at + 1)}
          >
            <Icon name="next" />
          </button>
        )}
      </div>
    </div>
  );
}

export function Home() {
  const { mems, filtered, pop } = useEvidence();
  const { pip } = useSettings();
  const moments = useRemember();
  const phone = useMedia('(max-width:900px)');
  const older = moments ? tenOlder(mems) : [];
  const all = filtered(mems).sort(newestFirst);
  const { page, end, reach } = usePaged('home', all);
  const heads = all.map((m) => bucket(m.when));
  const months = [...new Set(heads)];
  const jump = (anchor: HTMLElement) =>
    pop({
      anchor,
      id: 'months',
      label: 'Go to a month',
      rows: () =>
        months.map((h) => ({
          key: h,
          node: h,
          run: () => {
            reach(heads.indexOf(h) + 1);
            // After the cards down to it are on the page.
            setTimeout(() => {
              const el = document.getElementById(`head ${h}`);
              el?.scrollIntoView({ block: 'start', behavior: 'instant' });
              el?.focus({ preventScroll: true });
            }, 60);
          },
        })),
    });
  return (
    <div className="page">
      <div className="grid-home">
        <div className="feed">
          <h1 className="sr">Home</h1>
          <div className="postbar">
            <Composer />
          </div>
          {phone && mems.length > 0 && <ProofDoor />}
          {phone && <Doors list={older} />}
          <div className="tbar">
            {months.length > 2 && (
              <button
                className="fbtn"
                type="button"
                aria-haspopup="listbox"
                onClick={(e) => jump(e.currentTarget)}
              >
                <Icon name="goto" />
                Go to
              </button>
            )}
            <FilterButton />
          </div>
          <FilterBar />
          <div id="feed">
            {page.map((m, i) => (
              <Fragment key={m.id}>
                {heads[i] !== heads[i - 1] && (
                  <h2 className="day" id={`head ${heads[i]}`} tabIndex={-1}>
                    <MonthHead>{heads[i] ?? ''}</MonthHead>
                  </h2>
                )}
                <Card m={m} />
              </Fragment>
            ))}
            {!page.length && <Empty>Write one line above. It’s enough.</Empty>}
            {end}
          </div>
        </div>
        {!phone && (
          <aside className="rail" aria-label="Look back">
            {older.length > 0 && <Remember key={older[0]?.id} list={older} />}
            {pip ? <Pip /> : mems.length > 0 && <ProofDoor />}
          </aside>
        )}
      </div>
    </div>
  );
}
