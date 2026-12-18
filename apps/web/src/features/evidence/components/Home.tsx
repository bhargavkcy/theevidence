import { Fragment, useEffect, useRef, useState } from 'react';
import { now, useEvidence } from '../lib/context';
import {
  bucket,
  gist,
  heldWeeks,
  inEvent,
  dateOf,
  newestFirst,
  sizeOf,
  stamp,
  weekKey,
  type Mem,
} from '../lib/memory';
import { useRemember, useSettings } from '../lib/settings';
import { useMedia, useStill } from '../lib/useMedia';
import { Card, Photo, usePaged } from './Cards';
import { Composer } from './Composer';
import { Icon, tint } from './Icons';
import { actionRow } from './lists';
import { Empty, FilterBar, FilterButton, MonthHead } from './Page';
import { Pip } from './Pip';

const DAY = 864e5;
/** Each Remember this? slide stays this long (3 seconds), then the next slides in. */
const SLIDE_MS = 3000;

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
  const held = heldWeeks(mems);
  const pool = mems.filter(
    (m) => m.back && Date.now() - m.when.getTime() > 30 * DAY && !held.has(weekKey(m.when)),
  );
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
  const { space, open, pop, play, quieten, quietenAll, event } = useEvidence();
  const still = useStill();
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(at);
  const [paused, setPaused] = useState(false);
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
  // Each stays 3 seconds. It holds while hovered, focused, paused or its menu is open.
  useEffect(() => {
    if (still || !shown || list.length < 2) return;
    let left = SLIDE_MS;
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
        setOut(n);
        at = (n + 1) % list.length;
        setI(at);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [list.length, shown, n, paused, still]);

  if (!m) return null;
  const menu = (anchor: HTMLElement) =>
    pop({
      anchor,
      id: 'remember',
      label: 'Remember this',
      header: 'This slideshow',
      rows: () => [
        actionRow('not', 'eyeoff', 'Not this one', () => quieten(m.id)),
        ...m.people.slice(0, 1).map((p) =>
          actionRow('notwho', 'person', `Not memories with ${p}`, () =>
            quietenAll(
              now()
                .mems.filter((x) => x.people.includes(p))
                .map((x) => x.id),
              `with ${p}`,
            ),
          ),
        ),
        ...[event(m.ev)].flatMap((e) =>
          e
            ? [
                actionRow('notev', 'chapter', `Not from ${e.name}`, () =>
                  quietenAll(
                    now()
                      .mems.filter((x) => inEvent(x, e))
                      .map((x) => x.id),
                    `from ${e.name}`,
                  ),
                ),
              ]
            : [],
        ),
        actionRow('others', 'shuffle', 'Pick ten others', again),
        actionRow('full', 'play', 'Play them all', () =>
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

/** The way in for a hard day, when Pip isn't there to offer it. */
function ProofDoor() {
  const { ask } = useEvidence();
  return (
    <button className="door quietdoor" type="button" onClick={ask}>
      <Icon name="quote" />
      <span>Hard day? Ask for proof</span>
      <Icon name="next" />
    </button>
  );
}

/** Phone: the slideshow becomes one real memory to open, with the way in for hard days under it.
 *  The arrow shows the next memory; the rest of the card opens the slideshow from this one. */
function Doors({ list }: { list: Mem[] }) {
  const { space, play } = useEvidence();
  const [n, setN] = useState(0);
  if (!list.length) return null; // "Remember this?" is off: the hard-day door goes with it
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
      <ProofDoor />
    </div>
  );
}

export function Home() {
  const { mems, filtered } = useEvidence();
  const { pip } = useSettings();
  const moments = useRemember();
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
          <div className="postbar">
            <Composer />
          </div>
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
            {pip ? <Pip /> : moments && <ProofDoor />}
          </aside>
        )}
      </div>
    </div>
  );
}
