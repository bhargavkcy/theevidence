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
  type Mem,
} from '../lib/memory';
import { useStill } from '../lib/useMedia';
import { Wall } from './Cards';
import { Dot, Icon } from './Icons';
import { PageHead } from './Page';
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
  const { mems, filtered, event, play, open } = useEvidence();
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
  const weeks = weeksOf(year);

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
    const name = [
      'wk',
      !n && 'none',
      k === thisWeek && 'now',
      week === k && 'sel',
      outside && 'dim',
    ];
    return (
      <button
        key={k}
        className={name.filter(Boolean).join(' ')}
        type="button"
        style={n ? { ['--s' as string]: `${8 + Math.min(n, 6) * 2}px` } : {}}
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
  const weekPanel = (k: string) => {
    const start = dayAt(k);
    const list = [...(byWeek.get(k) ?? [])].sort(oldest);
    return (
      <>
        <div className="wph">
          <h2>{k === thisWeek ? 'This week' : `${weekLabel(start)} ${start.getFullYear()}`}</h2>
          {list.some((m) => m.back) &&
            playButton('Play this week', () => play(playWeek(start, list)))}
        </div>
        {list.length ? (
          <Wall key={k} name={`week:${k}`} list={list} />
        ) : (
          <p className="helper">A quiet week. Some weeks are just for living.</p>
        )}
      </>
    );
  };

  const photos = mems.filter((m) => m.images.length).length;
  return (
    <div className="page">
      <PageHead title="Your journey" />
      <p className="jline">
        {mems.length ? (
          <>
            Since {joined.getDate()} {monthLong(joined)} you’ve kept{' '}
            <b>
              {mems.length}&nbsp;{mems.length === 1 ? 'memory' : 'memories'}
            </b>
            : {mems.length - photos} in words, {photos} with photos.
          </>
        ) : (
          'It starts with the first thing you keep.'
        )}
      </p>
      <div className="jgrid">
        <div className="jleft">
          <div className="jmap">
            <div className="yearbar">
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
              <span className="legend">
                <span>
                  <span className="lg">
                    {[8, 12, 16].map((s) => (
                      <i key={s} style={{ width: s, height: s }} />
                    ))}
                  </span>
                  A fuller week
                </span>
                <span>
                  <i className="off" />A quiet one
                </span>
              </span>
            </div>
            {['Jan – Mar', 'Apr – Jun', 'Jul – Sep', 'Oct – Dec'].map((q, r) => (
              <div className="yrow" key={q}>
                <span className="q4">{q}</span>
                {weeks.slice(r * 13, r === 3 ? undefined : r * 13 + 13).map(cell)}
              </div>
            ))}
          </div>
          <section className="weekpanel" ref={panel}>
            {ch && !week ? chapterPanel(ch) : weekPanel(week ?? thisWeek)}
          </section>
        </div>
        <ChapterList
          chosen={chapter}
          pick={pickChapter}
          named={(e) => {
            setChapter(e.id);
            setWeek(null);
            setYear(dayAt(eventEnd(e)).getFullYear());
          }}
        />
      </div>
    </div>
  );
}

/** Her named chapters, oldest first, with "Name a chapter" last. Shared by Journey and Chapters. */
function ChapterList({
  chosen,
  pick,
  named,
}: {
  chosen: string | null;
  pick: (e: MemoryEvent) => void;
  named: (e: MemoryEvent) => void;
}) {
  const { events, open } = useEvidence();
  return (
    <aside className="chapters" aria-label="Chapters">
      <h2>Chapters</h2>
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
      <PageHead title="Chapters" sub="The days and stretches of time you’ve named." />
      <div className="jgrid">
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
