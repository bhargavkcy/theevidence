import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Express } from 'express';

const SECRET = 'cron-secret-cron-secret';
let mongod: MongoMemoryServer;
let app: Express;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  Object.assign(process.env, {
    NODE_ENV: 'test',
    MONGODB_URI: mongod.getUri(),
    MONGODB_DB: 'vercel_test',
    SESSION_SECRET: 'test-secret-test-secret-test-secret-0123',
    CRON_SECRET: SECRET,
  });
  app = (await import('../src/vercel')).default;
});
afterAll(async () => {
  for (const k of ['MONGODB_URI', 'MONGODB_DB', 'SESSION_SECRET', 'CRON_SECRET'])
    delete process.env[k];
  await mongod?.stop();
});

describe('Vercel entry', () => {
  it('connects on the first request and serves the API', async () => {
    expect((await request(app).get('/api/health')).body).toEqual({ ok: true });
    expect((await request(app).get('/api/v1/auth/me')).status).toBe(401);
  });

  it('runs the daily cleanup only with the cron secret', async () => {
    expect((await request(app).get('/api/jobs/purge')).status).toBe(401);
    const wrong = await request(app).get('/api/jobs/purge').set('Authorization', 'Bearer nope');
    expect(wrong.status).toBe(401);
    const ok = await request(app).get('/api/jobs/purge').set('Authorization', `Bearer ${SECRET}`);
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({ expired: 0, orphans: 0 });
  });
});
