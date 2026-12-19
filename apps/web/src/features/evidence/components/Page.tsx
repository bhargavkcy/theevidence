/** What every page with memories shares: its title row, its own filter, and its empty state. */

import { useEffect, useState, type ReactNode } from 'react';
import { useEvidence } from '../lib/context';
import { dateOf, dayAt, flip, NO_FILTER, pageMems, type Filter } from '../lib/memory';
import { Icon } from './Icons';
import { activeCount, canFilter, openFilter, type Fixed } from './lists';

const useFixed = (): Fixed => {
  const { view } = useEvidence();
  return { space: view.startsWith('space:'), fav: view === 'fav' };
};

export function FilterButton() {
  const fixed = useFixed();
  const { filter, mems, view, events } = useEvidence();
  const n = activeCount(filter, fixed);
  if (!canFilter(pageMems(view, mems), filter, events, fixed)) return null;
  return (
    <button
      className={`fbtn${n ? ' on' : ''}`}
      type="button"
      aria-haspopup="dialog"
      onClick={(e) => openFilter(e.currentTarget, fixed)}
    >
      <Icon name="filter" />
      Filter
      {n > 0 && (
        <span className="fcount" aria-label={`${n} active`}>
          {n}
        </span>
      )}
    </button>
  );
}

/** Once she scrolls at all: Filter (where the page has one) and a way back to the top, bottom right. */
export function FloatNav() {
  const { view } = useEvidence();
  const [far, setFar] = useState(false);
  useEffect(() => {
    // A little past a stray nudge of the trackpad.
    const look = () => setFar(scrollY > 40);
    look();
    addEventListener('scroll', look, { passive: true });
    return () => removeEventListener('scroll', look);
  }, [view]);
  if (!far) return null;
  // The same pages that show Filter at the top: Home, spaces, Favourites, Moments, Your story.
  const filters = !['search', 'settings', 'post'].includes(view);
  return (
    <div className="floatnav">
      {filters && <FilterButton />}
      <button
        className="totop"
        type="button"
        aria-label="Back to the top"
        title="Back to the top"
        onClick={() =>
          scrollTo({
            top: 0,
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          })
        }
      >
        <Icon name="up" />
      </button>
    </div>
  );
}

export function FilterBar() {
  const { filter: f, setFilter, space, event } = useEvidence();
  const fixed = useFixed();
  const chips: [string, Filter][] = [];
  if (f.fav && !fixed.fav) chips.push(['Favourites', { ...f, fav: false }]);
  if (f.kind)
    chips.push([f.kind === 'photos' ? 'With photos' : 'Words only', { ...f, kind: null }]);
  if (!fixed.space)
    for (const id of f.spaces)
      chips.push([space(id)?.name ?? 'Space', { ...f, spaces: flip(f.spaces, id) }]);
  for (const id of f.events)
    chips.push([event(id)?.name ?? 'Chapter', { ...f, events: flip(f.events, id) }]);
  for (const n of f.people) chips.push([n, { ...f, people: flip(f.people, n) }]);
  for (const t of f.tags) chips.push([`#${t}`, { ...f, tags: flip(f.tags, t) }]);
  if (f.from || f.to) {
    const d = (day: string) => dateOf(dayAt(day));
    const label =
      f.from && f.to && f.from !== f.to
        ? `${d(f.from)} – ${d(f.to)}`
        : f.from && f.to
          ? d(f.from)
          : f.from
            ? `From ${d(f.from)}`
            : `Until ${d(f.to ?? '')}`;
    chips.push([label, { ...f, from: null, to: null }]);
  }
  if (!chips.length) return null;
  return (
    <div className="fbar">
      {chips.map(([label, without]) => (
        <button
          key={label}
          className="chip small"
          type="button"
          aria-label={`Remove filter ${label}`}
          onClick={() => setFilter(without)}
        >
          {label}
          <Icon name="close" size={13} />
        </button>
      ))}
      <button className="link" type="button" onClick={() => setFilter(NO_FILTER)}>
        Clear
      </button>
    </div>
  );
}

export const PageHead = ({
  title,
  sub,
  filter = true,
}: {
  title: string;
  sub?: string;
  filter?: boolean;
}) => (
  <>
    <div className="phead">
      <div>
        <h1 className="title">{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {filter && <FilterButton />}
    </div>
    {filter && <FilterBar />}
  </>
);

/** "November 2026", with the year quieter. */
export function MonthHead({ children }: { children: string }) {
  const [, words, year] = /^(.*) (\d{4})$/.exec(children) ?? [];
  return year ? (
    <>
      {words} <small>{year}</small>
    </>
  ) : (
    children
  );
}

export function Empty({
  title = 'Room for the first one',
  action,
  children,
}: {
  title?: string;
  /** The one useful thing to do next. */
  action?: [string, () => void];
  children: ReactNode;
}) {
  const { filter, setFilter } = useEvidence();
  const n = activeCount(filter, useFixed());
  return (
    <div className="empty">
      <h2>{n ? 'No memories match' : title}</h2>
      <p>
        {n ? (
          <>
            Try removing a filter, or{' '}
            <button className="link" type="button" onClick={() => setFilter(NO_FILTER)}>
              clear them all
            </button>
          </>
        ) : (
          children
        )}
      </p>
      {!n && action && (
        <button className="btn primary" type="button" onClick={action[1]}>
          {action[0]}
        </button>
      )}
    </div>
  );
}
