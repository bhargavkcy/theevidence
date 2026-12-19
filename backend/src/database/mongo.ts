/**
 * MongoDB connection and typed collections (docs/SCHEMA.md). One responsibility: the database
 * handle and its indexes. Queries live in each module's repository.
 */

import { GridFSBucket, MongoClient, type Collection, type Db, type ObjectId } from 'mongodb';
import type { Memory, MemoryEvent, Settings, Space } from '@evidence/core';

export interface UserDoc {
  _id: ObjectId;
  email: string;
  username: string | null;
  name: string;
  passwordHash: string;
  passwordChangedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type MemoryDoc = Memory & { userId: string };
export type SpaceDoc = Space & { userId: string };
export type EventDoc = MemoryEvent & { userId: string };

export interface DeletedMemoryDoc {
  userId: string;
  memory: Memory;
  deletedAt: Date;
}

// Older rows lack the newer keys; the repository fills the defaults on read.
export type SettingsDoc = { [K in keyof Settings]?: Settings[K] | undefined } & {
  userId: string;
  updatedAt: Date;
};

/** One fixed-window counter of the attempt limits; MongoDB drops it once `expiresAt` passes. */
export interface RateLimitDoc {
  _id: string;
  count: number;
  expiresAt: Date;
}

export interface Database {
  db: Db;
  users: Collection<UserDoc>;
  memories: Collection<MemoryDoc>;
  spaces: Collection<SpaceDoc>;
  events: Collection<EventDoc>;
  deletedMemories: Collection<DeletedMemoryDoc>;
  settings: Collection<SettingsDoc>;
  rateLimits: Collection<RateLimitDoc>;
  photos: GridFSBucket;
}

export function wrapDb(db: Db): Database {
  return {
    db,
    users: db.collection<UserDoc>('users'),
    memories: db.collection<MemoryDoc>('memories'),
    spaces: db.collection<SpaceDoc>('spaces'),
    events: db.collection<EventDoc>('events'),
    deletedMemories: db.collection<DeletedMemoryDoc>('deletedMemories'),
    settings: db.collection<SettingsDoc>('settings'),
    rateLimits: db.collection<RateLimitDoc>('rateLimits'),
    photos: new GridFSBucket(db, { bucketName: 'photos' }),
  };
}

/** Idempotent; safe to run on every boot. */
export async function ensureIndexes(d: Database): Promise<void> {
  await Promise.all([
    d.users.createIndex({ email: 1 }, { unique: true }),
    // Accounts made before usernames have null, and many nulls must not clash.
    d.users.createIndex(
      { username: 1 },
      { unique: true, partialFilterExpression: { username: { $type: 'string' } } },
    ),
    d.memories.createIndex({ userId: 1, id: 1 }, { unique: true }),
    d.memories.createIndex({ userId: 1, date: -1, createdAt: -1, id: -1 }),
    d.spaces.createIndex({ userId: 1, id: 1 }, { unique: true }),
    d.events.createIndex({ userId: 1, id: 1 }, { unique: true }),
    d.deletedMemories.createIndex({ userId: 1, 'memory.id': 1 }, { unique: true }),
    d.deletedMemories.createIndex({ deletedAt: 1 }),
    d.settings.createIndex({ userId: 1 }, { unique: true }),
    d.rateLimits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    d.db.collection('photos.files').createIndex({ filename: 1 }),
    d.db.collection('photos.files').createIndex({ 'metadata.userId': 1 }),
    d.db.collection('photos.files').createIndex({ uploadDate: 1 }),
  ]);
}

export async function connectMongo(
  uri: string,
  dbName: string,
): Promise<{ client: MongoClient; database: Database }> {
  const client = new MongoClient(uri);
  await client.connect();
  const database = wrapDb(client.db(dbName));
  await ensureIndexes(database);
  return { client, database };
}
