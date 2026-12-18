import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import type { Memory } from '@evidence/core';
import { createApp } from '../src/app';
import { loadEnv } from '../src/config/env';
import { ensureIndexes, wrapDb, type Database } from '../src/database/mongo';
import type { AttemptLimits } from '../src/middleware/attempt-limit';
import type { VoiceEngine } from '../src/modules/voice/voice.engine';

export const WEB_ORIGIN = 'http://localhost:3000';
export const PASSWORD = 'correct horse battery';

export const testEnv = loadEnv({
  NODE_ENV: 'test',
  MONGODB_URI: 'mongodb://unused',
  SESSION_SECRET: 'test-secret-test-secret-test-secret-0123',
  WEB_ORIGINS: WEB_ORIGIN,
});

export interface TestContext {
  app: ReturnType<typeof createApp>;
  db: Database;
  stop: () => Promise<void>;
}

export async function startTestApp(
  attemptLimits: AttemptLimits = {
    perIp: 10_000,
    perEmail: 10_000,
    uploadsPerUser: 10_000,
    windowMs: 60_000,
  },
  voice: VoiceEngine | null = null,
): Promise<TestContext> {
  const mongod = await MongoMemoryServer.create();
  const client = new MongoClient(mongod.getUri());
  await client.connect();
  const db = wrapDb(client.db('evidence_test'));
  await ensureIndexes(db);
  return {
    app: createApp({ env: testEnv, db, attemptLimits, voice }),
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
    db.memories.deleteMany({}),
    db.spaces.deleteMany({}),
    db.events.deleteMany({}),
    db.deletedMemories.deleteMany({}),
    db.settings.deleteMany({}),
    db.rateLimits.deleteMany({}),
    db.db.collection('photos.files').deleteMany({}),
    db.db.collection('photos.chunks').deleteMany({}),
  ]);
}

/** A signed-in supertest agent (keeps the session cookie between calls). */
export async function signedIn(
  app: TestContext['app'],
  email = 'alex@example.com',
  username = email.replace(/[^a-z0-9]/g, '_'),
) {
  const agent = request.agent(app);
  const res = await agent
    .post('/api/v1/auth/register')
    .send({ email, password: PASSWORD, name: 'Alex', username });
  if (res.status !== 201)
    throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  return agent;
}

export function makeMemory(id: string, over: Partial<Memory> = {}): Memory {
  return {
    id,
    kind: 'note',
    title: '',
    text: `note ${id}`,
    photos: [],
    tags: [],
    people: [],
    spaceId: null,
    eventId: null,
    date: '2026-06-01',
    time: null,
    saidBy: null,
    howWeMet: null,
    personStatus: null,
    isFavorite: false,
    isQuiet: false,
    isExample: false,
    createdAt: '2026-06-01T10:00:00.000Z',
    updatedAt: '2026-06-01T10:00:00.000Z',
    ...over,
  };
}

export const photo = (id: string) => ({
  id,
  width: 1,
  height: 1,
  type: 'image/png',
  fileName: null,
  sizeBytes: null,
  hasPreview: true,
});

/** The smallest bytes that pass the upload check. */
export const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
