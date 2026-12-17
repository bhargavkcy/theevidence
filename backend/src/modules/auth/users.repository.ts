import { MongoServerError, ObjectId } from 'mongodb';
import type { Database, UserDoc } from '../../database/mongo';

const DUPLICATE_KEY = 11000;

export function createUsersRepository(db: Database) {
  return {
    findByEmail: (email: string): Promise<UserDoc | null> => db.users.findOne({ email }),

    findById: (id: string): Promise<UserDoc | null> =>
      ObjectId.isValid(id) ? db.users.findOne({ _id: new ObjectId(id) }) : Promise.resolve(null),

    /** Inserts a user; returns null when the email is already registered. */
    async insert(user: Omit<UserDoc, '_id'>): Promise<UserDoc | null> {
      const doc: UserDoc = { _id: new ObjectId(), ...user };
      try {
        await db.users.insertOne(doc);
        return doc;
      } catch (err: unknown) {
        if (err instanceof MongoServerError && err.code === DUPLICATE_KEY) return null;
        throw err;
      }
    },
  };
}
