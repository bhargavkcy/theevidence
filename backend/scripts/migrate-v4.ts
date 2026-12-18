/**
 * One-time move of a server database from schema 3 (`posts`, `tombstones`, `meta`, bucket
 * `media`) to schema 4 (docs/SCHEMA.md).
 *
 *   pnpm --filter @evidence/backend migrate               copy into the new collections
 *   pnpm --filter @evidence/backend migrate --drop-old    copy, then drop the old ones
 *
 * Safe to run twice: it only adds records that are not there yet and never overwrites one, so
 * changes made since the first run survive a second.
 */

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GridFSBucket,
  MongoClient,
  type AnyBulkWriteOperation,
  type Collection,
  type Db,
  type Document,
  type Filter,
} from 'mongodb';
import {
  APPEARANCES,
  fromLegacy,
  memoryFromLegacy,
  type LegacyLibrary,
  type LegacyPost,
} from '@evidence/core';
import { loadEnv } from '../src/config/env';
import { ensureIndexes, wrapDb } from '../src/database/mongo';
import { createPhotosRepository } from '../src/modules/photos/photos.repository';
import { photoTypeOf } from '../src/modules/photos/photos.service';

const OLD_COLLECTIONS = ['posts', 'tombstones', 'meta', 'media.files', 'media.chunks'];
/** Old photo files: `<userId>/<imageId>:<variant>`. */
const OLD_NAME = /^[^/]+\/([A-Za-z0-9_-]{1,100}):(thumb|original)$/;

/** Inserts each doc unless a record matching its filter is already there. */
async function addMissing<T extends Document>(
  col: Collection<T>,
  docs: { filter: Filter<T>; doc: T }[],
): Promise<void> {
  if (!docs.length) return;
  const ops: AnyBulkWriteOperation<T>[] = docs.map(({ filter, doc }) => ({
    updateOne: { filter, update: { $setOnInsert: doc }, upsert: true },
  }));
  await col.bulkWrite(ops);
}

export interface MigrationReport {
  users: number;
  memories: number;
  deleted: number;
  photos: number;
  /** Old records that were not copied, each with the reason. Any here stops `--drop-old`. */
  skipped: string[];
  dropped: boolean;
}

