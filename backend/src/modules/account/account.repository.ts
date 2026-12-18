import type { Database } from '../../database/mongo';

export function createAccountRepository(db: Database) {
  return {
    /** Every record of hers except the account itself. Safe to run again. */
    async eraseRecords(userId: string): Promise<void> {
      await Promise.all([
        db.memories.deleteMany({ userId }),
        db.deletedMemories.deleteMany({ userId }),
        db.spaces.deleteMany({ userId }),
        db.events.deleteMany({ userId }),
        db.settings.deleteMany({ userId }),
      ]);
    },
  };
}
