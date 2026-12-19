import type { LoginInput, RegisterInput, User } from '@evidence/validation';
import type { AppDeps } from '../../types/deps';
import { burnPasswordCheck, hashPassword, needsRehash, verifyPassword } from '../../utils/password';
import { createUsersRepository } from '../users/users.repository';
import { clashError, isClash, toUser, wrongPassword } from '../users/users.service';

export function createAuthService({ db }: AppDeps) {
  const users = createUsersRepository(db);

  return {
    async register(input: RegisterInput): Promise<User> {
      const now = new Date();
      const created = await users.insert({
        email: input.email,
        username: input.username ?? null,
        name: input.name ?? '',
        passwordHash: await hashPassword(input.password),
        passwordChangedAt: null,
        createdAt: now,
        updatedAt: now,
      });
      if (isClash(created)) throw clashError(created);
      return toUser(created);
    },

    async login(input: LoginInput): Promise<User> {
      const doc = await users.findByEmail(input.email);
      if (!doc) {
        await burnPasswordCheck(input.password); // same timing whether or not the email exists
        throw wrongPassword();
      }
      if (!(await verifyPassword(input.password, doc.passwordHash))) throw wrongPassword();
      // Upgrade a hash made with older, weaker settings while we have the password in hand.
      if (needsRehash(doc.passwordHash)) {
        await users.update(doc._id.toHexString(), {
          passwordHash: await hashPassword(input.password),
        });
      }
      return toUser(doc);
    },
  };
}