export async function migrateV4(db: Db, opts: { dropOld: boolean }): Promise<MigrationReport> {
  const d = wrapDb(db);
  await ensureIndexes(d);
  const photos = createPhotosRepository(d);
  const oldMedia = new GridFSBucket(db, { bucketName: 'media' });
  const report: MigrationReport = {
    users: 0,
    memories: 0,
    deleted: 0,
    photos: 0,
    skipped: [],
    dropped: false,
  };
  const users = await db.collection('users').find({}).toArray();

  for (const u of users) {
    const userId = String(u._id);
    const posts = await db
      .collection('posts')
      .find<LegacyPost>({ userId }, { projection: { _id: 0, userId: 0 } })
      .toArray();
    const lib =
      (await db.collection('meta').findOne<{ value: LegacyLibrary }>({ userId, key: 'library' }))
        ?.value ?? {};
    const { memories, spaces, events } = fromLegacy(posts, lib);

    await addMissing(
      d.memories,
      memories.map((m) => ({ filter: { userId, id: m.id }, doc: { ...m, userId } })),
    );
    // With no posts and no spaces of her own she sees DEFAULT_SPACES; nothing to write down.
    if (posts.length || lib.spaces?.length) {
      await addMissing(
        d.spaces,
        spaces.map((s) => ({ filter: { userId, id: s.id }, doc: { ...s, userId } })),
      );
    }
    await addMissing(
      d.events,
      events.map((e) => ({ filter: { userId, id: e.id }, doc: { ...e, userId } })),
    );

    const tombstones = await db
      .collection('tombstones')
      .find<{ post: LegacyPost; deletedAt: Date }>({ userId })
      .toArray();
    await addMissing(
      d.deletedMemories,
      tombstones.map((t) => ({
        filter: { userId, 'memory.id': t.post.id },
        doc: { userId, memory: memoryFromLegacy(t.post, lib, spaces, events), deletedAt: t.deletedAt },
      })),
    );

    const appearance: unknown = (
      await db.collection('meta').findOne<{ value: unknown }>({ userId, key: 'appearance' })
    )?.value;
    const known = APPEARANCES.find((a) => a === appearance);
    if (known) {
      await addMissing(d.settings, [
        { filter: { userId }, doc: { userId, appearance: known, updatedAt: new Date() } },
      ]);
    }

    // Newest first, so when a name was stored twice the latest copy wins.
    const files = await oldMedia
      .find({ 'metadata.userId': userId })
      .sort({ uploadDate: -1 })
      .toArray();
    const seen = new Set<string>();
    for (const f of files) {
      const [, photoId, variant] = OLD_NAME.exec(f.filename) ?? [];
      if (!photoId || !variant) {
        report.skipped.push(`media file "${f.filename}": name is not <userId>/<photoId>:<variant>`);
        continue;
      }
      if (seen.has(f.filename)) continue; // an older copy of one already moved
      seen.add(f.filename);
      const filename = `${userId}/${photoId}/${variant}`;
      if (await d.photos.find({ filename }).limit(1).hasNext()) continue;
      const data = Buffer.concat(
        (await oldMedia.openDownloadStream(f._id).toArray()) as Buffer[],
      );
      // The type comes from the bytes, as on upload; anything else is served as opaque bytes.
      await photos.put(userId, photoId, variant, data, photoTypeOf(data) ?? 'application/octet-stream');
      report.photos++;
    }

    // Last, so a run that stops halfway still finds this user unfinished next time.
    if ('displayName' in u) {
      await db.collection('users').updateOne(
        { _id: u._id },
        {
          $rename: { displayName: 'name' },
          $set: {
            username: u.username ?? null,
            passwordChangedAt: u.passwordChangedAt ?? null,
            updatedAt: u.updatedAt ?? u.createdAt ?? new Date(),
          },
        },
      );
    }
    report.users++;
    report.memories += memories.length;
    report.deleted += tombstones.length;
  }

  // Old records whose owner is not a user were never looked at above.
  const ids = users.map((u) => String(u._id));
  for (const [name, field] of [
    ['posts', 'userId'],
    ['tombstones', 'userId'],
    ['media.files', 'metadata.userId'],
  ] as const) {
    const n = await db.collection(name).countDocuments({ [field]: { $nin: ids } });
    if (n) report.skipped.push(`${n} record(s) in ${name}: no user with that id`);
  }

  if (opts.dropOld && !report.skipped.length) {
    report.dropped = true;
    const existing = new Set(
      (await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name),
    );
    for (const name of OLD_COLLECTIONS) if (existing.has(name)) await db.collection(name).drop();
  }
  return report;
}

async function main(): Promise<void> {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const env = loadEnv();
  const client = await new MongoClient(env.MONGODB_URI).connect();
  try {
    const dropOld = process.argv.includes('--drop-old');
    const r = await migrateV4(client.db(env.MONGODB_DB), { dropOld });
    console.info(
      `[migrate-v4] ${r.users} user(s), ${r.memories} memories, ${r.deleted} deleted copies, ` +
        `${r.photos} photo file(s) copied${r.dropped ? '; old collections dropped' : ''}`,
    );
    for (const s of r.skipped) console.warn(`[migrate-v4] skipped ${s}`);
    if (dropOld && !r.dropped) {
      console.error(
        `[migrate-v4] ${r.skipped.length} skipped, so the old collections were kept. ` +
          'Move or fix those records, then run --drop-old again.',
      );
      process.exitCode = 1;
    }
  } finally {
    await client.close();
  }
}

// Run only when started directly, not when a test imports it. Windows paths differ in case.
const entry = process.argv[1];
if (entry && resolve(entry).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  await main();
}
