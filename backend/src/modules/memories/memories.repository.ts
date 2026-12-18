import { MongoServerError, type Filter } from 'mongodb';
import type { Memory } from '@evidence/core';
import type { Database, DeletedMemoryDoc, MemoryDoc } from '../../database/mongo';

const DUPLICATE_KEY = 11000;
/** Storage-only keys never leave the server. */
const HIDDEN = { projection: { _id: 0, userId: 0 } } as const;

/** Where a page ends: the last memory's sort keys. */
export type PagePosition = readonly [date: string, createdAt: string, id: string];

export function createMemoriesRepository(db: Database) {
  return {
    /** Newest first by (date, createdAt, id), starting just after `after`. */
    page(userId: string, after: PagePosition | null, limit: number): Promise<Memory[]> {
      const filter: Filter<MemoryDoc> = { userId };
      if (after) {
        const [date, createdAt, id] = after;
        filter.$or = [
          { date: { $lt: date } },
          { date, createdAt: { $lt: createdAt } },
          { date, createdAt, id: { $lt: id } },
        ];
      }
      return db.memories
        .find(filter, HIDDEN)
        .sort({ date: -1, createdAt: -1, id: -1 })
        .limit(limit)
        .toArray();
    },

    find: (userId: string, id: string): Promise<Memory | null> =>
      db.memories.findOne({ userId, id }, HIDDEN),

    /**
     * Writes `memory` only if the stored copy is still the one we read (`seenUpdatedAt`, or
     * none at all). False means another save got there first.
     */
    async save(userId: string, memory: Memory, seenUpdatedAt: string | null): Promise<boolean> {
      const doc: MemoryDoc = { ...memory, userId };
      if (seenUpdatedAt === null) {
        try {
          await db.memories.insertOne(doc);
          return true;
        } catch (err: unknown) {
          if (err instanceof MongoServerError && err.code === DUPLICATE_KEY) return false;
          throw err;
        }
      }
      const r = await db.memories.replaceOne({ userId, id: memory.id, updatedAt: seenUpdatedAt }, doc);
      return r.matchedCount === 1;
    },

    /** Create-or-replace, for restoring a deleted copy. */
    async put(userId: string, memory: Memory): Promise<void> {
      await db.memories.replaceOne({ userId, id: memory.id }, { ...memory, userId }, { upsert: true });
    },

    async remove(userId: string, id: string): Promise<void> {
      await db.memories.deleteOne({ userId, id });
    },

    async putDeleted(userId: string, memory: Memory): Promise<void> {
      const doc: DeletedMemoryDoc = { userId, memory, deletedAt: new Date() };
      await db.deletedMemories.replaceOne({ userId, 'memory.id': memory.id }, doc, { upsert: true });
    },

    findDeleted: (userId: string, id: string): Promise<DeletedMemoryDoc | null> =>
      db.deletedMemories.findOne({ userId, 'memory.id': id }),

    listDeleted: (userId: string): Promise<DeletedMemoryDoc[]> =>
      db.deletedMemories
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ deletedAt: -1 })
        .limit(200) // keeps the reply under Vercel's 4.5 MB cap
        .toArray(),

    async removeDeleted(userId: string, id: string): Promise<void> {
      await db.deletedMemories.deleteOne({ userId, 'memory.id': id });
    },

    expiredDeleted: (before: Date): Promise<DeletedMemoryDoc[]> =>
      db.deletedMemories.find({ deletedAt: { $lt: before } }).toArray(),

    /** Every photo id a user's memories or restorable deletes still point at. */
    async referencedPhotoIds(userId: string): Promise<Set<string>> {
      const [live, deleted] = await Promise.all([
        db.memories.find({ userId }, { projection: { _id: 0, photos: 1, voice: 1 } }).toArray(),
        db.deletedMemories
          .find({ userId }, { projection: { _id: 0, 'memory.photos': 1, 'memory.voice': 1 } })
          .toArray(),
      ]);
      return new Set([
        ...live.flatMap((m) => [...m.photos.map((p) => p.id), ...(m.voice ? [m.voice.id] : [])]),
        ...deleted.flatMap((d) => [
          ...d.memory.photos.map((p) => p.id),
          ...(d.memory.voice ? [d.memory.voice.id] : []),
        ]),
      ]);
    },
  };
}
