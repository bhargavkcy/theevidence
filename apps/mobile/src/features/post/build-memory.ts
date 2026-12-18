/**
 * Turns what the person typed on the native Post screen into a schema-4 Memory. Pure and
 * tested: the same validation the server runs (MemorySchema) runs here first, so a bad draft
 * is caught before any photo is uploaded.
 */

import type { Memory, Photo } from '@evidence/core';
import { MemorySchema } from '@evidence/validation';

export interface PostDraft {
  spaceId: string | null;
  text: string;
  photos: Photo[];
}

export type BuildResult = { ok: true; memory: Memory } | { ok: false; message: string };

const pad = (n: number) => String(n).padStart(2, '0');

/** YYYY-MM-DD in the person's own time zone (the day they lived it, not UTC's). */
export function localISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** HH:MM, 24-hour, local. Stored this way; shown as 12-hour with AM/PM. */
export function localTime(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function hasContent(draft: PostDraft): boolean {
  return draft.text.trim() !== '' || draft.photos.length > 0;
}

export function buildMemory(draft: PostDraft, id: string, now: Date): BuildResult {
  if (!hasContent(draft)) {
    return { ok: false, message: 'Write a few words or add a photo first.' };
  }
  const stamp = now.toISOString();
  const candidate: Memory = {
    id,
    kind: draft.photos.length > 0 ? 'photo' : 'note',
    title: '',
    text: draft.text.trim(),
    photos: draft.photos,
    tags: [],
    people: [],
    spaceId: draft.spaceId,
    eventId: null,
    date: localISODate(now),
    // She posted it now, so now is the real time (same as the web app).
    time: localTime(now),
    saidBy: null,
    howWeMet: null,
    personStatus: null,
    isFavorite: false,
    isQuiet: false,
    isExample: false,
    createdAt: stamp,
    updatedAt: stamp,
  };
  const parsed = MemorySchema.safeParse(candidate);
  return parsed.success
    ? { ok: true, memory: parsed.data }
    : { ok: false, message: 'That is a little too long to post in one go. Try trimming it.' };
}
