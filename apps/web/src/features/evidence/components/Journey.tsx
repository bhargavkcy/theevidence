import { useRef, useState } from 'react';
import { useEvidence } from '../lib/context';
import type { MemoryEvent } from '@evidence/core';
import {
  addDays,
  dayAt,
  dayMonth,
  eventDates,
  eventEnd,
  inEvent,
  isoDay,
  mondayOf,
  monthLong,
  oneDay,
  weekKey,
  weekMonth,
  type Mem,
} from '../lib/memory';
import { useStill } from '../lib/useMedia';
import { Wall } from './Cards';
import { Dot, Icon } from './Icons';
import { Empty, PageHead } from './Page';
import { playWeek, weekLabel } from './Pages';

const oldest = (a: Mem, b: Mem) => a.when.getTime() - b.when.getTime();

/** The Mondays of a year's weeks; a week belongs to the year its Thursday is in. */
function weeksOf(year: number): Date[] {
  const out: Date[] = [];
  for (
    let m = mondayOf(new Date(year, 0, 4));
    addDays(m, 3).getFullYear() === year;
    m = addDays(m, 7)
  )
    out.push(m);
  return out;
}

export function Journey() {
  const { mems, filtered, event, play, open, go } = useEvidence();
  const still = useStill();
  const today = new Date();
  const [chosenYear, setYear] = useState(today.getFullYear());
  const [week, setWeek] = useState<string | null>(null);
  const [chapter, setChapter] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);

  // Since the first thing she wrote here, not the oldest day she remembered.
  // Examples are all saved at once, so they count from their own day.
  const joined = new Date(
    mems.reduce((a, m) => {
      const at = m.sample ? m.when.toISOString() : m.createdAt;
      return at < a ? at : a;
    }, today.toISOString()),
  );
  const held = new Set(mems.map((m) => addDays(mondayOf(m.when), 3).getFullYear()));
  for (let y = joined.getFullYear(); y <= today.getFullYear(); y++) held.add(y);
  const years = [...held].sort((a, b) => b - a);
  const year = years.includes(chosenYear) ? chosenYear : today.getFullYear();

  const byWeek = new Map<string, Mem[]>();
  for (const m of filtered(mems)) {
    const k = weekKey(m.when);
    byWeek.set(k, [...(byWeek.get(k) ?? []), m]);
  }
  const ch = event(chapter);
  const thisWeek = weekKey(today);
  const firstWeek = weekKey(joined);
  const firstShown = mems.reduce(
    (a, m) =>
      addDays(mondayOf(m.when), 3).getFullYear() === year && weekKey(m.when) < a
        ? weekKey(m.when)
        : a,
    year > joined.getFullYear() ? `${year}-01-01` : firstWeek,
  );
  // From the first thing kept that year to now, so there is no wall of empty weeks before it.
  const weeks = weeksOf(year).filter(
    (w) => isoDay(w) >= firstShown && (w <= today || weekMonth(w) === weekMonth(mondayOf(today))),
  );
  const months = [...new Set(weeks.map(weekMonth))];

  const bestOf = (e: MemoryEvent, n: number) => {
    const list = filtered(mems)
      .filter((m) => m.back && inEvent(m, e))
      .sort(oldest);
    const favs = list.filter((m) => m.fav);
    return (favs.length ? favs : list).slice(0, n);
  };
  const pickWeek = (k: string) => {
    setWeek(week === k ? null : k);
    requestAnimationFrame(() => {
      const el = panel.current;
      if (el && el.getBoundingClientRect().top > innerHeight - 240)
        el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    });
  };
  const pickChapter = (e: MemoryEvent) => {
    const on = chapter !== e.id;
    setChapter(on ? e.id : null);
    setWeek(null);
    if (on) setYear(dayAt(eventEnd(e)).getFullYear());
  };

  const cell = (w: Date) => {
    const k = isoDay(w);
    const n = byWeek.get(k)?.length ?? 0;
    if (w > today || (k < firstWeek && !n))
      return (
        <span key={k} className={`wk ${w > today ? 'ahead' : 'before'}`} aria-hidden="true">
          <i />
        </span>
      );
    const label = `Week of ${dayMonth(w)} ${w.getFullYear()}`;
    const outside = ch && (isoDay(addDays(w, 6)) < ch.startDate || k > eventEnd(ch));
    // A square per week: empty, half full (one or two kept), or full (three or more).
    const name = [
      'wk',
      !n ? 'none' : n < 3 ? 'half' : 'full',
      k === thisWeek && 'now',
      week === k && 'sel',
      outside && 'dim',
    ];
    return (
      <button
        key={k}
        className={name.filter(Boolean).join(' ')}
        type="button"
        data-tip={`${label} · ${n ? `${n} kept` : 'a quiet week'}`}
        aria-label={`${label}: ${n ? `${n} kept` : 'a quiet week'}`}
        onClick={() => pickWeek(k)}
      >
        <i />
      </button>
    );
  };

  const playButton = (label: string, run: () => void) => (
    <button className="btn primary" type="button" onClick={run}>
      <Icon name="play" size={14} style={{ fill: 'currentColor' }} />
      {label}
    </button>
  );
  const chapterPanel = (e: MemoryEvent) => {
    const list = bestOf(e, 6);
    const what = oneDay(e) ? 'day' : 'chapter';
    return (
      <>
        <div className="wph">
          <h2>{e.name}</h2>
          <span className="wpb">
            <button
              className="btn ghost"
              type="button"
              onClick={() => open({ kind: 'event', ev: e, name: '', back: null })}
            >
              Edit
            </button>
            {list.length > 0 &&
              playButton(`Play this ${what}`, () =>
                play({ list: bestOf(e, 12), end: `That was “${e.name}”.` }),
              )}
          </span>
        </div>
        <p className="helper">
          {list.length
            ? `What you loved most from this ${oneDay(e) ? 'day' : 'time'}.`
            : 'Nothing from here yet. Type @ and its name while you write.'}
        </p>
        <Wall key={e.id} name={`event:${e.id}`} list={list} />
      </>
    );
  };
  const weekPanel = (k: string, opening = false) => {
    const start = dayAt(k);
    const whole = [...(byWeek.get(k) ?? [])].sort(oldest);
    // At the top of the page it is only a glimpse: the newest three.
    const list = opening ? whole.slice(-3).reverse() : whole;
    return (
      <>
        <div className="wph">
          <h2>{k === thisWeek ? 'This week' : `${weekLabel(start)} ${start.getFullYear()}`}</h2>
          {whole.some((m) => m.back) &&
            playButton('Play this week', () => play(playWeek(start, whole)))}
        </div>
        {list.length ? (
          <Wall key={k} name={`week:${k}`} list={list} />
        ) : (
          <p className="helper">A quiet week. Some weeks are just for living.</p>
        )}
        {list.length < whole.length && (
          <button className="link" type="button" onClick={() => pickWeek(k)}>
            See the whole week
          </button>
        )}
      </>
    );
  };

  return (
    <div className="page">
      <PageHead title="Your story" />
      <p className="jline">
        {mems.length ? (
          <>
            Since {joined.getDate()} {monthLong(joined)}.
          </>
        ) : (
          'It starts with the first thing you keep.'
        )}
      </p>
      {!mems.length ? (
        <Empty title="Nothing here yet" action={['Write one', () => go('post')]}>
          Each week you keep something becomes a square you can open.
        </Empty>
      ) : (
        <div className="jgrid">
          <div className="jleft">
            <div className="jmap">
              <div className="yearbar">
                {years.length < 2 ? (
                  <h2>{year}</h2>
                ) : (
                  <span className="selwrap">
                    <select
                      aria-label="Year"
                      value={year}
                      onChange={(e) => {
                        setYear(Number(e.target.value));
                        setWeek(null);
                        setChapter(null);
                      }}
                    >
                      {years.map((y) => (
                        <option key={y}>{y}</option>
                      ))}
                    </select>
                    <Icon name="down" />
                  </span>
                )}
                <span className="legend" aria-hidden="true">
                  <span>
                    <i className="none" />
                    Quiet
                  </span>
                  <span>
                    <i className="half" />A few
                  </span>
                  <span>
                    <i className="full" />A full week
                  </span>
                </span>
              </div>
              <div className="jmonths">
                {months.map((name) => (
                  <div className="jmonth" key={name}>
                    <span>{name.slice(0, 3)}</span>
                    {weeks.filter((w) => weekMonth(w) === name).map(cell)}
                  </div>
                ))}
              </div>
            </div>
            {!week && !ch && (
              <section className="weekpanel lead">{weekPanel(thisWeek, true)}</section>
            )}
            {(week || ch) && (
              <section className="weekpanel" ref={panel}>
                {week ? weekPanel(week) : ch && chapterPanel(ch)}
              </section>
            )}
          </div>
          <ChapterList
            chosen={chapter}
            pick={pickChapter}
            named={(e) => {
              setChapter(e.id);
              setWeek(null);
              setYear(dayAt(eventEnd(e)).getFullYear());
            }}
            all={() => go('chapters')}
          />
        </div>
      )}
    </div>
  );
}

