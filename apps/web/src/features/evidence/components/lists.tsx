/** The rows and menus that open in the one popover. Each reads `now()`, so it is never stale. */

import { now, type PopRow } from '../lib/context';
import { getDraft } from '../lib/draft';
import type { MemoryEvent } from '@evidence/core';
import {
  cleanName,
  cleanTag,
  eventDates,
  flip,
  isoDay,
  recentNames,
  NO_FILTER,
  tagHue,
  filterChoices,
  pageMems,
  type Filter,
  type Mem,
} from '../lib/memory';
import { Dot, Icon, type IconName } from './Icons';

export const Tag = ({ t }: { t: string }) => <span className={`tg h${tagHue(t)}`}>{t}</span>;
const includes = (list: string[], v: string) =>
  list.some((x) => x.toLowerCase() === v.toLowerCase());
const iconed = (icon: IconName, label: string) => (
  <>
    <Icon name={icon} size={16} />
    <span className="sname">{label}</span>
  </>
);

/** Rows that make something new sit last, and the `@` list hides them until a name is typed. */
export const isNew = (r: PopRow) => r.key.startsWith('+new');

/** A space's own tags first; typing looks through every tag she has. */
/** Before she types: only the three she used most recently, plus any already picked. */
const RECENT = 3;
function recentThree(names: string[], chosen: string[], of: (m: Mem) => string[]): string[] {
  const top = recentNames(now().mems, of)
    .filter((n) => names.includes(n))
    .slice(0, RECENT);
  return [...new Set([...top, ...chosen.filter((n) => names.includes(n))])];
}

export function tagRows(
  typed: string,
  space: string | null,
  chosen: string[],
  toggle: (t: string) => void,
): PopRow[] {
  const v = cleanTag(typed);
  const own = now().spaceTags(space);
  const all = [...new Set([...own, ...(v ? now().spaceTags() : chosen)])];
  const shown = v ? all : recentThree(all, chosen, (m) => m.tags);
  const rows: PopRow[] = shown
    .filter((t) => t.toLowerCase().includes(v.toLowerCase()))
    .map((t) => ({ key: t, node: <Tag t={t} />, sel: chosen.includes(t), run: () => toggle(t) }));
  if (v && !includes(all, v))
    rows.push({
      key: '+new',
      node: (
        <>
          <span className="popc">Create</span>
          <Tag t={v} />
        </>
      ),
      run: () => toggle(v),
    });
  return rows;
}

export function personRows(
  typed: string,
  chosen: string[],
  pick: (name: string) => void,
): PopRow[] {
  const v = cleanName(typed);
  const known = [...new Set([...now().people, ...getDraft().people])];
  const shown = v ? known : recentThree(known, chosen, (m) => m.people);
  const rows: PopRow[] = shown
    .filter((n) => n.toLowerCase().includes(v.toLowerCase()))
    .map((n) => ({
      key: n,
      node: iconed('person', n),
      sel: chosen.includes(n),
      run: () => pick(n),
    }));
  if (v && !includes(known, v))
    rows.push({
      key: '+new person',
      node: (
        <>
          <span className="popc">Add person</span>
          {iconed('person', v)}
        </>
      ),
      run: () => pick(v),
    });
  return rows;
}

const eventRow = (e: MemoryEvent, sel: boolean, run: () => void): PopRow => ({
  key: `ev:${e.id}`,
  node: (
    <>
      {iconed('chapter', e.name)}
      <small style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}>{eventDates(e)}</small>
    </>
  ),
  sel,
  run,
});

export function eventRows(
  typed: string,
  current: string | null,
  pick: (ev: MemoryEvent) => void,
  create: (name: string) => void,
): PopRow[] {
  const v = cleanName(typed);
  const events = [...now().events].sort((a, b) => b.startDate.localeCompare(a.startDate));
  const rows = events
    .filter((e) => e.name.toLowerCase().includes(v.toLowerCase()))
    .map((e) => eventRow(e, current === e.id, () => pick(e)));
  const names = events.map((e) => e.name);
  if (!includes(names, v))
    rows.push({
      key: '+new event',
      node: (
        <>
          <Icon name="plus" size={16} />
          <span className={v ? 'popc' : ''}>Name a chapter</span>
          {v}
        </>
      ),
      run: () => create(v),
    });
  return rows;
}

export function openEvents(
  anchor: HTMLElement,
  id: string,
  current: () => string | null,
  set: (id: string | null) => void,
  back: string | null,
  after?: () => void,
) {
  now().pop({
    anchor,
    id,
    label: 'Chapters',
    header: 'Which chapter was this part of?',
    search: 'Search or name a chapter',
    after,
    rows: (v) =>
      eventRows(
        v,
        current(),
        (e) => set(current() === e.id ? null : e.id),
        (name) => now().open({ kind: 'event', ev: null, name, back, done: (e) => set(e.id) }),
      ),
  });
}

