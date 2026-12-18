/**
 * Turns what the person typed on the native Post screen into a schema-4 Memory. Pure and
 * tested: the same validation the server runs (MemorySchema) runs here first, so a bad draft
 * is caught before any photo is uploaded.
 */

import { localDay, localTime, type Memory, type Photo } from '@evidence/core';
import { MemorySchema } from '@evidence/validation';

export interface PostDraft {
  spaceId: string | null;
  text: string;
  photos: Photo[];
}

export type BuildResult = { ok: true; memory: Memory } | { ok: false; message: string };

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
    date: localDay(now),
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
