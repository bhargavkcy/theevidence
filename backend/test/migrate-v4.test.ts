import { GridFSBucket, MongoClient, ObjectId, type Db } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { LegacyPost } from '@evidence/core';
import { migrateV4 } from '../scripts/migrate-v4';
import { PNG } from './helpers';

let mongod: MongoMemoryServer;
let client: MongoClient;
let db: Db;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  client = await new MongoClient(mongod.getUri()).connect();
  db = client.db('migrate_test');
});
afterAll(async () => {
  await client?.close();
  await mongod?.stop();
});

const post = (id: string, over: Partial<LegacyPost> = {}): LegacyPost => ({
  id,
  section: 'joys',
  flair: null,
  title: '',
  body: `body ${id}`,
  images: [],
  people: [],
  occurredAt: '2026-06-01',
  createdAt: '2026-06-01T10:00:00.000Z',
  updatedAt: '2026-06-01T10:00:00.000Z',
  favorite: false,
  resting: false,
  ...over,
});

async function seedOldShape(): Promise<{ alex: string; sam: string }> {
  const alex = new ObjectId();
  const sam = new ObjectId();
  const created = new Date('2026-01-01T00:00:00.000Z');
  await db.collection('users').insertMany([
    { _id: alex, email: 'alex@example.com', passwordHash: 'scrypt$x', displayName: 'Alex', createdAt: created },
    { _id: sam, email: 'sam@example.com', passwordHash: 'scrypt$y', displayName: 'Sam', createdAt: created },
  ]);
  const a = alex.toHexString();
  await db.collection('posts').insertMany([
    {
      ...post('p1', {
        section: 'wins',
        title: 'Got the job',
        flairs: ['big'],
        images: [{ id: 'img1', width: 10, height: 20, mime: 'image/png' }],
        favorite: true,
      }),
      userId: a,
    },
    { ...post('p2', { section: 'through' }), userId: a },
  ]);
  await db.collection('tombstones').insertOne({
    userId: a,
    postId: 'gone',
    post: post('gone'),
    deletedAt: new Date('2026-06-10T00:00:00.000Z'),
  });
  await db.collection('meta').insertMany([
    {
      userId: a,
      key: 'library',
      value: { events: [{ id: 'goa', name: 'Goa', c: 'sky', from: '2026-05-01', to: null }], extras: { p2: { e: 'goa' } } },
      updatedAt: created,
    },
    { userId: a, key: 'appearance', value: 'dark', updatedAt: created },
  ]);
  const media = new GridFSBucket(db, { bucketName: 'media' });
  for (const variant of ['thumb', 'original']) {
    await new Promise<void>((resolve, reject) => {
      const up = media.openUploadStream(`${a}/img1:${variant}`, {
        metadata: { userId: a, mime: 'application/octet-stream' },
      });
      up.once('finish', () => resolve());
      up.once('error', reject);
      up.end(PNG);
    });
  }
  return { alex: a, sam: sam.toHexString() };
}

describe('migrate-v4', () => {
  it('moves old posts, library, undo copies, appearance, photos and users to schema 4', async () => {
    const { alex, sam } = await seedOldShape();
    await migrateV4(db, { dropOld: false });

    const memories = await db
      .collection('memories')
      .find({ userId: alex }, { projection: { _id: 0 } })
      .sort({ id: 1 })
      .toArray();
    expect(memories.map((m) => m.id)).toEqual(['p1', 'p2']);
    expect(memories[0]).toMatchObject({
      kind: 'win',
      title: 'Got the job',
      tags: ['Big win'],
      spaceId: 'wins',
      isFavorite: true,
      photos: [{ id: 'img1', width: 10, height: 20, type: 'image/png', hasPreview: true }],
    });
    expect(memories[1]).toMatchObject({ spaceId: 'through', eventId: 'goa' });

    const spaces = await db.collection('spaces').find({ userId: alex }).toArray();
    expect(spaces.map((s) => s.id).sort()).toEqual(['humans', 'joys', 'kind', 'through', 'wins']);
    expect(await db.collection('spaces').countDocuments({ userId: sam })).toBe(0);
    expect(await db.collection('events').countDocuments({ userId: alex, id: 'goa' })).toBe(1);

    const deleted = await db.collection('deletedMemories').findOne({ userId: alex });
    expect(deleted?.memory.id).toBe('gone');
    expect(deleted?.deletedAt).toEqual(new Date('2026-06-10T00:00:00.000Z'));
    expect(await db.collection('settings').findOne({ userId: alex })).toMatchObject({ appearance: 'dark' });

    const photos = await db.collection('photos.files').find({}).sort({ filename: 1 }).toArray();
    expect(photos.map((f) => [f.filename, f.metadata])).toEqual([
      [`${alex}/img1/original`, { userId: alex, type: 'image/png' }],
      [`${alex}/img1/thumb`, { userId: alex, type: 'image/png' }],
    ]);

    const user = await db.collection('users').findOne({ email: 'alex@example.com' });
    expect(user).toMatchObject({ name: 'Alex', username: null, passwordChangedAt: null });
    expect(user?.updatedAt).toEqual(new Date('2026-01-01T00:00:00.000Z'));
    expect(user).not.toHaveProperty('displayName');
  });

  it('is safe to run twice, keeps changes made in between, and drops old data only when asked', async () => {
    const { alex } = await (async () => {
      await db.dropDatabase();
      return seedOldShape();
    })();
    await migrateV4(db, { dropOld: false });
    await db.collection('memories').updateOne({ userId: alex, id: 'p1' }, { $set: { text: 'edited' } });

    expect(await migrateV4(db, { dropOld: true })).toMatchObject({ skipped: [], dropped: true });
    expect(await db.collection('memories').countDocuments({ userId: alex })).toBe(2);
    expect((await db.collection('memories').findOne({ userId: alex, id: 'p1' }))?.text).toBe('edited');
    expect(await db.collection('photos.files').countDocuments()).toBe(2);
    expect(await db.collection('deletedMemories').countDocuments()).toBe(1);
    const names = (await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name);
    for (const old of ['posts', 'tombstones', 'meta', 'media.files', 'media.chunks'])
      expect(names).not.toContain(old);
  });
});

describe('migrate-v4 with records it cannot move', () => {
  it('lists them and keeps the old data even with --drop-old', async () => {
    await db.dropDatabase();
    const { alex } = await seedOldShape();
    const media = new GridFSBucket(db, { bucketName: 'media' });
    await new Promise<void>((resolve, reject) => {
      const up = media.openUploadStream('odd-name.png', { metadata: { userId: alex } });
      up.once('finish', () => resolve());
      up.once('error', reject);
      up.end(PNG);
    });
    await db.collection('posts').insertOne({ ...post('orphan'), userId: 'nobody' });

    const r = await migrateV4(db, { dropOld: true });
    expect(r.dropped).toBe(false);
    expect(r.skipped).toEqual([
      'media file "odd-name.png": name is not <userId>/<photoId>:<variant>',
      '1 record(s) in posts: no user with that id',
    ]);
    const names = (await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(['posts', 'media.files']));
  });
});
