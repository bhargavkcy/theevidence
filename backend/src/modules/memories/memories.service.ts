/**
 * Memory rules. Writes are ordered so a crash between two steps never loses data — MongoDB
 * multi-document transactions need a replica set, and these steps are each idempotent:
 *   delete:  write the deleted copy → delete the memory (crash ⇒ memory still there; delete again)
 *   restore: write the memory → delete the copy           (crash ⇒ copy remains; restore again)
 *   purge:   delete photos → delete the copy              (crash ⇒ copy remains; purge again)
 */

import { z } from 'zod';
import { APP_CONFIG } from '@evidence/config';
import { API_ERROR } from '@evidence/constants';
import type { Memory } from '@evidence/core';
import type { DeletedMemory } from '@evidence/validation';
import type { AppDeps } from '../../types/deps';
import { HttpError, badRequest } from '../../utils/http-error';
import { createPhotosRepository } from '../photos/photos.repository';
import { createMemoriesRepository, type PagePosition } from './memories.repository';

const photoIdsOf = (m: Memory): string[] => m.photos.map((p) => p.id);

const conflict = (): HttpError =>
  new HttpError(409, API_ERROR.conflict, 'A newer copy of this memory is already saved.');

/** The cursor is opaque to clients: the last memory's sort keys, base64url-encoded. */
const encodeCursor = (m: Memory): string =>
  Buffer.from(JSON.stringify([m.date, m.createdAt, m.id])).toString('base64url');

const CursorSchema = z.tuple([z.string(), z.string(), z.string()]);
function decodeCursor(cursor: string): PagePosition {
  try {
    return CursorSchema.parse(JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')));
  } catch {
    throw badRequest('cursor: not one this server gave out.');
  }
}

export function createMemoriesService({ db }: AppDeps) {
  const memories = createMemoriesRepository(db);
  const photos = createPhotosRepository(db);

  return {
    async page(
      userId: string,
      cursor: string | undefined,
      limit: number,
    ): Promise<{ memories: Memory[]; nextCursor: string | null }> {
      // One extra tells us whether another page follows.
      const rows = await memories.page(userId, cursor ? decodeCursor(cursor) : null, limit + 1);
      const page = rows.slice(0, limit);
      const last = page.at(-1);
      return { memories: page, nextCursor: rows.length > limit && last ? encodeCursor(last) : null };
    },

    /** Create or replace. Refused when the stored copy is newer, so an old device can't win. */
    async put(userId: string, pathId: string, memory: Memory): Promise<Memory> {
      if (memory.id !== pathId) throw badRequest('id: must match the URL.');
      // Two tries: a save racing this one makes the first fail even when ours is newer.
      for (let tries = 0; tries < 2; tries++) {
        const prev = await memories.find(userId, memory.id);
        if (prev && Date.parse(prev.updatedAt) > Date.parse(memory.updatedAt)) throw conflict();
        if (!(await memories.save(userId, memory, prev?.updatedAt ?? null))) continue;
        if (prev) {
          const kept = new Set(photoIdsOf(memory));
          await photos.deletePhotos(userId, photoIdsOf(prev).filter((id) => !kept.has(id)));
        }
        return memory;
      }
      throw conflict();
    },

    /** Deleting something already gone succeeds — the outcome the caller wanted holds. */
    async remove(userId: string, id: string, keep: boolean): Promise<void> {
      const memory = await memories.find(userId, id);
      if (!memory) return;
      if (keep && !memory.isExample) {
        await memories.putDeleted(userId, memory); // photos stay until the copy expires
        await memories.remove(userId, id);
        return;
      }
      await memories.remove(userId, id);
      await photos.deletePhotos(userId, photoIdsOf(memory));
    },

    async listDeleted(userId: string): Promise<DeletedMemory[]> {
      const docs = await memories.listDeleted(userId);
      return docs.map((d) => ({ memory: d.memory, deletedAt: d.deletedAt.toISOString() }));
    },

    /** Undo a delete. Returns null when there is nothing (left) to restore. */
    async restore(userId: string, id: string): Promise<Memory | null> {
      const copy = await memories.findDeleted(userId, id);
      if (!copy) return null;
      await memories.put(userId, copy.memory);
      await memories.removeDeleted(userId, id);
      return copy.memory;
    },

    /** Remove deleted copies past the undo window, and their photos (ARCHITECTURE D9). */
    async purgeExpired(now: Date = new Date()): Promise<number> {
      const cutoff = new Date(now.getTime() - APP_CONFIG.undoRetentionDays * 24 * 60 * 60 * 1000);
      const expired = await memories.expiredDeleted(cutoff);
      for (const { userId, memory } of expired) {
        // A memory saved again under the same id keeps the photos it still uses.
        const live = await memories.find(userId, memory.id);
        const inUse = new Set(live ? photoIdsOf(live) : []);
        await photos.deletePhotos(userId, photoIdsOf(memory).filter((id) => !inUse.has(id)));
        await memories.removeDeleted(userId, memory.id);
      }
      return expired.length;
    },
  };
}

export type MemoriesService = ReturnType<typeof createMemoriesService>;
