import { useSyncExternalStore } from 'react';
import type { MemType } from './memory';

/** Same limit as the server (packages/validation, memory.schema.ts). */
export const LIMIT = 20000;
const KEY = 'evidence.draft';

export type Kind = Exclude<MemType, 'photo'>;
export interface When {
  day: string;
  time: string;
  night: boolean;
  /** The one-day event that filled this in; its day leaves with it. */
  by?: string | undefined;
}
export interface DraftPhoto {
  file: File;
  url: string;
}
export interface DraftVoice {
  blob: Blob;
  ms: number;
  url: string;
}
export interface PostDraft {
  text: string;
  extra: string;
  photos: DraftPhoto[];
  /** A voice note to keep, when she chose Voice. Not saved to this device until posted. */
  voice: DraftVoice | null;
  tags: string[];
  people: string[];
  space: string | null;
  /** She chose the space herself, so moving between pages leaves it alone. */
  picked: boolean;
  kind: Kind;
  quiet: boolean;
  when: When | null;
  ev: string | null;
}

const blank = (space: string | null): PostDraft => ({
  text: '',
  extra: '',
  photos: [],
  voice: null,
  tags: [],
  people: [],
  space,
  picked: false,
  kind: 'note',
  quiet: false,
  when: null,
  ev: null,
});

let draft = blank(null);
/** Whose words these are. Nothing is written to this device until we know. */
let owner: string | null = null;
const subs = new Set<() => void>();

export const isEmpty = (d: PostDraft) =>
  !d.text.trim() &&
  !d.extra &&
  !d.photos.length &&
  !d.voice &&
  !d.tags.length &&
  !d.people.length &&
  !d.quiet &&
  !d.when &&
  !d.ev &&
  !d.picked &&
  d.kind === 'note';

export const getDraft = () => draft;

export function setDraft(patch: Partial<PostDraft>) {
  draft = { ...draft, ...patch };
  // shortcut: photos are not in the saved copy, so closing the tab with photos attached asks
  // first; store them once uploads start as soon as she picks one.
  if (owner) {
    try {
      if (isEmpty(draft)) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, JSON.stringify({ owner, ...draft, photos: [], voice: null }));
    } catch {
      /* storage blocked: the draft still lives in memory */
    }
  }
  subs.forEach((f) => f());
}

/** Clear what was posted. Anything added since (words, photos) stays for the next one. */
export function clearPosted(posted: PostDraft, space: string | null) {
  posted.photos.forEach((p) => URL.revokeObjectURL(p.url));
  const added = draft.photos.filter((p) => !posted.photos.includes(p));
  setDraft({
    ...blank(space),
    ...(draft.text !== posted.text ? { text: draft.text } : {}),
    photos: added,
  });
}

/** Bring back words left on this device, only if they belong to the person signed in. */
export function claimDraft(id: string) {
  owner = id;
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (typeof raw !== 'object' || raw === null) return;
    const { owner: whose, ...old } = raw as Partial<PostDraft> & { owner?: string };
    if (whose !== id) localStorage.removeItem(KEY);
    else if (isEmpty(draft)) setDraft({ ...old, photos: [] });
  } catch {
    /* unreadable: start fresh */
  }
}

export function forgetDraft() {
  owner = null;
  draft = blank(null);
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const useDraft = () =>
  useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => draft,
  );
