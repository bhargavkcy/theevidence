/**
 * The data model every app and the backend share. One memory is one record: everything about it
 * lives here, nothing in side tables. Every key is always present; "none" is null, never missing.
 */

/** Bump when a stored shape changes, and teach `legacy.ts` (or a new step) to read the old one. */
export const SCHEMA_VERSION = 4;

export const MEMORY_KINDS = ['note', 'quote', 'photo', 'win', 'person'] as const;
export type MemoryKind = (typeof MEMORY_KINDS)[number];

/** How a person in a `person` memory relates to her now. Only `inMyLife` ever comes back on its own. */
export const PERSON_STATUSES = ['inMyLife', 'passedAway', 'notInMyLife'] as const;
export type PersonStatus = (typeof PERSON_STATUSES)[number];

export interface Photo {
  id: string;
  width: number;
  height: number;
  /** File type, e.g. "image/jpeg". */
  type: string;
  fileName: string | null;
  sizeBytes: number | null;
  /** False when no thumbnail could be made (e.g. HEIC on Windows). The original is still kept. */
  hasPreview: boolean;
}

/** A kept recording, stored with the photos under its own id. */
export interface VoiceNote {
  id: string;
  /** Length in milliseconds. */
  ms: number;
}

export interface Memory {
  id: string;
  kind: MemoryKind;
  /** A win's or a person's heading. Empty for other kinds. */
  title: string;
  text: string;
  photos: Photo[];
  voice?: VoiceNote | undefined;
  tags: string[];
  /** People added with @. */
  people: string[];
  spaceId: string | null;
  eventId: string | null;
  /** The day it happened, YYYY-MM-DD. */
  date: string;
  /** "21:04", "night", or null when she gave no time. */
  time: string | null;
  /** Quotes only: who said it. */
  saidBy: string | null;
  /** People only: how they met. */
  howWeMet: string | null;
  /** People only. */
  personStatus: PersonStatus | null;
  isFavorite: boolean;
  /** Kept, but never comes back on its own (slideshow, Moments). */
  isQuiet: boolean;
  /** Example content, removable in one tap. */
  isExample: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Space {
  id: string;
  name: string;
  /** A palette name from DESIGN.md, e.g. "kw" or "sky". */
  color: string;
  /** Position in the sidebar, smallest first. */
  order: number;
}

/** An event is one day or a stretch of time, the same thing as a chapter in Your story. */
export interface MemoryEvent {
  id: string;
  name: string;
  color: string;
  startDate: string;
  /** Same as startDate for one day; null while it is still going. */
  endDate: string | null;
}

export const APPEARANCES = ['system', 'light', 'dark'] as const;
export type Appearance = (typeof APPEARANCES)[number];

/** Per-account settings, the same on every device. */
export interface Settings {
  appearance: Appearance;
  /** People whose memories never come back on their own, by name. Still there to find. */
  silencedPeople: string[];
  /** The same for a chapter, by event id. */
  silencedEvents: string[];
}
export const DEFAULT_SETTINGS: Settings = {
  appearance: 'system',
  silencedPeople: [],
  silencedEvents: [],
};

/** The spaces a new account starts with. They are written down the first time she changes one. */
export const DEFAULT_SPACES: readonly Space[] = [
  { id: 'kind', name: 'Kind words', color: 'kw', order: 0 },
  { id: 'humans', name: 'People', color: 'people', order: 1 },
  { id: 'joys', name: 'Little moments', color: 'little', order: 2 },
  { id: 'wins', name: 'My wins', color: 'wins', order: 3 },
];

/** Sensitive: openable on purpose, never shown unasked or mid-slideshow. */
export const isSensitive = (m: Pick<Memory, 'personStatus'>): boolean =>
  m.personStatus === 'passedAway' || m.personStatus === 'notInMyLife';

/** May it come back on its own (Moments, Remember this?)? */
export const comesBack = (m: Pick<Memory, 'isQuiet' | 'personStatus'>): boolean =>
  !m.isQuiet && !isSensitive(m);
