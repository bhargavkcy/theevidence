import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import type { Post } from '@evidence/core';
import { createApp } from '../src/app';
import { loadEnv } from '../src/config/env';
import { ensureIndexes, wrapDb, type Database } from '../src/database/mongo';
import type { AttemptLimits } from '../src/middleware/attempt-limit';
import type { VoiceEngine } from '../src/modules/voice/voice.engine';

export const WEB_ORIGIN = 'http://localhost:3000';

export interface TestContext {
  app: ReturnType<typeof createApp>;
  db: Database;
  stop: () => Promise<void>;
}

export async function startTestApp(
  attemptLimits: AttemptLimits = { perIp: 10_000, perEmail: 10_000, windowMs: 60_000 },
  voice: VoiceEngine | null = null,
): Promise<TestContext> {
  const mongod = await MongoMemoryServer.create();
  const client = new MongoClient(mongod.getUri(), { ignoreUndefined: true });
  await client.connect();
  const db = wrapDb(client.db('evidence_test'));
  await ensureIndexes(db);
  const env = loadEnv({
    NODE_ENV: 'test',
    MONGODB_URI: mongod.getUri(),
    SESSION_SECRET: 'test-secret-test-secret-test-secret-0123',
    WEB_ORIGINS: WEB_ORIGIN,
  });
  return {
    app: createApp({ env, db, attemptLimits, voice }),
    db,
    stop: async () => {
      await client.close();
      await mongod.stop();
    },
  };
}

export async function clearDb(db: Database): Promise<void> {
  await Promise.all([
    db.users.deleteMany({}),
    db.posts.deleteMany({}),
    db.tombstones.deleteMany({}),
    db.meta.deleteMany({}),
    db.media.drop().catch(() => undefined),
  ]);
}

/** A signed-in supertest agent (keeps the session cookie between calls). */
export async function signedIn(app: TestContext['app'], email = 'alex@example.com') {
  const agent = request.agent(app);
  const res = await agent
    .post('/api/v1/auth/register')
    .send({ email, password: 'correct horse battery', displayName: 'Alex' });
  if (res.status !== 201)
    throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  return agent;
}

export function makePost(id: string, over: Partial<Post> = {}): Post {
  return {
    id,
    section: 'joys',
    flair: null,
    flairs: [],
    title: '',
    body: `note ${id}`,
    images: [],
    people: [],
    occurredAt: '2026-06-01',
    createdAt: '2026-06-01T10:00:00.000Z',
    updatedAt: '2026-06-01T10:00:00.000Z',
    favorite: false,
    resting: false,
    v: 3,
    ...over,
  };
}
