import { describe, expect, it } from 'vitest';
import type { Post } from '@evidence/core';
import {
  EMPTY_LIBRARY,
  LibrarySchema,
  mergeLibrary,
  withExtra,
  type EventRecord,
  type Library,
} from '@/features/evidence/lib/library-schema';
import {
  bucket,
  heldWeeks,
  sameWeek,
  weekKey,
  eventDates,
  filterChoices,
  inEvent,
  NO_FILTER,
  passes,
  placeOf,
  spacesOf,
  stamp,
  toMem,
} from '@/features/evidence/lib/memory';

const post = (over: Partial<Post> = {}): Post => ({
  id: 'a',
  section: 'joys',
  flair: null,
  title: '',
  body: 'Tea on the balcony',
  images: [],
  people: [],
  occurredAt: '2026-06-01',
  createdAt: new Date(2026, 5, 1, 21, 4).toISOString(),
  updatedAt: new Date(2026, 5, 1, 21, 4).toISOString(),
  favorite: false,
  resting: false,
  ...over,
});
const mem = (p: Post, lib: Library = EMPTY_LIBRARY) => toMem(p, lib, spacesOf(lib, [p]));
const trip: EventRecord = { id: 'e1', name: 'Goa', c: 'sky', from: '2026-05-01', to: '2026-05-09' };

describe('what may come back on its own (PRD P2 / R2)', () => {
  it('never brings back hidden or grief-sensitive memories', () => {
    expect(mem(post()).back).toBe(true);
    expect(mem(post({ resting: true })).back).toBe(false);
    expect(mem(post({ section: 'humans', status: 'memory' })).back).toBe(false);
    expect(mem(post({ section: 'loved', status: 'past' })).back).toBe(false);
  });
});

describe('dates', () => {
  it('shows a 12-hour time with AM or PM when there is one', () => {
    expect(stamp(mem(post()))).toBe('1 Jun 2026 · 9:04 PM');
  });

  it('never makes a time up', () => {
    const older = post({ occurredAt: '2025-09-14' });
    expect(stamp(mem(older))).toBe('14 Sep 2025');
    expect(stamp(mem(post(), withExtra(EMPTY_LIBRARY, 'a', { t: '' })))).toBe('1 Jun 2026');
    expect(stamp(mem(post(), withExtra(EMPTY_LIBRARY, 'a', { t: 'night' })))).toBe(
      '1 Jun 2026 · Night',
    );
  });

  it('groups the feed by how long ago it was', () => {
    const now = new Date(2026, 11, 17, 1);
    expect(bucket(new Date(2026, 11, 17, 0, 5), now)).toBe('Today');
    expect(bucket(new Date(2026, 11, 16, 23, 59), now)).toBe('Yesterday');
    expect(bucket(new Date(2026, 8, 2), now)).toBe('September 2026');
  });
});

describe('spaces', () => {
  it('keeps a memory in no space out of every space', () => {
    const { section, s } = placeOf(null);
    expect(mem(post({ section }), withExtra(EMPTY_LIBRARY, 'a', { s })).space).toBeNull();
  });

  it('puts a memory in a space she made', () => {
    const lib = { ...EMPTY_LIBRARY, spaces: [{ id: 's1', name: 'Garden', c: 'moss' }] };
    const { section, s } = placeOf('s1');
    expect(mem(post({ section }), withExtra(lib, 'a', { s })).space).toBe('s1');
  });

  it('still shows an older space while it holds something', () => {
    const p = post({ section: 'through' });
    expect(mem(p).space).toBe('through');
    expect(spacesOf(EMPTY_LIBRARY, []).some((s) => s.id === 'through')).toBe(false);
  });
});

describe('events', () => {
  it('holds what was tagged with it and what happened in its days', () => {
    const lib = { ...EMPTY_LIBRARY, events: [trip] };
    expect(inEvent(mem(post({ occurredAt: '2026-05-04' }), lib), trip)).toBe(true);
    expect(inEvent(mem(post(), lib), trip)).toBe(false);
    const tagged = mem(post(), withExtra(lib, 'a', { e: 'e1' }));
    expect(inEvent(tagged, trip)).toBe(true);
    expect(passes(tagged, { ...NO_FILTER, events: ['e1'] }, lib.events)).toBe(true);
  });

  it('writes one day, a stretch, and one still going', () => {
    expect(eventDates({ ...trip, to: trip.from })).toBe('1 May 2026');
    expect(eventDates(trip)).toBe('1 – 9 May 2026');
    expect(eventDates({ ...trip, to: '2026-07-01' })).toBe('May 2026 – Jul 2026');
    expect(eventDates({ ...trip, to: null })).toBe('May 2026 – now');
  });

  it('forgets a removed event without losing the memory', () => {
    expect(mem(post(), withExtra(EMPTY_LIBRARY, 'a', { e: 'gone' })).ev).toBeNull();
  });
});

describe('the library record', () => {
  it('reads an empty account and refuses a damaged one', () => {
    expect(LibrarySchema.parse({})).toEqual(EMPTY_LIBRARY);
    expect(LibrarySchema.safeParse({ events: [{ id: 'x', from: 'soon' }] }).success).toBe(false);
  });

  it('restores a backup beside what is here, and what is here wins', () => {
    const here = withExtra({ ...EMPTY_LIBRARY, events: [trip] }, 'a', { t: '09:00' });
    const old = withExtra(
      {
        ...EMPTY_LIBRARY,
        events: [
          { ...trip, name: 'Old name' },
          { ...trip, id: 'e2' },
        ],
      },
      'a',
      { t: '10:00' },
    );
    const both = mergeLibrary(here, old);
    expect(both.events.map((e) => [e.id, e.name])).toEqual([
      ['e1', 'Goa'],
      ['e2', 'Goa'],
    ]);
    expect(both.extras.a?.t).toBe('09:00');
  });
});

describe('weeks with a hard memory', () => {
  it('keeps the whole week from coming back on its own', () => {
    const hard = mem(post({ id: 'h', occurredAt: '2026-09-09', resting: true }));
    const same = mem(post({ id: 's', occurredAt: '2026-09-11' }));
    const other = mem(post({ id: 'o', occurredAt: '2026-09-20' }));
    const held = heldWeeks([hard, same, other]);
    expect(held.has(weekKey(same.when))).toBe(true);
    expect(held.has(weekKey(other.when))).toBe(false);
    expect(sameWeek(same, [hard, same, other]).map((m) => m.id)).toEqual([]);
  });
});

describe('a page filter', () => {
  it('offers only what the page holds, keeps picked ones, and skips switches that change nothing', () => {
    const a = { ...mem(post({ id: 'a', people: ['Amma'] })), tags: ['home'] };
    const b = { ...mem(post({ id: 'b', people: ['Amma', 'Riya'] })), tags: ['work', 'home'] };
    const has = filterChoices([a, b], { ...NO_FILTER, tags: ['gone'] }, []);
    expect(has.people).toEqual(['Amma', 'Riya']);
    expect(has.tags).toEqual(['home', 'work', 'gone']);
    expect(has.kinds).toEqual([]);
    expect(has.fav).toBe(false);
  });
});
