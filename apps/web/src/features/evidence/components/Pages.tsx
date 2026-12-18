import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useEvidence } from '../lib/context';
import {
  addDays,
  gist,
  matches,
  mondayOf,
  monthLong,
  monthYear,
  newestFirst,
  plainQuery,
  range,
  sizeOf,
  stamp,
  topTags,
  byUse,
  weekKey,
  type Mem,
  type Space,
} from '../lib/memory';
import { Card, Photo, ratioOf, usePaged, Wall } from './Cards';
import { Composer, setKind } from './Composer';
import { Dot, Icon, tint } from './Icons';
import { Empty, FilterBar, FilterButton, MonthHead, PageHead } from './Page';

/* ---------- Post ---------- */
export function PostPage({
  done,
  setDone,
}: {
  done: string | null;
  setDone: (id: string | null) => void;
}) {
  const { mem } = useEvidence();
  const m = done ? mem(done) : undefined;
  if (m) return <Receipt key={m.id} m={m} again={() => setDone(null)} />;
  const start = (kind: 'quote' | 'win' | 'person') => {
    setKind(kind);
    document.querySelector<HTMLElement>('.postpage textarea')?.focus();
  };
  return (
    <div className="postpage">
      <h1>What’s worth keeping today?</h1>
      <p className="sub">Say it before it fades. Only you will ever see it.</p>
      <Composer onPosted={setDone} />
      <p className="starters">
        {/* each choice keeps its comma or full stop, so a wrap never strands one on its own line */}
        Or start with{' '}
        <span>
          <button type="button" onClick={() => start('quote')}>
            something someone said
          </button>
          ,
        </span>{' '}
        <span>
          <button type="button" onClick={() => start('win')}>
            something you did
          </button>
          ,
        </span>{' '}
        or{' '}
        <span>
          <button type="button" onClick={() => start('person')}>
            someone who matters
          </button>
          .
        </span>
      </p>
    </div>
  );
}

/** An older memory this one sits beside. Shown only when she asks: a hard day should never bring
 *  up a cheerful one uninvited. */
function besideIt(m: Mem, mems: Mem[]): Mem | undefined {
  const shared = (a: string[], b: string[]) => a.filter((x) => b.includes(x)).length;
  const score = (x: Mem) =>
    shared(m.people, x.people) * 2 +
    shared(m.tags, x.tags) * 2 +
    (m.ev && m.ev === x.ev ? 3 : 0) +
    (m.space && m.space === x.space ? 1 : 0);
  return mems
    .filter(
      (x) => x.back && x.id !== m.id && Date.now() - x.when.getTime() > 14 * 864e5 && score(x),
    )
    .sort((a, b) => score(b) - score(a) || Number(b.fav) - Number(a.fav))[0];
}

/** The spaces, the likeliest for this memory first. */
export function SpaceChips({ m }: { m: Mem }) {
  const { spaces, spaceTags, move } = useEvidence();
  const words = [m.title, m.text, ...m.tags].join(' ').toLowerCase();
  const score = (s: Space) =>
    [s.name, ...spaceTags(s.id)].filter((w) => words.includes(w.toLowerCase())).length;
  return [...spaces]
    .sort((a, b) => score(b) - score(a))
    .map((s) => (
      <button key={s.id} className="chip" type="button" onClick={() => move(m.id, s.id)}>
        <Dot c={s.color} />
        {s.name}
      </button>
    ));
}

