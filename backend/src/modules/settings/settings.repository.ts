import { DEFAULT_SETTINGS, type Settings } from '@evidence/core';
import type { SettingsPatch } from '@evidence/validation';
import type { Database } from '../../database/mongo';

export function createSettingsRepository(db: Database) {
  return {
    /** Her saved settings, or the defaults when she never changed any. */
    async get(userId: string): Promise<Settings> {
      const doc = await db.settings.findOne({ userId });
      return {
        appearance: doc?.appearance ?? DEFAULT_SETTINGS.appearance,
        silencedPeople: doc?.silencedPeople ?? [],
        silencedEvents: doc?.silencedEvents ?? [],
      };
    },

    /** Only the keys sent change, so saving day or night never lets a silenced person back. */
    async put(userId: string, patch: SettingsPatch): Promise<void> {
      await db.settings.updateOne(
        { userId },
        { $set: { ...patch, updatedAt: new Date() } },
        { upsert: true },
      );
    },
  };
}
