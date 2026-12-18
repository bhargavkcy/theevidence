import { describe, expect, it } from 'vitest';
import { DEFAULT_SPACES, type Memory, type MemoryEvent } from '@evidence/core';
import {
  bucket,
  heldWeeks,
  sameWeek,
  weekKey,
  eventDates,
  filterChoices,
  inEvent,
  matches,
  NO_FILTER,
  passes,
  plainQuery,
  spacesOf,
  stamp,
  toMem,
} from '@/features/evidence/lib/memory';

const memory = (over: Partial<Memory> = {}): Memory => ({
  id: 'a',
  kind: 'note',
  title: '',
  text: 'Tea on the balcony',
  photos: [],
  tags: [],
  people: [],
  spaceId: 'joys',
  eventId: null,
  date: '2026-06-01',
  time: '21:04',
  saidBy: null,
  howWeMet: null,
  personStatus: null,
  isFavorite: false,
  isQuiet: false,
  isExample: false,
  createdAt: '2026-06-01T15:34:00.000Z',
  updatedAt: '2026-06-01T15:34:00.000Z',
  ...over,
});
const trip: MemoryEvent = {
  id: 'e1',
  name: 'Goa',
  color: 'sky',
  startDate: '2026-05-01',
  endDate: '2026-05-09',
};
const mem = (m: Memory, events: MemoryEvent[] = []) => toMem(m, [...DEFAULT_SPACES], events);

describe('what may come back on its own (PRD P2 / R2)', () => {
  it('never brings back hidden or grief-sensitive memories', () => {
    expect(mem(memory()).back).toBe(true);
    expect(mem(memory({ isQuiet: true })).back).toBe(false);
    expect(mem(memory({ kind: 'person', personStatus: 'passedAway' })).back).toBe(false);
    expect(mem(memory({ kind: 'person', personStatus: 'notInMyLife' })).back).toBe(false);
    expect(mem(memory({ kind: 'person', personStatus: 'inMyLife' })).back).toBe(true);
  });
});

describe('dates', () => {
  it('shows a 12-hour time with AM or PM when there is one', () => {
    expect(stamp(mem(memory()))).toBe('1 Jun 2026 · 9:04 PM');
  });

  it('never makes a time up', () => {
    expect(stamp(mem(memory({ time: null })))).toBe('1 Jun 2026');
    expect(stamp(mem(memory({ time: 'night' })))).toBe('1 Jun 2026 · Night');
  });

  it('groups the feed by how long ago it was', () => {
    const now = new Date(2026, 11, 17, 1);
    expect(bucket(new Date(2026, 11, 17, 0, 5), now)).toBe('Today');
    expect(bucket(new Date(2026, 11, 16, 23, 59), now)).toBe('Yesterday');
    expect(bucket(new Date(2026, 8, 2), now)).toBe('September 2026');
  });
});

describe('spaces', () => {
  it('shows the starting four until she changes one', () => {
    expect(spacesOf([]).map((s) => s.id)).toEqual(['kind', 'humans', 'joys', 'wins']);
    expect(spacesOf([]).find((s) => s.id === 'joys')?.tags).toContain('Food');
  });

  it('shows her own spaces in her order', () => {
    const own = [
      { id: 's2', name: 'Garden', color: 'moss', order: 1 },
      { id: 'kind', name: 'Kind Words', color: 'kw', order: 0 },
    ];
    expect(spacesOf(own).map((s) => s.id)).toEqual(['kind', 's2']);
    expect(spacesOf(own)[1]?.prompt).toBe('What do you want to keep here?');
  });

  it('keeps a memory in no space, or in a space that is gone, out of every space', () => {
    expect(mem(memory({ spaceId: null })).space).toBeNull();
    expect(mem(memory({ spaceId: 'gone' })).space).toBeNull();
    expect(mem(memory()).space).toBe('joys');
  });
});

describe('events', () => {
  it('holds what was tagged with it and what happened in its days', () => {
    expect(inEvent(mem(memory({ date: '2026-05-04' }), [trip]), trip)).toBe(true);
    expect(inEvent(mem(memory(), [trip]), trip)).toBe(false);
    const tagged = mem(memory({ eventId: 'e1' }), [trip]);
    expect(inEvent(tagged, trip)).toBe(true);
    expect(passes(tagged, { ...NO_FILTER, events: ['e1'] }, [trip])).toBe(true);
  });

  it('writes one day, a stretch, and one still going', () => {
    expect(eventDates({ ...trip, endDate: trip.startDate })).toBe('1 May 2026');
    expect(eventDates(trip)).toBe('1 – 9 May 2026');
    expect(eventDates({ ...trip, endDate: '2026-07-01' })).toBe('May 2026 – Jul 2026');
    expect(eventDates({ ...trip, endDate: null })).toBe('May 2026 – now');
  });

  it('forgets a removed event without losing the memory', () => {
    expect(mem(memory({ eventId: 'gone' })).ev).toBeNull();
  });
});

describe('search', () => {
  it('finds words, people, tags, the month, and the space and event names', () => {
    const m = mem(memory({ people: ['Amma'], tags: ['Home'], eventId: 'e1' }), [trip]);
    const find = (q: string) => matches(m, plainQuery(q), spacesOf([]), [trip]);
    expect(find('balcony')).toBe(true);
    expect(find('amma')).toBe(true);
    expect(find('#home')).toBe(true);
    expect(find('June')).toBe(true);
    expect(find('little moments')).toBe(true);
    expect(find('goa')).toBe(true);
    expect(find('office')).toBe(false);
  });
});

describe('weeks with a hard memory', () => {
  it('keeps the whole week from coming back on its own', () => {
    const hard = mem(memory({ id: 'h', date: '2026-09-09', isQuiet: true }));
    const same = mem(memory({ id: 's', date: '2026-09-11' }));
    const other = mem(memory({ id: 'o', date: '2026-09-20' }));
    const held = heldWeeks([hard, same, other]);
    expect(held.has(weekKey(same.when))).toBe(true);
    expect(held.has(weekKey(other.when))).toBe(false);
    expect(sameWeek(same, [hard, same, other]).map((m) => m.id)).toEqual([]);
  });
});

describe('a page filter', () => {
  it('offers only what the page holds, keeps picked ones, and skips switches that change nothing', () => {
    const a = mem(memory({ id: 'a', people: ['Amma'], tags: ['home'] }));
    const b = mem(memory({ id: 'b', people: ['Amma', 'Riya'], tags: ['work', 'home'] }));
    const has = filterChoices([a, b], { ...NO_FILTER, tags: ['gone'] }, []);
    expect(has.people).toEqual(['Amma', 'Riya']);
    expect(has.tags).toEqual(['home', 'work', 'gone']);
    expect(has.kinds).toEqual([]);
    expect(has.fav).toBe(false);
  });
});