function Receipt({ m, again }: { m: Mem; again: () => void }) {
  const { mems, go } = useEvidence();
  const [beside, setBeside] = useState(false);
  const [other] = useState(() => besideIt(m, mems));
  const next = useRef<HTMLButtonElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  useEffect(() => next.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (!beside) return;
    line.current?.focus({ preventScroll: true });
    line.current?.scrollIntoView({ block: 'center' });
  }, [beside]);
  return (
    <div className="postpage">
      <h1 className="sr">Posted</h1>
      <div className="after" style={{ marginTop: 0 }}>
        <div className="receiptbar" role="status">
          <span className="check">
            <Icon name="check" />
          </span>
          Posted. {stamp(m)}
        </div>
        <Card m={m} />
        {!m.space && (
          <div className="addspace">
            <span>Add it to a space?</span>
            <SpaceChips m={m} />
          </div>
        )}
        <div className="donebar">
          <button className="btn ghost" type="button" onClick={() => go('home')}>
            See it on Home
          </button>
          <button ref={next} className="btn ghost" type="button" onClick={again}>
            Post another
          </button>
          {other && !beside && (
            <button className="talk" type="button" onClick={() => setBeside(true)}>
              See one it sits beside
            </button>
          )}
        </div>
        {other && beside && (
          <>
            <p ref={line} className="beside" tabIndex={-1} style={{ outline: 0 }}>
              It sits beside this one, from {monthYear(other.when)}.
            </p>
            <Card m={other} />
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- A space ---------- */
const layouts = new Map<string, 'wall' | 'list'>();
export function SpacePage({ s }: { s: Space }) {
  const { mems, filtered } = useEvidence();
  const [mode, setMode] = useState(layouts.get(s.id) ?? 'wall');
  const list = filtered(mems.filter((m) => m.space === s.id)).sort(newestFirst);
  const pick = (to: 'wall' | 'list') => {
    layouts.set(s.id, to);
    setMode(to);
  };
  return (
    <div className={`page${mode === 'list' ? ' listmode' : ''}`}>
      <div className="shead">
        <h1 className="title">
          <Dot c={s.color} />
          {s.name}
        </h1>
        <div className="seg" role="group" aria-label="Layout">
          {(['list', 'wall'] as const).map((x) => (
            <button key={x} type="button" aria-pressed={mode === x} onClick={() => pick(x)}>
              <Icon name={x} />
              {x === 'list' ? 'List' : 'Wall'}
            </button>
          ))}
        </div>
        <FilterButton />
      </div>
      <div className="spost">
        <Composer />
      </div>
      <FilterBar />
      {!list.length ? (
        <Empty>Post something above, or drag a memory onto “{s.name}” in the sidebar.</Empty>
      ) : mode === 'wall' ? (
        <Wall name={`space:${s.id}`} list={list} noSpace />
      ) : (
        <List name={`list:${s.id}`} list={list} />
      )}
    </div>
  );
}

function List({ list, name }: { list: Mem[]; name: string }) {
  const { page, end } = usePaged(name, list);
  return (
    <div style={{ maxWidth: 680, marginTop: 24 }}>
      {page.map((m) => (
        <Card key={m.id} m={m} noSpace />
      ))}
      {end}
    </div>
  );
}

/* ---------- Favourites ---------- */
export function Favourites() {
  const { mems, filtered } = useEvidence();
  const list = filtered(mems.filter((m) => m.fav)).sort(newestFirst);
  return (
    <div className="page">
      <PageHead title="Favourites" sub="The ones you come back to." />
      {list.length ? (
        <Wall name="fav" list={list} style={{ marginTop: 20 }} />
      ) : (
        <Empty>Tap the heart on any memory to keep it here.</Empty>
      )}
    </div>
  );
}

/* ---------- Moments: an album of weeks, date only ---------- */
export function Moments() {
  const { mems, filtered, go, play } = useEvidence();
  const weeks = new Map<string, Mem[]>();
  for (const m of filtered(mems.filter((x) => x.back))) {
    const k = weekKey(m.when);
    weeks.set(k, [...(weeks.get(k) ?? []), m]);
  }
  const months = new Map<string, [Date, Mem[]][]>();
  for (const [k, items] of [...weeks].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 24)) {
    const start = new Date(`${k}T12:00`);
    const month = monthLong(start);
    months.set(month, [...(months.get(month) ?? []), [start, items]]);
  }
  return (
    <div className="page">
      <PageHead title="Moments" sub="Your weeks, one at a time. Open one to play it." />
      {[...months].map(([month, list]) => (
        <section className="mmonth" key={month}>
          <div className="mhead">
            <h2 className="day">
              <MonthHead>{month}</MonthHead>
            </h2>
            <button
              className="link"
              type="button"
              onClick={() =>
                play({
                  list: list
                    .flatMap(([, items]) => items)
                    .sort((a, b) => a.when.getTime() - b.when.getTime()),
                  end:
                    month === monthLong(new Date())
                      ? 'That’s your month so far.'
                      : `That was ${month.replace(/ \d{4}$/, '')}.`,
                })
              }
            >
              <Icon name="play" />
              Play this month
            </button>
          </div>
          <div className={`pins${list.length < 4 ? ' few' : ''}`}>
            {list.map(([start, items]) => (
              <Pin key={start.getTime()} start={start} items={items} />
            ))}
          </div>
        </section>
      ))}
      {!months.size && <Empty>Your memories show up here as weeks.</Empty>}
      <p className="helper" style={{ marginTop: 44 }}>
        Older weeks live in{' '}
        <button className="link" type="button" onClick={() => go('journey')}>
          your journey
        </button>
        .
      </p>
    </div>
  );
}

export const weekLabel = (start: Date) => range(start, addDays(start, 6));
export const playWeek = (start: Date, items: Mem[]) => ({
  list: items.filter((m) => m.back).sort((a, b) => a.when.getTime() - b.when.getTime()),
  end:
    weekKey(start) === weekKey(new Date())
      ? 'That’s your week so far.'
      : `That was ${weekLabel(start)}.`,
});

function Pin({ start, items }: { start: Date; items: Mem[] }) {
  const { space, play } = useEvidence();
  const isNow = weekKey(start) === weekKey(mondayOf(new Date()));
  const label = isNow ? 'This week' : weekLabel(start);
  const shots = items.filter((m) => m.images.length);
  const cover = shots.find((m) => m.fav) ?? shots[0];
  const wordy = items.filter((m) => !m.images.length);
  const first = wordy.find((m) => m.fav) ?? wordy[0];
  const photo = cover?.images[0];
  const lead = cover ?? first;
  if (!lead) return null;
  const words = lead.type === 'quote' ? `“${lead.text}”` : lead.title || lead.text;
  const by = lead.from || lead.met || (lead.title && lead.text);
  const ratio = photo ? Math.min(1.5, Math.max(0.85, ratioOf(photo))) : 1.25;
  return (
    <button
      className="pin"
      type="button"
      style={{ ['--ar' as string]: ratio.toFixed(2) }}
      aria-label={`Play ${isNow ? 'this week' : `the week of ${label}`}: ${gist(lead)}`}
      onClick={() => play(playWeek(start, items))}
    >
      {photo ? (
        <span className="pimg">
          <Photo im={photo} alt="" />
        </span>
      ) : (
        <span className="ptext" style={tint(space(lead.space)?.color)}>
          <span className={`pq ${sizeOf(words)}`}>{words}</span>
          {by && <span className="pwho">{by}</span>}
        </span>
      )}
      <span className={`pcap${isNow ? ' now' : ''}`}>{label}</span>
    </button>
  );
}

/* ---------- Search ---------- */
let recent: string[] = [];
let favourites: string[] | null = null;

export function Search() {
  const { mems, q, setQ, spaces, events } = useEvidence();
  const [, redraw] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // On a phone the keyboard would cover the suggestions, so it waits for a tap.
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) input.current?.focus();
  }, []);
  const remember = (v: string) => {
    if (v.trim()) recent = [v.trim(), ...recent.filter((x) => x !== v.trim())].slice(0, 5);
    redraw((x) => x + 1);
  };
  const find = (v: string) => {
    setQ(v);
    remember(v);
  };
  // Typing stays quick: the list catches up when React has a moment.
  const asked = useDeferredValue(q.trim());
  const list = useMemo(() => {
    const want = plainQuery(asked);
    return want ? mems.filter((m) => matches(m, want, spaces, events)).sort(newestFirst) : [];
  }, [asked, mems, spaces, events]);

  favourites ??= mems
    .filter((m) => m.fav && m.back)
    .sort(() => Math.random() - 0.5)
    .map((m) => m.id);
  const picks = favourites
    .flatMap((id) => mems.find((m) => m.id === id && m.fav && m.back) ?? [])
    .slice(0, 3);

  return (
    <div className="page">
      <PageHead title="Search" filter={false} />
      <div className="searchwrap">
        <div className="searchbox">
          <Icon name="search" />
          <input
            ref={input}
            id="q"
            type="search"
            aria-label="Search your memories"
            placeholder="A person, a place, a month…"
            value={q}
            autoComplete="off"
            onChange={(e) => setQ(e.target.value)}
            onBlur={(e) => remember(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && remember(e.currentTarget.value)}
          />
        </div>
      </div>
      {asked ? (
        list.length ? (
          <>
            <p className="helper" role="status">
              {list.length} {list.length === 1 ? 'memory' : 'memories'} for “{asked}”
            </p>
            <Wall key={asked} name={`search ${asked}`} list={list} />
          </>
        ) : (
          <div className="empty" role="status">
            <h2>Nothing matches “{asked}”</h2>
            <p>Try fewer words, a person’s name, or a month like “November”.</p>
          </div>
        )
      ) : (
        <>
          <Suggest title="Recent" list={recent} find={find} icon />
          <div className="suggrow">
            <Suggest
              title="Your most used tags"
              list={topTags(mems).slice(0, 5)}
              find={find}
              hash
            />
            <Suggest
              title="People in your memories"
              list={byUse(mems.flatMap((m) => m.people)).slice(0, 5)}
              find={find}
              face
            />
          </div>
          {picks.length > 0 && (
            <section className="sugg">
              <h2>From your favourites</h2>
              <Wall name="search favourites" list={picks} />
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Suggest({
  title,
  list,
  find,
  icon = false,
  hash = false,
  face = false,
}: {
  title: string;
  list: string[];
  find: (v: string) => void;
  icon?: boolean;
  hash?: boolean;
  face?: boolean;
}) {
  if (!list.length) return null;
  return (
    <section className="sugg">
      <h2>{title}</h2>
      <div className="chips" style={{ margin: 0 }}>
        {list.map((t) => (
          <button key={t} className="chip" type="button" onClick={() => find(t)}>
            {icon && <Icon name="search" size={14} />}
            {hash && <span className="hash">#</span>}
            {face && (
              <span className="avatar" aria-hidden="true">
                {[...t][0]?.toUpperCase()}
              </span>
            )}
            {t}
          </button>
        ))}
      </div>
    </section>
  );
}
