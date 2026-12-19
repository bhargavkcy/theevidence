/**
 * A stored Memory as the interface thinks of it: one memory with a moment in time, a space, tags,
 * people and maybe an event. Pure functions only, so the rules can be tested without a browser.
 */

import {
  comesBack,
  DEFAULT_SPACES,
  localDay,
  localTime,
  type Memory,
  type MemoryEvent,
  type Photo,
  type Space as StoredSpace,
} from '@evidence/core';
import { builtIn } from './sections';

export type MemType = Memory['kind'];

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
  /** Not back only because its person or chapter is silenced. */
  silenced: boolean;
  tags: string[];
  people: string[];
  ev: string | null;
  images: Photo[];
  /** A voice note kept with it. */
  voice: { id: string; ms: number } | null;
  from: string;
  met: string;
  title: string;
  text: string;
  sample: boolean;
  createdAt: string;
  /** Its own words, date, tags and people, made plain once so Search stays quick. */
  find: string;
}

export interface Space extends StoredSpace {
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

/** Her spaces in order: the starting four until she changes one. */
export const spacesOf = (stored: StoredSpace[]): Space[] =>
  (stored.length ? [...stored].sort((a, b) => a.order - b.order) : DEFAULT_SPACES).map((s) => ({
    ...builtIn(s.id),
    ...s,
  }));

/* ---------- Dates: the full date, always; a 12-hour time only when one was given ---------- */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const isoDay = localDay;
export const isoTime = localTime;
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
// One formatter for all: toMem writes this for every memory.
const FULL = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const fullDate = (d: Date) => FULL.format(d);
export const timeOf = (m: Mem) => (m.night ? 'Night' : m.time ? clock(m.when) : '');
export const stamp = (m: Mem) => [dateOf(m.when), timeOf(m)].filter(Boolean).join(' · ');
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** "Thu 17 Dec 2026 · 10:40 PM": the date at the top of an open memory. */
export const dayStamp = (m: Mem) =>
  [`${WD[m.when.getDay()]} ${dateOf(m.when)}`, timeOf(m)].filter(Boolean).join(' · ');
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
/** The month a week belongs to: the one holding most of its days. */
export const weekMonth = (monday: Date) => monthLong(addDays(monday, 3));
export const range = (a: Date, b: Date) =>
  `${a.getMonth() === b.getMonth() ? a.getDate() : dayMonth(a)} – ${dayMonth(b)}`;

/** The heading a memory sits under in the feed. */
export function bucket(d: Date, now = new Date()): string {
  const noon = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate(), 12).getTime();
  const days = Math.round((noon(now) - noon(d)) / 864e5);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  // Weeks start on Monday here as they do in Moments and Your story.
  if (weekKey(d) === weekKey(now)) return 'Earlier this week';
  if (weekKey(d) === weekKey(addDays(now, -7))) return 'Last week';
  return monthLong(d);
}

/* ---------- Memory → what the screen shows ---------- */
export function toMem(m: Memory, spaces: StoredSpace[], events: MemoryEvent[]): Mem {
  const night = m.time === 'night';
  const time = night ? '' : (m.time ?? '');
  const when = dayAt(m.date, time, night);
  const from = m.saidBy ?? '';
  const met = m.howWeMet ?? '';
  return {
    id: m.id,
    when,
    day: m.date,
    time,
    night,
    type: m.kind,
    space: spaces.some((s) => s.id === m.spaceId) ? m.spaceId : null,
    fav: m.isFavorite,
    quiet: m.isQuiet,
    back: comesBack(m),
    silenced: false,
    tags: m.tags,
    people: m.people,
    ev: events.some((e) => e.id === m.eventId) ? m.eventId : null,
    images: m.photos,
    voice: m.voice ?? null,
    from,
    met,
    title: m.title,
    text: m.text,
    sample: m.isExample,
    createdAt: m.createdAt,
    find: plain([m.text, m.title, from, met, fullDate(when), ...m.tags, ...m.people].join(' ')),
  };
}

/** A person or a chapter she silenced takes all its memories with it, old and new. */
export function silence(m: Mem, people: string[], events: MemoryEvent[]): Mem {
  const hit = m.people.some((n) => people.includes(n)) || events.some((e) => inEvent(m, e));
  return m.back && hit ? { ...m, back: false, silenced: true } : m;
}

/**
 * For a hard day: up to five things of her own, ones not shown lately first. Never an example,
 * and never anything she kept from coming back.
 */
export function proofPicks(mems: Mem[], seen: ReadonlySet<string>, rnd = Math.random): Mem[] {
  return mems
    .filter((m) => m.back && !m.sample)
    .map((m) => ({ m, k: rnd() + (m.fav ? 0.2 : 0) + (seen.has(m.id) ? 0 : 2) }))
    .sort((a, b) => b.k - a.k)
    .slice(0, 5)
    .map((x) => x.m);
}