/** Her named chapters, oldest first, with "Name a chapter" last. Shared by Journey and Chapters. */
function ChapterList({
  chosen,
  pick,
  named,
  all,
}: {
  chosen: string | null;
  pick: (e: MemoryEvent) => void;
  named: (e: MemoryEvent) => void;
  /** The way to the Chapters page. Without it, this list is on that page already. */
  all?: () => void;
}) {
  const { events, open } = useEvidence();
  return (
    <aside className="chapters" aria-label="Chapters">
      {all && <h2>Chapters</h2>}
      {[...events]
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .map((e) => (
          <button
            key={e.id}
            className="chap"
            type="button"
            aria-pressed={chosen === e.id}
            onClick={() => pick(e)}
          >
            <Dot c={e.color} />
            <span>
              <b>{e.name}</b>
              <small>{eventDates(e)}</small>
            </span>
          </button>
        ))}
      <button
        className="chap"
        type="button"
        style={{ color: 'var(--ink-2)' }}
        onClick={() => open({ kind: 'event', ev: null, name: '', back: null, done: named })}
      >
        <Icon name="plus" />
        <span>Name a chapter</span>
      </button>
      {all && events.length > 0 && (
        <button className="chap seeall" type="button" onClick={all}>
          <Icon name="next" />
          <span>See all chapters</span>
        </button>
      )}
    </aside>
  );
}

