import { DEFAULT_SETTINGS, type Settings } from '@evidence/core';
import type { Database } from '../../database/mongo';

export function createSettingsRepository(db: Database) {
  return {
    /** Her saved settings, or the defaults when she never changed any. */
    async get(userId: string): Promise<Settings> {
      const doc = await db.settings.findOne({ userId });
      return doc ? { appearance: doc.appearance } : { ...DEFAULT_SETTINGS };
    },

    async put(userId: string, settings: Settings): Promise<void> {
      await db.settings.replaceOne(
        { userId },
        { ...settings, userId, updatedAt: new Date() },
        { upsert: true },
      );
    },
  };
}
