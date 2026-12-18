/**
 * A stored Post as the interface thinks of it: one memory with a moment in time, a space, tags,
 * people and maybe an event. Pure functions only, so the rules can be tested without a browser.
 */

import { flairsOf, isSensitive, SECTION_IDS } from '@evidence/core';
import type { EventRecord, Extra, Library, SpaceRecord } from './library-schema';
import { flairOf } from './sections';
import { toISODate } from './format';
import type { ImageRef, Post, SectionId } from './types';

export type MemType = 'quote' | 'note' | 'photo' | 'win' | 'person';

export interface Mem {
  id: string;
  /** Sorts and groups the memory. With no known time it is noon; that noon is never shown. */
  when: Date;
  day: string;
  /** "21:04", or empty when no time was given. */
  time: string;
  night: boolean;
  type: MemType;
  space: string | null;
  fav: boolean;
  quiet: boolean;
  /** Allowed to come back on its own (Moments, Remember this?, proof). */
  back: boolean;
  tags: string[];
  people: string[];
  ev: string | null;
  images: ImageRef[];
  /** A voice note kept with it. */
  voice: { id: string; ms: number } | null;
  from: string;
  met: string;
  title: string;
  text: string;
  sample: boolean;
  createdAt: string;
}

export interface Space extends SpaceRecord {
  prompt: string;
  tags: string[];
}

/* ---------- Spaces ---------- */
export const COLOURS = [
  ['kw', 'Saffron'],
  ['people', 'Blue-gray'],
  ['little', 'Iguana'],
  ['wins', 'Gold'],
  ['sky', 'Slate'],
  ['plum', 'Lilac'],
  ['moss', 'Olive'],
  ['stone', 'Stone'],
] as const;

const BUILT_IN: Record<SectionId, Space> = {
  kind: {
    id: 'kind',
    name: 'Kind Words',
    c: 'kw',
    prompt: 'What did someone say that stayed with you?',
    tags: ['Work', 'Courage'],
  },
  humans: {
    id: 'humans',
    name: 'People',
    c: 'people',
    prompt: 'Who do you want to remember, and why?',
    tags: [],
  },
  joys: {
    id: 'joys',
    name: 'Little Moments',
    c: 'little',
    prompt: 'What small moment felt like something today?',
    tags: ['Home', 'Food', 'Travel', 'Firsts'],
  },
  wins: {
    id: 'wins',
    name: 'My Wins',
    c: 'wins',
    prompt: 'What did you do that you’re proud of?',
    tags: ['Work', 'Courage', 'Learning', 'Health'],
  },
  // Spaces from the earlier design. They show only while they hold something.
  through: {
    id: 'through',
    name: 'I Got Through It',
    c: 'stone',
    prompt: 'What did you get through?',
    tags: [],
  },
  loved: {
    id: 'loved',
    name: 'My People',
    c: 'plum',
    prompt: 'What did someone you love do?',
    tags: [],
  },
  ideas: { id: 'ideas', name: 'My Ideas', c: 'sky', prompt: 'What’s the idea?', tags: [] },
};
const DEFAULTS: SectionId[] = ['kind', 'humans', 'joys', 'wins'];

export const isSection = (id: string | null): id is SectionId =>
  (SECTION_IDS as readonly (string | null)[]).includes(id);

export function spacesOf(lib: Library, posts: Post[]): Space[] {
  const list: Space[] = lib.spaces.length
    ? lib.spaces.map((s) => ({
        prompt: 'What do you want to keep here?',
        tags: [],
        ...(isSection(s.id) ? BUILT_IN[s.id] : {}),
        ...s,
      }))
    : DEFAULTS.map((id) => BUILT_IN[id]);
  for (const p of posts)
    if (lib.extras[p.id]?.s === undefined && !list.some((s) => s.id === p.section))
      list.push(BUILT_IN[p.section]);
  return list;
}

/* ---------- Dates: the full date, always; a 12-hour time only when one was given ---------- */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const isoDay = toISODate;
export const isoTime = (d: Date) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
export const dayAt = (day: string, time = '', night = false) =>
  new Date(`${day}T${time || (night ? '22:00' : '12:00')}`);
export const dayOk = (v: string) =>
  /^\d{4}-\d\d-\d\d$/.test(v) && v >= '1900' && v <= isoDay(new Date());
export const monthYear = (d: Date) => `${MON[d.getMonth()]} ${d.getFullYear()}`;
export const dateOf = (d: Date) => `${d.getDate()} ${monthYear(d)}`;
export const dayMonth = (d: Date) => `${d.getDate()} ${MON[d.getMonth()]}`;
export const clock = (d: Date) =>
  d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
export const monthLong = (d: Date) =>
  d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const fullDate = (d: Date) =>
  d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
