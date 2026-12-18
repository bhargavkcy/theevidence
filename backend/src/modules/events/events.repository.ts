import type { MemoryEvent } from '@evidence/core';
import type { Database } from '../../database/mongo';

const HIDDEN = { projection: { _id: 0, userId: 0 } } as const;

export function createEventsRepository(db: Database) {
  return {
    list: (userId: string): Promise<MemoryEvent[]> =>
      db.events.find({ userId }, HIDDEN).sort({ startDate: 1, id: 1 }).toArray(),

    async put(userId: string, event: MemoryEvent): Promise<void> {
      await db.events.replaceOne({ userId, id: event.id }, { ...event, userId }, { upsert: true });
    },

    /** Memories keep their eventId, so putting the event back (Undo) brings every link back. */
    async remove(userId: string, id: string): Promise<void> {
      await db.events.deleteOne({ userId, id });
    },
  };
}