export const newestFirst = (a: Mem, b: Mem) =>
  b.when.getTime() - a.when.getTime() || b.createdAt.localeCompare(a.createdAt);

/* ---------- Events ---------- */
export const oneDay = (e: MemoryEvent) => e.startDate === e.endDate;
export const eventEnd = (e: MemoryEvent) => e.endDate ?? isoDay(new Date());
export const eventDates = (e: MemoryEvent) =>
  oneDay(e)
    ? dateOf(dayAt(e.startDate))
    : e.endDate?.slice(0, 7) === e.startDate.slice(0, 7)
      ? `${range(dayAt(e.startDate), dayAt(e.endDate))} ${e.startDate.slice(0, 4)}`
      : `${monthYear(dayAt(e.startDate))} – ${e.endDate ? monthYear(dayAt(e.endDate)) : 'now'}`;
export const inDays = (day: string, e: MemoryEvent) => day >= e.startDate && day <= eventEnd(e);
export const inEvent = (m: Mem, e: MemoryEvent) => m.ev === e.id || inDays(m.day, e);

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
/** Made plain the same way as each memory's `find`. */
export const plainQuery = (q: string) => plain(q.trim().replace(/^#/, ''));
/** `query` comes from plainQuery, once per search, not once per memory. */
export function matches(m: Mem, query: string, spaces: Space[], events: MemoryEvent[]): boolean {
  if (m.find.includes(query)) return true;
  const place = [
    spaces.find((s) => s.id === m.space)?.name,
    events.find((e) => e.id === m.ev)?.name,
  ];
  return plain(place.filter(Boolean).join(' ')).includes(query);
}

/* ---------- Filter ---------- */
export interface Filter {
  fav: boolean;
  kind: 'photos' | 'words' | null;
  spaces: string[];
  events: string[];
  people: string[];
  tags: string[];
  /** A day or a stretch, as "YYYY-MM-DD"; one day when both are the same. */
  from: string | null;
  to: string | null;
}
export const NO_FILTER: Filter = {
  fav: false,
  kind: null,
  spaces: [],
  events: [],
  people: [],
  tags: [],
  from: null,
  to: null,
};
export const passes = (m: Mem, f: Filter, events: MemoryEvent[]) =>
  (!f.fav || m.fav) &&
  (!f.kind || (f.kind === 'photos') === m.images.length > 0) &&
  (!f.spaces.length || f.spaces.includes(m.space ?? '')) &&
  (!f.events.length || events.some((e) => f.events.includes(e.id) && inEvent(m, e))) &&
  (!f.people.length || f.people.some((n) => m.people.includes(n))) &&
  (!f.tags.length || f.tags.some((t) => m.tags.includes(t))) &&
  (!f.from || m.day >= f.from) &&
  (!f.to || m.day <= f.to);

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
export function filterChoices(base: Mem[], f: Filter, events: MemoryEvent[]) {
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

/** How long a slide stays: 3 seconds and 0.4 for each word, and never under 8. */
export const readMs = (m: Mem) =>
  Math.max(8000, 3000 + 400 * `${m.title} ${m.text}`.trim().split(/\s+/).length);

/**
 * Weeks that hold a memory she kept out of Moments. Nothing from those weeks comes back on its
 * own, so a good memory never brings the hard one with it ("one year ago this week").
 */
export const heldWeeks = (mems: Mem[]) =>
  new Set(mems.filter((m) => !m.back && !m.silenced).map((m) => weekKey(m.when)));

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

/** A number in [0, 1) that is the same all day for one memory, and different tomorrow. */
export const daily = (id: string, day = new Date().toDateString()) => {
  let h = 2166136261;
  for (const c of id + day) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 2 ** 32;
};

/** People or tags, the ones in her newest memories first. */
export const recentNames = (mems: Mem[], of: (m: Mem) => string[]) => [
  ...new Set([...mems].sort(newestFirst).flatMap(of)),
];

/** Her tags, the most used first. */
export function topTags(mems: Mem[]): string[] {
  const count = new Map<string, number>();
  for (const m of mems) for (const t of m.tags) count.set(t, (count.get(t) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).map(([t]) => t);
}

/** Pinned spaces first, in the order she pinned them; a pin of a deleted space is ignored. */
export const pinnedFirst = <S extends { id: string }>(all: S[], pins: string[]): S[] => [
  ...pins.flatMap((id) => all.find((s) => s.id === id) ?? []),
  ...all.filter((s) => !pins.includes(s.id)),
];
