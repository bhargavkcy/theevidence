import { useMemo, useState } from 'react';
import { EMPTY_FILTERS, isFiltered, type Filters } from '../lib/filters';
import { formatDate } from '../lib/format';
import { SECTIONS, sectionById } from '../lib/sections';
import type { Post } from '../lib/types';
import { IconSearch, IconShuffle, SectionIcon } from './Icons';
import { Thumb } from './Media';

interface Props {
  posts: Post[];
  filters: Filters;
  setFilters: (f: Filters) => void;
  onOpen: (id: string) => void;
  onHelp: () => void;
}

function Seg<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="seg" role="radiogroup">
      {options.map(([v, l]) => (
        <button
          key={v}
          role="radio"
          aria-checked={value === v}
          className={value === v ? 'on' : ''}
          onClick={() => onChange(v)}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function RightRail({ posts, filters: f, setFilters, onOpen, onHelp }: Props) {
  const [spin, setSpin] = useState(0);
  const set = (patch: Partial<Filters>) => setFilters({ ...f, ...patch });

  const memory = useMemo(() => {
    const live = posts.filter(
      (p) => !p.resting && p.section !== 'ideas' && p.status !== 'memory' && p.status !== 'past',
    );
    const md = new Date().toISOString().slice(5, 10);
    const year = String(new Date().getFullYear());
    const onThisDay = live.filter(
      (p) => p.occurredAt.slice(5) === md && !p.occurredAt.startsWith(year),
    );
    const pool = onThisDay.length ? onThisDay : live;
    if (!pool.length) return null;
    const post = pool[(spin + Math.floor(pool.length * 0.37)) % pool.length];
    return post ? { post, onThisDay: onThisDay.length > 0 } : null;
  }, [posts, spin]);

  const counts = SECTIONS.map((s) => ({
    s,
    n: posts.filter((p) => p.section === s.id && !p.resting).length,
  }));
  const max = Math.max(1, ...counts.map((c) => c.n));

  return (
    <aside className="rail">
      <label className="rail-search">
        <IconSearch size={17} />
        <input
          placeholder="Search your proof"
          value={f.q}
          onChange={(e) => set({ q: e.target.value })}
        />
      </label>

      <section className="rail-card">
        <div className="rail-head">
          <h4>Filter</h4>
          {isFiltered(f) && (
            <button className="link" onClick={() => setFilters(EMPTY_FILTERS)}>
              Clear
            </button>
          )}
        </div>
        <Seg
          value={f.kind}
          options={[
            ['all', 'All'],
            ['moment', 'Pictures'],
            ['note', 'Notes'],
            ['story', 'Stories'],
          ]}
          onChange={(v) => set({ kind: v })}
        />
        <div className="rail-dates">
          <label>
            <span>From</span>
            <input type="date" value={f.from} onChange={(e) => set({ from: e.target.value })} />
          </label>
          <label>
            <span>To</span>
            <input type="date" value={f.to} onChange={(e) => set({ to: e.target.value })} />
          </label>
        </div>
        <Seg
          value={f.sort}
          options={[
            ['new', 'Newest'],
            ['old', 'Oldest'],
            ['shuffle', 'Random'],
          ]}
          onChange={(v) => set({ sort: v })}
        />
        <div className="rail-toggles">
          <button
            className={`check${f.favOnly ? ' on' : ''}`}
            onClick={() => set({ favOnly: !f.favOnly })}
          >
            <span className="box" /> Only ones I love
          </button>
          <button
            className={`check${f.showResting ? ' on' : ''}`}
            onClick={() => set({ showResting: !f.showResting })}
          >
            <span className="box" /> Show hidden
          </button>
        </div>
      </section>

      {memory && (
        <section
          className="rail-card memory"
          style={{ ['--sc' as string]: sectionById(memory.post.section).color }}
        >
          <div className="rail-head">
            <h4>{memory.onThisDay ? 'On this day' : 'Remember this?'}</h4>
            <button
              className="icon-mini"
              onClick={() => setSpin((s) => s + 1)}
              aria-label="Another memory"
              title="Another one"
            >
              <IconShuffle size={15} />
            </button>
          </div>
          <button
            className="memory-body"
            onClick={() => onOpen(memory.post.id)}
            key={memory.post.id}
          >
            {memory.post.images[0] && <Thumb im={memory.post.images[0]} className="memory-img" />}
            <p className="display">
              {memory.post.title || memory.post.body || sectionById(memory.post.section).name}
            </p>
            <small>
              <SectionIcon id={memory.post.section} size={12} />{' '}
              {formatDate(memory.post.occurredAt)}
            </small>
          </button>
        </section>
      )}

      <section className="rail-card">
        <h4>What you’ve saved</h4>
        <ul className="rail-counts">
          {counts.map(({ s, n }) => (
            <li key={s.id} style={{ ['--sc' as string]: s.color }}>
              <span className="rc-name">
                <SectionIcon id={s.id} size={14} /> {s.short}
              </span>
              <span className="rc-bar">
                <span style={{ width: `${(n / max) * 100}%` }} />
              </span>
              <span className="rc-n">{n}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="rail-foot">
        Private · only on this device ·{' '}
        <button className="link" onClick={onHelp}>
          Need to talk?
        </button>
      </p>
    </aside>
  );
}