export const timeOf = (m: Mem) => (m.night ? 'Night' : m.time ? clock(m.when) : '');
export const stamp = (m: Mem) => [dateOf(m.when), timeOf(m)].filter(Boolean).join(' · ');
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** "Thu 17 Dec 2026 · 10:40 PM": the date at the top of an open memory. */
export const dayStamp = (m: Mem) =>
  [`${WD[m.when.getDay()]} ${dateOf(m.when)}`, timeOf(m)].filter(Boolean).join(' · ');
export const fullStamp = (m: Mem) => [fullDate(m.when), timeOf(m)].filter(Boolean).join(' · ');
export const addDays = (d: Date, n: number) => {
  const t = new Date(d);
  t.setDate(t.getDate() + n);
  return t;
};
export const mondayOf = (d: Date) => {
  const t = new Date(d);
  t.setHours(12, 0, 0, 0);
  return addDays(t, -((t.getDay() + 6) % 7));
};
export const weekKey = (d: Date) => isoDay(mondayOf(d));
export const range = (a: Date, b: Date) =>
  `${a.getMonth() === b.getMonth() ? a.getDate() : dayMonth(a)} – ${dayMonth(b)}`;

/** The heading a memory sits under in the feed. */
export function bucket(d: Date, now = new Date()): string {
  const noon = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate(), 12).getTime();
  const days = Math.round((noon(now) - noon(d)) / 864e5);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return 'Earlier this week';
  if (days < 14) return 'Last week';
  return monthLong(d);
}

/* ---------- Post → memory ---------- */
function typeOf(p: Post, x: Extra): MemType {
  const has = p.images.length > 0;
  const want =
    x.k ??
    (p.section === 'humans' && p.title
      ? 'person'
      : p.section === 'kind' && p.body && !p.title
        ? 'quote'
        : p.section === 'wins' && p.title
          ? 'win'
          : 'note');
  if (want === 'quote' ? p.body : want === 'win' || want === 'person' ? p.title : false)
    return want;
  return has ? 'photo' : 'note';
}

export function toMem(p: Post, lib: Library, spaces: Space[]): Mem {
  const x = lib.extras[p.id] ?? {};
  const made = new Date(p.createdAt);
  // With nothing recorded, the moment it was written is its time only if it was written that day.
  const t = x.t ?? (isoDay(made) === p.occurredAt ? isoTime(made) : '');
  const night = t === 'night';
  const time = night ? '' : t;
  const type = typeOf(p, x);
  const space = x.s === undefined ? p.section : x.s;
  return {
    id: p.id,
    when: dayAt(p.occurredAt, time, night),
    day: p.occurredAt,
    time,
    night,
    type,
    space: spaces.some((s) => s.id === space) ? space : null,
    fav: p.favorite,
    quiet: p.resting,
    back: !p.resting && !isSensitive(p),
    tags: [...new Set(flairsOf(p).map((f) => flairOf(p.section, f)?.label ?? f))],
    people: p.people,
    ev: lib.events.some((e) => e.id === x.e) ? (x.e ?? null) : null,
    images: p.images,
    voice: x.v ?? null,
    // Older kind words kept who said it as a person.
    from: type === 'quote' ? p.metAt || (x.k ? '' : p.people.join(', ')) : '',
    met: type === 'person' ? (p.metAt ?? '') : '',
    title: p.title,
    text: p.body,
    sample: !!p.sample,
    createdAt: p.createdAt,
  };
}

export const newestFirst = (a: Mem, b: Mem) =>
  b.when.getTime() - a.when.getTime() || b.createdAt.localeCompare(a.createdAt);

/** Where a space lives in storage: the server needs one of its own sections. */
export const placeOf = (
  space: string | null,
): { section: SectionId; s: string | null | undefined } =>
  isSection(space) ? { section: space, s: undefined } : { section: 'joys', s: space };

/* ---------- Events ---------- */
export const oneDay = (e: EventRecord) => e.from === e.to;
export const eventEnd = (e: EventRecord) => e.to ?? isoDay(new Date());
export const eventDates = (e: EventRecord) =>
  oneDay(e)
    ? dateOf(dayAt(e.from))
    : e.to?.slice(0, 7) === e.from.slice(0, 7)
      ? `${range(dayAt(e.from), dayAt(e.to))} ${e.from.slice(0, 4)}`
      : `${monthYear(dayAt(e.from))} – ${e.to ? monthYear(dayAt(e.to)) : 'now'}`;
export const inDays = (day: string, e: EventRecord) => day >= e.from && day <= eventEnd(e);
export const inEvent = (m: Mem, e: EventRecord) => m.ev === e.id || inDays(m.day, e);

/* ---------- Words, people, tags ---------- */
export const cleanName = (v: string) =>
  v.replace(/^@+/, '').replace(/\s+/g, ' ').trim().slice(0, 40);
