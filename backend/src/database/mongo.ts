/**
 * MongoDB connection and typed collections. One responsibility: the database handle and its
 * indexes. Queries live in each module's repository.
 */

import { GridFSBucket, MongoClient, type Collection, type Db, type ObjectId } from 'mongodb';
import type { Post } from '@evidence/core';

export interface UserDoc {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  displayName: string;
  createdAt: Date;
}

/** A stored post: the shared Post shape, owned by one user. */
export type PostDoc = Post & { userId: string };

export interface TombstoneDoc {
  userId: string;
  postId: string;
  post: Post;
  deletedAt: Date;
}

export interface MetaDoc {
  userId: string;
  key: string;
  value: unknown;
  updatedAt: Date;
}

export interface Database {
  db: Db;
  users: Collection<UserDoc>;
  posts: Collection<PostDoc>;
  tombstones: Collection<TombstoneDoc>;
  meta: Collection<MetaDoc>;
  media: GridFSBucket;
}

export function wrapDb(db: Db): Database {
  return {
    db,
    users: db.collection<UserDoc>('users'),
    posts: db.collection<PostDoc>('posts'),
    tombstones: db.collection<TombstoneDoc>('tombstones'),
    meta: db.collection<MetaDoc>('meta'),
    media: new GridFSBucket(db, { bucketName: 'media' }),
  };
}

/** Idempotent; safe to run on every boot. */
export async function ensureIndexes(d: Database): Promise<void> {
  await Promise.all([
    d.users.createIndex({ email: 1 }, { unique: true }),
    d.posts.createIndex({ userId: 1, id: 1 }, { unique: true }),
    d.posts.createIndex({ userId: 1, occurredAt: -1, createdAt: -1 }),
    d.tombstones.createIndex({ userId: 1, postId: 1 }, { unique: true }),
    d.tombstones.createIndex({ deletedAt: 1 }),
    d.meta.createIndex({ userId: 1, key: 1 }, { unique: true }),
    d.db.collection('media.files').createIndex({ filename: 1 }),
    d.db.collection('media.files').createIndex({ 'metadata.userId': 1 }),
    d.db.collection('media.files').createIndex({ uploadDate: 1 }),
  ]);
}

export async function connectMongo(
  uri: string,
  dbName: string,
): Promise<{ client: MongoClient; database: Database }> {
  // ignoreUndefined: optional Post fields set to undefined are omitted, not stored as null.
  const client = new MongoClient(uri, { ignoreUndefined: true });
  await client.connect();
  const database = wrapDb(client.db(dbName));
  await ensureIndexes(database);
  return { client, database };
}