export function spaceRows(current: string | null, pick: (id: string | null) => void): PopRow[] {
  return [null, ...now().spaces].map((s) => ({
    key: s?.id ?? 'none',
    node: (
      <>
        <Dot c={s?.color ?? 'line-strong'} />
        <span className="sname">{s?.name ?? 'No space'}</span>
      </>
    ),
    sel: current === (s?.id ?? null),
    run: () => pick(s?.id ?? null),
  }));
}

export const actionRow = (
  key: string,
  icon: IconName,
  label: string,
  run: () => void,
  danger = false,
): PopRow => ({
  key,
  node: (
    <>
      <Icon name={icon} size={16} />
      <span className={danger ? 'danger' : ''}>{label}</span>
    </>
  ),
  run,
});

export function openTags(anchor: HTMLElement, m: Mem) {
  const current = () => now().mem(m.id)?.tags ?? [];
  const toggle = (t: string) => void now().change(m.id, { tags: flip(current(), t) });
  now().pop({
    anchor,
    id: `tags:${m.id}`,
    label: 'Tags',
    header: 'Pick a tag or create one',
    search: 'Search or create a tag',
    empty: 'Type a word to create a tag',
    multi: true,
    rows: (v) => tagRows(v, m.space, current(), toggle),
  });
}

export function openPeople(anchor: HTMLElement, m: Mem) {
  const current = () => now().mem(m.id)?.people ?? [];
  const toggle = (n: string) => void now().change(m.id, { people: flip(current(), n) });
  now().pop({
    anchor,
    id: `people:${m.id}`,
    label: 'People',
    header: 'Who is in this memory?',
    search: 'Search or add a person',
    empty: 'Type a name to add someone',
    multi: true,
    rows: (v) => personRows(v, current(), toggle),
  });
}

/** The spaces to move a memory to. */
export function openMove(anchor: HTMLElement, m: Mem) {
  now().pop({
    anchor,
    id: `move:${m.id}`,
    label: 'Move to a space',
    header: 'Move to',
    rows: () => spaceRows(m.space, (s) => now().move(m.id, s)),
  });
}

/** ⋯ on a card, and More in an open memory: what is used most first, Delete last and apart. */
export function openMemoryMenu(anchor: HTMLElement, id: string, inReader = false) {
  const m = now().mem(id);
  if (!m) return;
  now().pop({
    anchor,
    id: `menu:${id}`,
    label: 'Memory actions',
    rows: () => [
      ...(inReader
        ? []
        : [
            actionRow('edit', 'edit', 'Edit', () => now().open({ kind: 'edit', id })),
            actionRow('share', 'share', 'Share', () => now().share(id)),
          ]),
      actionRow('move', 'folder', 'Move to a space', () => openMove(anchor, m)),
      ...(inReader ? [] : [actionRow('tag', 'tag', 'Add a tag', () => openTags(anchor, m))]),
      m.quiet
        ? actionRow('quiet', 'eye', 'Let it come back in Moments', () => {
            void now().change(id, { quiet: false });
            now().say('It can come back again.');
          })
        : actionRow('quiet', 'eyeoff', 'Keep out of Moments', () => now().quieten(id)),
      { ...actionRow('delete', 'trash', 'Delete', () => now().remove(id), true), rule: true },
    ],
  });
}

/** One button for the three things a kept memory can be given. */
export function openAdd(anchor: HTMLElement, m: Mem) {
  now().pop({
    anchor,
    id: `add:${m.id}`,
    label: 'Add to this memory',
    rows: () => [
      actionRow('tag', 'tag', 'Tag', () => openTags(anchor, m)),
      actionRow('person', 'person', 'Person', () => openPeople(anchor, m)),
      actionRow('chapter', 'chapter', 'Chapter', () =>
        openEvents(
          anchor,
          `event:${m.id}`,
          () => now().mem(m.id)?.ev ?? null,
          (ev) => void now().change(m.id, { ev }),
          m.id,
        ),
      ),
    ],
  });
}

/** A page's own filter: a space page is already one space, Favourites already only favourites. */
export interface Fixed {
  space?: boolean;
  fav?: boolean;
}
export const activeCount = (f: Filter, fixed: Fixed) =>
  (f.fav && !fixed.fav ? 1 : 0) +
  (f.kind ? 1 : 0) +
  (fixed.space ? 0 : f.spaces.length) +
  f.events.length +
  f.people.length +
  f.tags.length +
  (f.from || f.to ? 1 : 0);

/** People and tags show their top few; the rest are one tap, or a few letters, away. */
const TOP = 3; // the rest wait behind “All …”

