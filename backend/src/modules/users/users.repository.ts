import { MongoServerError, ObjectId } from 'mongodb';
import type { Database, UserDoc } from '../../database/mongo';

const DUPLICATE_KEY = 11000;

/** Which unique key a write clashed on. */
export type Clash = 'email' | 'username';

function clashOf(err: unknown): Clash {
  if (!(err instanceof MongoServerError) || err.code !== DUPLICATE_KEY) throw err;
  const keyPattern: unknown = err.keyPattern;
  return typeof keyPattern === 'object' && keyPattern !== null && 'username' in keyPattern
    ? 'username'
    : 'email';
}

const byId = (id: string) => ({ _id: new ObjectId(id) });

export function createUsersRepository(db: Database) {
  return {
    findByEmail: (email: string): Promise<UserDoc | null> => db.users.findOne({ email }),

    findById: (id: string): Promise<UserDoc | null> =>
      ObjectId.isValid(id) ? db.users.findOne(byId(id)) : Promise.resolve(null),

    remove: async (id: string): Promise<void> => {
      await db.users.deleteOne(byId(id));
    },

    /** Inserts a user; returns the clash instead when the email or username is taken. */
    async insert(user: Omit<UserDoc, '_id'>): Promise<UserDoc | Clash> {
      const doc: UserDoc = { _id: new ObjectId(), ...user };
      try {
        await db.users.insertOne(doc);
        return doc;
      } catch (err: unknown) {
        return clashOf(err);
      }
    },

    /** Sets fields on one user; returns the updated user (null if gone), or the clash. */
    async update(id: string, set: Partial<Omit<UserDoc, '_id'>>): Promise<UserDoc | null | Clash> {
      try {
        return await db.users.findOneAndUpdate(byId(id), { $set: set }, { returnDocument: 'after' });
      } catch (err: unknown) {
        return clashOf(err);
      }
    },
  };
}
