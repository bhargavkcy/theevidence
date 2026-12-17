import { API_ERROR } from '@evidence/constants';
import type { LoginInput, RegisterInput, User } from '@evidence/validation';
import type { UserDoc } from '../../database/mongo';
import type { AppDeps } from '../../types/deps';
import { HttpError, unauthenticated } from '../../utils/http-error';
import { burnPasswordCheck, hashPassword, verifyPassword } from '../../utils/password';
import { createUsersRepository } from './users.repository';

/** The public view of a user. Never includes the password hash. */
export const toUser = (doc: UserDoc): User => ({
  id: doc._id.toHexString(),
  email: doc.email,
  displayName: doc.displayName,
});

export function createAuthService({ db }: AppDeps) {
  const users = createUsersRepository(db);

  return {
    async register(input: RegisterInput): Promise<User> {
      const created = await users.insert({
        email: input.email,
        passwordHash: await hashPassword(input.password),
        displayName: input.displayName,
        createdAt: new Date(),
      });
      if (!created)
        throw new HttpError(
          409,
          API_ERROR.emailTaken,
          'An account with that email already exists.',
        );
      return toUser(created);
    },

    async login(input: LoginInput): Promise<User> {
      const doc = await users.findByEmail(input.email);
      if (!doc) {
        await burnPasswordCheck(input.password); // same timing whether or not the email exists
        throw new HttpError(401, API_ERROR.invalidCredentials, 'Wrong email or password.');
      }
      if (!(await verifyPassword(input.password, doc.passwordHash))) {
        throw new HttpError(401, API_ERROR.invalidCredentials, 'Wrong email or password.');
      }
      return toUser(doc);
    },

    async me(userId: string): Promise<User> {
      const doc = await users.findById(userId);
      if (!doc) throw unauthenticated(); // account deleted since the cookie was issued
      return toUser(doc);
    },
  };
}