/** Is there anything on this page to filter by? */
export function canFilter(
  list: Mem[],
  filter: Filter,
  events: MemoryEvent[],
  fixed: Fixed,
): boolean {
  if (activeCount(filter, fixed)) return true;
  if (list.length < 2) return false;
  const has = filterChoices(list, filter, events);
  return (
    new Set(list.map((m) => m.day)).size > 1 ||
    (!fixed.fav && has.fav) ||
    [has.kinds, has.people, has.tags, has.events, fixed.space ? [] : has.spaces].some(
      (x) => x.length > 0,
    )
  );
}

export function openFilter(anchor: HTMLElement, fixed: Fixed) {
  const all = new Set<string>(); // the groups she has opened up
  now().pop({
    anchor,
    id: 'filter',
    label: 'Filter',
    big: true,
    search: 'Find a person, tag or chapter',
    empty: 'Nothing called that yet',
    multi: true,
    head: () => {
      const e = now();
      const f = e.filter;
      const { kinds } = filterChoices(pageMems(e.view, e.mems), f, e.events);
      const today = isoDay(new Date());
      // Picking From alone gives that one day; To then widens it.
      const dates = (
        <div className="fdates" role="group" aria-label="When">
          <label>
            <span>From</span>
            <input
              type="date"
              value={f.from ?? ''}
              max={today}
              onChange={(ev) => {
                const v = ev.target.value || null;
                const to = now().filter.to;
                now().setFilter({ ...now().filter, from: v, to: v && (!to || to < v) ? v : to });
              }}
            />
          </label>
          <label>
            <span>To</span>
            <input
              type="date"
              value={f.to ?? ''}
              min={f.from ?? undefined}
              max={today}
              onChange={(ev) => now().setFilter({ ...now().filter, to: ev.target.value || null })}
            />
          </label>
        </div>
      );
      if (!kinds.length) return dates;
      return (
        <>
          <div className="seg" role="group" aria-label="What to show">
            {(
              [
                [null, 'All'],
                ['photos', 'Photos'],
                ['words', 'Words'],
              ] satisfies [Filter['kind'], string][]
            ).map(([k, label]) => (
              <button
                key={label}
                type="button"
                aria-pressed={f.kind === k}
                onClick={() => now().setFilter({ ...now().filter, kind: k })}
              >
                {label}
              </button>
            ))}
          </div>
          {dates}
        </>
      );
    },
    rows: (v) => {
      const e = now();
      const f = e.filter;
      // Only what this page's own memories hold, worked out fresh each time it opens.
      const has = filterChoices(pageMems(e.view, e.mems), f, e.events);
      const ok = (s: string) => s.toLowerCase().includes(v.toLowerCase());
      const rows: PopRow[] = [];
      /** The first few, then "All people". Typing, or having picked one further down, shows more. */
      const group = (name: string, list: PopRow[]) => {
        const some = v || all.has(name) || list.length <= TOP;
        const show = some ? list : list.filter((r, i) => i < TOP || r.sel);
        rows.push(...show.map((r) => ({ ...r, group: name })));
        if (show.length < list.length)
          rows.push({
            ...actionRow(`all:${name}`, 'down', `All ${name.toLowerCase()}`, () => all.add(name)),
            group: name,
          });
      };
      if (!v && activeCount(f, fixed))
        rows.push(
          actionRow('clear', 'close', 'Clear all filters', () => now().setFilter(NO_FILTER)),
        );
      if (!fixed.fav && has.fav && ok('favourites'))
        rows.push({
          ...actionRow('fav', 'heart', 'Only favourites', () => e.setFilter({ ...f, fav: !f.fav })),
          sel: f.fav,
        });
      group(
        'People',
        has.people.filter(ok).map((n) => ({
          key: `who:${n}`,
          node: iconed('person', n),
          sel: f.people.includes(n),
          run: () => e.setFilter({ ...f, people: flip(f.people, n) }),
        })),
      );
      if (!fixed.space)
        group(
          'Spaces',
          has.spaces
            .flatMap((id) => e.spaces.filter((x) => x.id === id && ok(x.name)))
            .map((s) => ({
              key: `space:${s.id}`,
              node: (
                <>
                  <Dot c={s.color} />
                  <span className="sname">{s.name}</span>
                </>
              ),
              sel: f.spaces.includes(s.id),
              run: () => e.setFilter({ ...f, spaces: flip(f.spaces, s.id) }),
            })),
        );
      group(
        'Tags',
        has.tags.filter(ok).map((t) => ({
          key: `tag:${t}`,
          node: <Tag t={t} />,
          sel: f.tags.includes(t),
          run: () => e.setFilter({ ...f, tags: flip(f.tags, t) }),
        })),
      );
      group(
        'Chapters',
        has.events
          .flatMap((id) => e.events.filter((x) => x.id === id && ok(x.name)))
          .map((ev) =>
            eventRow(ev, f.events.includes(ev.id), () =>
              e.setFilter({ ...f, events: flip(f.events, ev.id) }),
            ),
          ),
      );
      return rows;
    },
  });
}
