import { createContext, useContext, type ReactNode, type RefObject } from 'react';
import type { PostDraft } from './draft';
import type { MemoryEvent } from '@evidence/core';
import type { Filter, Mem, Space } from './memory';

export type View =
  | 'home'
  | 'post'
  | 'moments'
  | 'journey'
  | 'chapters'
  | 'search'
  | 'settings'
  | 'fav'
  | `space:${string}`;

export interface PopRow {
  key: string;
  node: ReactNode;
  sel?: boolean;
  run: () => void;
  /** A small label shows above the first row of each group. */
  group?: string;
  /** A line above it, to set it apart. */
  rule?: boolean;
}
export interface PopSpec {
  anchor: HTMLElement;
  /** Asking again for the one that is open closes it. */
  id: string;
  label: string;
  header?: string;
  /** Sits above the rows and stays when they scroll. */
  head?: () => ReactNode;
  /** Takes more of the screen; a sheet from the bottom on a phone. */
  big?: boolean;
  search?: string;
  empty?: string;
  /** Stays open after a choice. */
  multi?: boolean;
  rows: (typed: string) => PopRow[];
  backspace?: () => void;
  /** Where focus goes when it closes with nothing chosen; the button that opened it otherwise. */
  after?: (() => void) | undefined;
  /** Lists driven by typing in the post box: the box, the caret's place, and the word so far. */
  typing?: { box: HTMLTextAreaElement; at: () => DOMRect; query: () => string | null };
}

export type Dialog =
  | { kind: 'read'; id: string }
  | { kind: 'edit'; id: string }
  | { kind: 'space' }
  | {
      kind: 'event';
      ev: MemoryEvent | null;
      name: string;
      /** The memory to go back to. */
      back: string | null;
      done?: ((ev: MemoryEvent) => void) | undefined;
    };

export interface Playlist {
  list: Mem[];
  end: string;
  /** No timer: she turns the pages. */
  calm?: boolean;
}

export interface Changes {
  fav?: boolean;
  quiet?: boolean;
  space?: string | null;
  tags?: string[];
  people?: string[];
  ev?: string | null;
  title?: string;
  text?: string;
  from?: string;
  met?: string;
  day?: string;
  time?: string;
  night?: boolean;
}

export interface Evidence {
  mems: Mem[];
  spaces: Space[];
  events: MemoryEvent[];
  /** Everyone she has kept, the most often first. */
  people: string[];
  mem: (id: string) => Mem | undefined;
  space: (id: string | null) => Space | undefined;
  event: (id: string | null) => MemoryEvent | undefined;
  /** A space's tags, or every tag she has when no space is given. */
  spaceTags: (id?: string | null) => string[];

  view: View;
  go: (v: View, opts?: { carry?: boolean; replace?: boolean }) => void;
  filter: Filter;
  setFilter: (f: Filter) => void;
  toggleFilter: (kind: 'tags' | 'people' | 'events', value: string) => void;
  filtered: (list: Mem[]) => Mem[];
  q: string;
  setQ: (q: string) => void;
  /** The memory that has just been posted, so its card can settle in. */
  fresh: string | null;
  /** A memory is on its way to being kept: every post box waits, read-only. */
  posting: boolean;

  post: (d: PostDraft) => Promise<{ ok: true; id: string } | { ok: false; error: string }>;
  change: (id: string, c: Changes) => Promise<boolean>;
  move: (id: string, space: string | null) => void;
  quieten: (id: string) => void;
  /** A person (by name) or a chapter (by id) whose memories stop, or start, coming back. */
  silence: (kind: 'people' | 'events', who: string, on: boolean) => void;
  remove: (id: string) => void;
  saveSpace: (id: string, patch: { name?: string; color?: string }) => void;
  /** Asks for a name first. */
  newSpace: () => void;
  addSpace: (name: string, color: string) => void;
  /** Deletes a space. Its memories stay, in no space. Undo puts it all back. */
  removeSpace: (id: string) => void;
  /** Puts a space just before another one, or last with null. */
  moveSpace: (id: string, before: string | null) => void;
  saveEvent: (ev: MemoryEvent) => void;
  removeEvent: (id: string) => void;

  /** `warn` when something went wrong, `wait` while it is still going. */
  say: (text: string, actions?: ReactNode, tone?: 'warn' | 'wait' | 'brief') => void;
  hush: () => void;
  pop: (spec: PopSpec) => void;
  open: (d: Dialog) => void;
  play: (show: Playlist) => void;
  /** Opens the share sheet for one memory. */
  share: (id: string) => void;
  ask: () => void;
  talk: () => void;
  addFiles: (files: File[]) => void;
  pickFiles: () => void;
}

export const EvidenceContext = createContext<Evidence | null>(null);
export function useEvidence(): Evidence {
  const v = useContext(EvidenceContext);
  if (!v) throw new Error('EvidenceContext missing');
  return v;
}
/** The newest Evidence, for lists and menus that stay open while things change under them. */
export const live: RefObject<Evidence | null> = { current: null };
export function now(): Evidence {
  if (!live.current) throw new Error('Evidence is not on screen');
  return live.current;
}
