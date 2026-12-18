import { API_ERROR } from '@evidence/constants';
import type { PasswordChange, ProfilePatch, User } from '@evidence/validation';
import type { UserDoc } from '../../database/mongo';
import type { AppDeps } from '../../types/deps';
import { HttpError, unauthenticated } from '../../utils/http-error';
import { hashPassword, verifyPassword } from '../../utils/password';
import { createUsersRepository, type Clash } from './users.repository';

/** The public view of a user. Never includes the password hash. */
export const toUser = (doc: UserDoc): User => ({
  id: doc._id.toHexString(),
  email: doc.email,
  username: doc.username,
  name: doc.name,
  createdAt: doc.createdAt.toISOString(),
});

export const isClash = (x: UserDoc | Clash | null): x is Clash =>
  x === 'email' || x === 'username';

export const clashError = (clash: Clash): HttpError =>
  clash === 'username'
    ? new HttpError(409, API_ERROR.usernameTaken, 'That username is taken.')
    : new HttpError(409, API_ERROR.emailTaken, 'An account with that email already exists.');

export const wrongPassword = (): HttpError =>
  new HttpError(401, API_ERROR.invalidCredentials, 'Wrong email or password.');

export function createUsersService({ db }: AppDeps) {
  const users = createUsersRepository(db);

  return {
    async me(userId: string): Promise<User> {
      const doc = await users.findById(userId);
      if (!doc) throw unauthenticated(); // account deleted since the cookie was issued
      return toUser(doc);
    },

    async update(userId: string, patch: ProfilePatch): Promise<User> {
      // Only keys she sent: an undefined one would be stored as null.
      const doc = await users.update(userId, {
        ...(patch.name !== undefined && { name: patch.name }),
        ...(patch.username !== undefined && { username: patch.username }),
        updatedAt: new Date(),
      });
      if (isClash(doc)) throw clashError(doc);
      if (!doc) throw unauthenticated();
      return toUser(doc);
    },

    /** Returns the moment of the change; sessions issued before it stop working. */
    async changePassword(userId: string, input: PasswordChange): Promise<Date> {
      const doc = await users.findById(userId);
      if (!doc) throw unauthenticated();
      if (!(await verifyPassword(input.currentPassword, doc.passwordHash))) throw wrongPassword();
      const now = new Date();
      await users.update(userId, {
        passwordHash: await hashPassword(input.newPassword),
        passwordChangedAt: now,
        updatedAt: now,
      });
      return now;
    },
  };
}
