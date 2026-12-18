import { DEFAULT_SPACES, type Space } from '@evidence/core';
import type { Database } from '../../database/mongo';

const HIDDEN = { projection: { _id: 0, userId: 0 } } as const;

/**
 * An account with no stored spaces sees DEFAULT_SPACES. They are written down before her first
 * change, so changing one keeps the other three.
 * shortcut: an account that deletes every space sees the starting four again; store a marker
 * on the account if that ever matters.
 */
export function createSpacesRepository(db: Database) {
  async function writeDefaults(userId: string): Promise<void> {
    if (await db.spaces.countDocuments({ userId }, { limit: 1 })) return;
    // Upserts, so two first changes at once still leave one copy of each.
    await db.spaces.bulkWrite(
      DEFAULT_SPACES.map(({ id, name, color, order }) => ({
        updateOne: {
          filter: { userId, id },
          update: { $setOnInsert: { name, color, order } },
          upsert: true,
        },
      })),
    );
  }

  return {
    async list(userId: string): Promise<Space[]> {
      const docs = await db.spaces.find({ userId }, HIDDEN).sort({ order: 1, id: 1 }).toArray();
      return docs.length ? docs : DEFAULT_SPACES.map((s) => ({ ...s }));
    },

    async put(userId: string, space: Space): Promise<void> {
      await writeDefaults(userId);
      await db.spaces.replaceOne({ userId, id: space.id }, { ...space, userId }, { upsert: true });
    },

    /** Its memories stay, with no space. */
    async remove(userId: string, id: string): Promise<void> {
      await writeDefaults(userId);
      await db.memories.updateMany({ userId, spaceId: id }, { $set: { spaceId: null } });
      await db.spaces.deleteOne({ userId, id });
    },
  };
}
