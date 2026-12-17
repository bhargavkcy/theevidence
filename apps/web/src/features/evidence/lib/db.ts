/**
 * Persistence for the Evidence UI — now backed by the server API instead of IndexedDB
 * (ARCHITECTURE D1). The exported functions keep their original names and contracts, so the
 * store and components above them are unchanged: reads resolve, writes resolve only once the
 * server has stored them, and failures throw a StorageError whose message is safe to show.
 *
 * Gone from the browser era: ensurePersisted (the server is durable) and purgeTombstones
 * (the server purges expired undo copies on a schedule).
 */

import type { ApiResult } from '@evidence/api-client';
import type { MediaVariant } from '@evidence/config';
import { POST_SCHEMA_VERSION, type Post } from '@evidence/core';
import { api } from '@/lib/api';

/** Current post schema version (shared with the mobile app). */
export const SCHEMA = POST_SCHEMA_VERSION;
export type BlobVariant = MediaVariant;

/** A failed read or write, with a message written for the person using the app. */
export class StorageError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
    this.name = 'StorageError';
  }
}

function unwrap<T>(result: ApiResult<T>): T {
  if (result.ok) return result.data;
  throw new StorageError(result.message, result.code);
}

function blobForm(key: string, blob: Blob): FormData {
  const form = new FormData();
  form.append('key', key);
  form.append('file', blob, key.replace(':', '-'));
  return form;
}

export async function getAllPosts(): Promise<Post[]> {
  return unwrap(await api.posts.list());
}

/**
 * Save a post and its images. Images upload first: a post that points at missing images is
 * worse than an image no post points at.
 */
export async function putPost(
  p: Post,
  blobs: { id: string; original: Blob; thumb: Blob }[] = [],
): Promise<void> {
  for (const b of blobs) {
    unwrap(await api.media.upload(blobForm(`${b.id}:original`, b.original)));
    unwrap(await api.media.upload(blobForm(`${b.id}:thumb`, b.thumb)));
  }
  unwrap(await api.posts.put(p));
}

/** Delete a post. When `keepTombstone`, the server keeps an undo copy for 30 days. */
export async function deletePost(p: Post, keepTombstone = true): Promise<void> {
  unwrap(await api.posts.remove(p.id, keepTombstone && !p.sample));
}

/** Restore a deleted post (undo). Returns the post, or undefined if it can no longer be restored. */
export async function restoreTombstone(id: string): Promise<Post | undefined> {
  return unwrap(await api.posts.restore(id)) ?? undefined;
}

/** Store a single blob under an exact key (e.g. `<id>:original`). */
export async function putBlob(key: string, blob: Blob): Promise<void> {
  unwrap(await api.media.upload(blobForm(key, blob)));
}

/** A stored image, or undefined when it is missing or unreachable (the UI shows a placeholder). */
export async function getBlob(id: string, variant: BlobVariant): Promise<Blob | undefined> {
  const result = await api.media.get(id, variant);
  return result.ok ? result.data : undefined;
}

/** A small per-user record. Returns unknown: callers validate the shape they expect. */
export async function getMeta(key: string): Promise<unknown> {
  return unwrap(await api.meta.get(key));
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  unwrap(await api.meta.put(key, value));
}

export async function eraseEverything(): Promise<void> {
  unwrap(await api.account.eraseData());
}
