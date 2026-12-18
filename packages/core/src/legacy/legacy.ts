/**
 * Reads data saved before schema 4 (a `Post` plus one shared `library` record) and turns it into
 * the current model. Used wherever old data can still arrive: a browser's device store, an old
 * backup file, and the server's one-time migration. The rules match how the app showed old posts.
 */

import type { Memory, MemoryEvent, MemoryKind, PersonStatus, Space } from '../model/memory';
import { DEFAULT_SPACES } from '../model/memory';

export const LEGACY_SECTIONS = ['kind', 'wins', 'through', 'loved', 'humans', 'ideas', 'joys'] as const;
export type LegacySection = (typeof LEGACY_SECTIONS)[number];

export interface LegacyImage {
  id: string;
  width: number;
  height: number;
  mime: string;
  name?: string | undefined;
  size?: number | undefined;
  undecoded?: boolean | undefined;
}

export interface LegacyPost {
  id: string;
  section: LegacySection;
  flair: string | null;
  flairs?: string[] | undefined;
  title: string;
  body: string;
  images: LegacyImage[];
  people: string[];
  metAt?: string | undefined;
  status?: 'present' | 'memory' | 'past' | undefined;
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
  favorite: boolean;
  resting: boolean;
  sample?: boolean | undefined;
  v?: number | undefined;
}

export interface LegacyLibrary {
  spaces?: { id: string; name: string; c: string }[] | undefined;
  events?: { id: string; name: string; c: string; from: string; to: string | null }[] | undefined;
  extras?:
    | Record<string, { s?: string | null | undefined; k?: MemoryKind | undefined; t?: string | undefined; e?: string | undefined }>
    | undefined;
}

export const isLegacyPost = (x: unknown): x is LegacyPost =>
  typeof x === 'object' && x !== null && 'section' in x && 'body' in x && 'occurredAt' in x;

/** How the old sections looked, for posts that still sit in one. */
const SECTION_SPACES: Record<LegacySection, { name: string; color: string }> = {
  kind: { name: 'Kind Words', color: 'kw' },
  humans: { name: 'People', color: 'people' },
  joys: { name: 'Little Moments', color: 'little' },
  wins: { name: 'My Wins', color: 'wins' },
  through: { name: 'I Got Through It', color: 'stone' },
  loved: { name: 'My People', color: 'plum' },
  ideas: { name: 'My Ideas', color: 'sky' },
};

/** Old tags were ids inside a section; these are the words she saw. */
const TAG_LABELS: Record<LegacySection, Record<string, string>> = {
  kind: { 'thank-you': 'Thank you', 'i-helped': 'I helped someone', 'nice-words': 'Nice words', proud: 'Proud of you', 'shout-out': 'Shout-outs', review: 'Reviews', card: 'Cards & notes' },
  wins: { big: 'Big win', little: 'Little win', work: 'Work', school: 'School', money: 'Money', body: 'Body & health', first: 'First time', tried: 'I tried anyway' },
  through: { health: 'Health', loss: 'Losing someone', heartbreak: 'Heartbreak', mind: 'Mind & feelings', habit: 'Quit a habit', 'hard-times': 'Hard times' },
  loved: { partner: 'Partner', family: 'Family', friends: 'Friends', kids: 'Kids', pets: 'Pets', 'showed-up': 'They showed up', sweet: 'Sweet texts', 'making-up': 'Making up' },
  humans: { teacher: 'Teacher', mentor: 'Mentor', coworker: 'Coworker', stranger: 'Kind stranger', helper: 'Doctor & helper', online: 'Online friend' },
  ideas: { business: 'Business', make: 'Things to make', write: 'Things to write', life: 'Life ideas', question: 'Questions', random: 'Random thoughts' },
  joys: { laugh: 'Made me laugh', pretty: 'Pretty sights', food: 'Good food', cozy: 'Cozy moments', fun: 'Fun days', luck: 'Little luck' },
};

const STATUS: Record<NonNullable<LegacyPost['status']>, PersonStatus | null> = {
  present: 'inMyLife',
  memory: 'passedAway',
  past: 'notInMyLife',
};

const pad = (n: number) => String(n).padStart(2, '0');
const localDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

function kindOf(p: LegacyPost, want: MemoryKind | undefined): MemoryKind {
  const guess =
    want ??
    (p.section === 'humans' && p.title
      ? 'person'
      : p.section === 'kind' && p.body && !p.title
        ? 'quote'
        : p.section === 'wins' && p.title
          ? 'win'
          : 'note');
  if (guess === 'quote' ? p.body : guess === 'win' || guess === 'person' ? p.title : false) return guess;
  return p.images.length ? 'photo' : 'note';
}

/** The spaces she had: her own list, or the starting ones, plus any old section a post still sits in. */
export function spacesFromLegacy(lib: LegacyLibrary, posts: LegacyPost[]): Space[] {
  const list: Space[] = lib.spaces?.length
    ? lib.spaces.map((s, order) => ({ id: s.id, name: s.name, color: s.c, order }))
    : DEFAULT_SPACES.map((s) => ({ ...s }));
  for (const p of posts)
    if (lib.extras?.[p.id]?.s === undefined && !list.some((s) => s.id === p.section))
      list.push({ id: p.section, ...SECTION_SPACES[p.section], order: list.length });
  return list;
}

export function eventsFromLegacy(lib: LegacyLibrary): MemoryEvent[] {
  return (lib.events ?? []).map((e) => ({
    id: e.id,
    name: e.name,
    color: e.c,
    startDate: e.from,
    endDate: e.to,
  }));
}

export function memoryFromLegacy(
  p: LegacyPost,
  lib: LegacyLibrary,
  spaces: Space[],
  events: MemoryEvent[],
): Memory {
  const x = lib.extras?.[p.id] ?? {};
  const made = new Date(p.createdAt);
  // With no time recorded, the moment it was written is its time only if written that same day.
  const t = x.t ?? (localDay(made) === p.occurredAt ? localTime(made) : '');
  const kind = kindOf(p, x.k);
  const space = x.s === undefined ? p.section : x.s;
  const labels = TAG_LABELS[p.section] ?? {};
  const flairs = p.flairs?.length ? p.flairs : p.flair ? [p.flair] : [];
  // Older kind words kept who said it as a tagged person.
  const saidBy = kind === 'quote' ? p.metAt || (x.k ? '' : p.people.join(', ')) : '';
  return {
    id: p.id,
    kind,
    title: p.title,
    text: p.body,
    photos: p.images.map((im) => ({
      id: im.id,
      width: im.width,
      height: im.height,
      type: im.mime,
      fileName: im.name ?? null,
      sizeBytes: im.size ?? null,
      hasPreview: !im.undecoded,
    })),
    tags: [...new Set(flairs.map((f) => labels[f] ?? f))],
    people: p.people,
    spaceId: space !== null && spaces.some((s) => s.id === space) ? space : null,
    eventId: x.e && events.some((e) => e.id === x.e) ? x.e : null,
    date: p.occurredAt,
    time: t || null,
    saidBy: saidBy || null,
    howWeMet: kind === 'person' ? p.metAt || null : null,
    personStatus: p.status ? STATUS[p.status] : null,
    isFavorite: p.favorite,
    isQuiet: p.resting,
    isExample: !!p.sample,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

/** Everything at once: old posts and their library in, the current model out. */
export function fromLegacy(posts: LegacyPost[], lib: LegacyLibrary) {
  const spaces = spacesFromLegacy(lib, posts);
  const events = eventsFromLegacy(lib);
  return { memories: posts.map((p) => memoryFromLegacy(p, lib, spaces, events)), spaces, events };
}