/** Chapters: every day or stretch of time she has named, and everything kept in one. */
export function Chapters() {
  const { mems, filtered, events, event, play, open } = useEvidence();
  const latest = [...events].sort((a, b) => eventEnd(b).localeCompare(eventEnd(a)))[0];
  const [chosen, setChosen] = useState<string | null>(null);
  const ch = event(chosen) ?? latest;
  const list = ch
    ? filtered(mems)
        .filter((m) => inEvent(m, ch))
        .sort((a, b) => b.when.getTime() - a.when.getTime())
    : [];
  const what = ch && oneDay(ch) ? 'day' : 'chapter';
  return (
    <div className="page">
      <PageHead title="Chapters" sub="Trips, visits, big weeks. Name them and they gather here." />
      <div className="jgrid listfirst">
        <section className="weekpanel" style={{ marginTop: 0 }}>
          {ch ? (
            <>
              <div className="wph">
                <h2>{ch.name}</h2>
                <span className="wpb">
                  <button
                    className="btn ghost"
                    type="button"
                    onClick={() => open({ kind: 'event', ev: ch, name: '', back: null })}
                  >
                    Edit
                  </button>
                  {list.some((m) => m.back) && (
                    <button
                      className="btn primary"
                      type="button"
                      onClick={() =>
                        play({
                          list: [...list].filter((m) => m.back).reverse(),
                          end: `That was “${ch.name}”.`,
                        })
                      }
                    >
                      <Icon name="play" size={14} style={{ fill: 'currentColor' }} />
                      Play this {what}
                    </button>
                  )}
                </span>
              </div>
              <p className="helper">
                {eventDates(ch)}
                {list.length ? '' : ' · Nothing here yet. Type @ and its name while you write.'}
              </p>
              {list.length > 0 && <Wall key={ch.id} name={`chapter:${ch.id}`} list={list} />}
            </>
          ) : (
            <p className="helper">
              Name a day or a stretch of time, like “Our wedding” or “Between jobs”, and everything
              from it gathers here.
            </p>
          )}
        </section>
        <ChapterList
          chosen={ch?.id ?? null}
          pick={(e) => setChosen(e.id)}
          named={(e) => setChosen(e.id)}
        />
      </div>
    </div>
  );
}