export const cleanTag = (v: string) =>
  v.replace(/^#+/, '').replace(/\s+/g, ' ').trim().slice(0, 24);
export const nameRe = (n: string) =>
  new RegExp(
    `(?<![\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`,
    'u',
  );
export const named = (m: Mem, n: string) =>
  [m.title, m.text, m.from].some((t) => !!t && nameRe(n).test(t));
export const tagHue = (t: string) => [...t].reduce((a, c) => a + c.charCodeAt(0), 0) % 6;
export const sizeOf = (t: string) => (t.length < 62 ? 'short' : t.length > 130 ? 'long' : '');
export const flip = <T>(a: T[], x: T) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);
export function gist(m: Mem): string {
  const t = m.title || m.text || 'A photo';
  return t.length > 70 ? `${t.slice(0, 70).replace(/\s\S*$/, '')}…` : t;
}
export const plain = (t: string) =>
  t.toLowerCase().replace(/’/g, "'").normalize('NFD').replace(/\p{M}/gu, '');
export function matches(m: Mem, query: string, spaces: Space[], events: EventRecord[]): boolean {
  const hay = [
    m.text,
    m.title,
    m.from,
    m.met,
    spaces.find((s) => s.id === m.space)?.name,
    events.find((e) => e.id === m.ev)?.name,
    fullDate(m.when),
    ...m.tags,
    ...m.people,
  ];
  return plain(hay.filter(Boolean).join(' ')).includes(plain(query.trim().replace(/^#/, '')));
}

/* ---------- Filter ---------- */
export interface Filter {
  fav: boolean;
  kind: 'photos' | 'words' | null;
  spaces: string[];
  events: string[];
  people: string[];
  tags: string[];
}
export const NO_FILTER: Filter = {
  fav: false,
  kind: null,
  spaces: [],
  events: [],
  people: [],
  tags: [],
};
export const passes = (m: Mem, f: Filter, events: EventRecord[]) =>
  (!f.fav || m.fav) &&
  (!f.kind || (f.kind === 'photos') === m.images.length > 0) &&
  (!f.spaces.length || f.spaces.includes(m.space ?? '')) &&
  (!f.events.length || events.some((e) => f.events.includes(e.id) && inEvent(m, e))) &&
  (!f.people.length || f.people.some((n) => m.people.includes(n))) &&
  (!f.tags.length || f.tags.some((t) => m.tags.includes(t)));

/** The memories a page holds before its own filter. */
export function pageMems(view: string, mems: Mem[]): Mem[] {
  if (view === 'fav') return mems.filter((m) => m.fav);
  if (view === 'moments') return mems.filter((m) => m.back);
  if (view.startsWith('space:')) return mems.filter((m) => m.space === view.slice(6));
  return mems;
}

/** Most used first. */
export const byUse = (keys: string[]) => {
  const count = new Map<string, number>();
  for (const k of keys) count.set(k, (count.get(k) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).map(([k]) => k);
};
const keep = (list: string[], picked: string[]) => [
  ...list,
  ...picked.filter((x) => !list.includes(x)),
];

/**
 * What a page's filter offers: only what its own memories hold, most used first.
 * A choice already picked stays, so it can always be taken off. A switch that
 * would change nothing (every memory has photos, say) isn't offered.
 */
export function filterChoices(base: Mem[], f: Filter, events: EventRecord[]) {
  const photos = base.filter((m) => m.images.length).length;
  return {
    fav: f.fav || base.some((m) => m.fav),
    kinds: (['photos', 'words'] as const).filter(
      (k) => f.kind === k || (photos > 0 && photos < base.length),
    ),
    spaces: keep(byUse(base.flatMap((m) => (m.space ? [m.space] : []))), f.spaces),
    events: keep(
      byUse(base.flatMap((m) => events.filter((e) => inEvent(m, e)).map((e) => e.id))),
      f.events,
    ),
    people: keep(byUse(base.flatMap((m) => m.people)), f.people),
    tags: keep(topTags(base), f.tags),
  };
}

/** How long a slide stays: long enough to read, 8 to 14 seconds. */
export const readMs = (m: Mem) =>
  Math.min(14000, Math.max(8000, 4000 + (m.title + m.text).length * 45));

/**
 * Weeks that hold a memory she kept out of Moments. Nothing from those weeks comes back on its
 * own, so a good memory never brings the hard one with it ("one year ago this week").
 */
export const heldWeeks = (mems: Mem[]) =>
  new Set(mems.filter((m) => !m.back).map((m) => weekKey(m.when)));

/** Memories from the same week as this one, nearest in time first, never the held ones. */
export const sameWeek = (m: Mem, mems: Mem[], n = 3) =>
  mems
    .filter((x) => x.id !== m.id && x.back && weekKey(x.when) === weekKey(m.when))
    .sort(
      (a, b) =>
        Math.abs(a.when.getTime() - m.when.getTime()) -
        Math.abs(b.when.getTime() - m.when.getTime()),
    )
    .slice(0, n);

/** Her tags, the most used first. */
export function topTags(mems: Mem[]): string[] {
  const count = new Map<string, number>();
  for (const m of mems) for (const t of m.tags) count.set(t, (count.get(t) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).map(([t]) => t);
}
