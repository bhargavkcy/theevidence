/**
 * Turns what the person typed on the native Keep screen into a Post. Pure and tested: the
 * same validation the server runs (PostSchema) runs here first, so a bad draft is caught
 * before any photo is uploaded.
 */

import { POST_SCHEMA_VERSION, type ImageRef, type Post, type SectionId } from '@evidence/core';
import { PostSchema } from '@evidence/validation';

export interface KeepDraft {
  section: SectionId;
  title: string;
  body: string;
  images: ImageRef[];
}

export type BuildResult = { ok: true; post: Post } | { ok: false; message: string };

/** YYYY-MM-DD in the person's own time zone (the day they lived it, not UTC's). */
export function localISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function hasContent(draft: KeepDraft): boolean {
  return draft.title.trim() !== '' || draft.body.trim() !== '' || draft.images.length > 0;
}

export function buildPost(draft: KeepDraft, id: string, now: Date): BuildResult {
  if (!hasContent(draft)) {
    return { ok: false, message: 'Write a few words or add a photo first.' };
  }
  const stamp = now.toISOString();
  const candidate: Post = {
    id,
    section: draft.section,
    flair: null,
    flairs: [],
    title: draft.title.trim(),
    body: draft.body.trim(),
    images: draft.images,
    people: [],
    occurredAt: localISODate(now),
    createdAt: stamp,
    updatedAt: stamp,
    favorite: false,
    resting: false,
    v: POST_SCHEMA_VERSION,
  };
  const parsed = PostSchema.safeParse(candidate);
  return parsed.success
    ? { ok: true, post: parsed.data }
    : { ok: false, message: 'That is a little too long to keep in one go. Try trimming it.' };
}
