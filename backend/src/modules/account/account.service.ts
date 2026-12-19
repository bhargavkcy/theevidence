import type { AppDeps } from '../../types/deps';
import { unauthenticated } from '../../utils/http-error';
import { verifyPassword } from '../../utils/password';
import { createPhotosRepository } from '../photos/photos.repository';
import { createUsersRepository } from '../users/users.repository';
import { wrongPassword } from '../users/users.service';
import { createAccountRepository } from './account.repository';

export function createAccountService({ db }: AppDeps) {
  const account = createAccountRepository(db);
  const photos = createPhotosRepository(db);
  const users = createUsersRepository(db);

  async function eraseData(userId: string): Promise<void> {
    await photos.deleteAllForUser(userId);
    await account.eraseRecords(userId);
  }

  return {
    /**
     * "Erase everything" (PRD P5). Photos go first: if this stops halfway, she still sees
     * memories and presses Erase again, rather than photo files outliving every record of them.
     */
    eraseData,

    /**
     * Everything, then the account. The account goes last, so a stop halfway leaves her able to
     * sign in and press Delete again; with it gone every old session stops working.
     */
    async deleteAccount(userId: string, password: string): Promise<void> {
      const doc = await users.findById(userId);
      if (!doc) throw unauthenticated();
      if (!(await verifyPassword(password, doc.passwordHash))) throw wrongPassword();
      await eraseData(userId);
      await users.remove(userId);
    },
  };
}
