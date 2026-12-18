import type { AppDeps } from '../../types/deps';
import { createPhotosRepository } from '../photos/photos.repository';
import { createAccountRepository } from './account.repository';

export function createAccountService({ db }: AppDeps) {
  const account = createAccountRepository(db);
  const photos = createPhotosRepository(db);

  return {
    /**
     * "Erase everything" (PRD P5). Photos go first: if this stops halfway, she still sees
     * memories and presses Erase again, rather than photo files outliving every record of them.
     */
    async eraseData(userId: string): Promise<void> {
      await photos.deleteAllForUser(userId);
      await account.eraseRecords(userId);
    },
  };
}
