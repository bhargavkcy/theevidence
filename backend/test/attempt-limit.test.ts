import express from 'express';
import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { API_ERROR } from '@evidence/constants';
import { ensureIndexes, wrapDb, type Database } from '../src/database/mongo';
import { attemptLimit, concurrencyLimit, windows } from '../src/middleware/attempt-limit';
import { errorHandler } from '../src/middleware/error-handler';

let mongod: MongoMemoryServer;
let client: MongoClient;
let db: Database;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  client = await new MongoClient(mongod.getUri()).connect();
  db = wrapDb(client.db('limits_test'));
  await ensureIndexes(db);
});
afterAll(async () => {
  await client?.close();
  await mongod?.stop();
});
beforeEach(async () => {
  await db.rateLimits.deleteMany({});
});

/** A sign-in that succeeds only for the password "right". */
function appWith(clock: { t: number }, trustProxy = true) {
  const app = express();
  app.set('trust proxy', trustProxy ? 1 : false);
  app.use(express.json());
  app.post(
    '/login',
    attemptLimit(db, { perIp: 5, perEmail: 2, uploadsPerUser: 0, windowMs: 1000 }, () => clock.t),
    (req, res) => {
      const ok = (req.body as { password?: string }).password === 'right';
      res.status(ok ? 200 : 401).json({ ok });
    },
  );
  app.use(errorHandler);
  return app;
}

const tryLogin = (app: express.Express, email: string, password = 'wrong', ip = '203.0.113.7') =>
  request(app).post('/login').set('X-Forwarded-For', ip).send({ email, password });

describe('windows', () => {
  it('counts every hit exactly once, even all at the same moment', async () => {
    const counts = windows(db, 1000, () => 0);
    const seen = await Promise.all(Array.from({ length: 20 }, () => counts.add('k')));
    expect([...seen].sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(await counts.count('k')).toBe(20);
  });

  it('starts again at 1 once the window has passed, with a new end', async () => {
    const clock = { t: 0 };
    const counts = windows(db, 1000, () => clock.t);
    await counts.add('k');
    await counts.add('k');
    clock.t = 999;
    expect(await counts.add('k')).toBe(3);
    expect((await db.rateLimits.findOne({ _id: 'k' }))?.expiresAt.getTime()).toBe(1000);
    clock.t = 1000;
    expect(await counts.count('k')).toBe(0);
    expect(await counts.add('k')).toBe(1);
    expect((await db.rateLimits.findOne({ _id: 'k' }))?.expiresAt.getTime()).toBe(2000);
  });
});

describe('attemptLimit', () => {
  it('blocks guessing one account, whatever the email casing', async () => {
    const app = appWith({ t: 0 });
    expect((await tryLogin(app, 'alex@example.com')).status).toBe(401);
    expect((await tryLogin(app, ' ALEX@example.com')).status).toBe(401);
    const blocked = await tryLogin(app, 'alex@example.com', 'right');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe(API_ERROR.tooManyRequests);
    // Other people are not punished for one account's limit.
    expect((await tryLogin(app, 'sam@example.com', 'right', '198.51.100.4')).status).toBe(200);
  });

  it('only failed sign-ins count toward an email', async () => {
    const app = appWith({ t: 0 });
    for (let i = 0; i < 4; i++) {
      const ip = `198.51.100.${i}`;
      expect((await tryLogin(app, 'alex@example.com', 'right', ip)).status).toBe(200);
    }
    expect((await tryLogin(app, 'alex@example.com')).status).toBe(401);
    expect((await tryLogin(app, 'alex@example.com', 'right')).status).toBe(200);
  });

  it('blocks one address trying many accounts', async () => {
    const app = appWith({ t: 0 });
    for (let i = 0; i < 5; i++) expect((await tryLogin(app, `u${i}@example.com`)).status).toBe(401);
    expect((await tryLogin(app, 'u9@example.com')).status).toBe(429);
    // A different visitor is unaffected.
    expect((await tryLogin(app, 'u9@example.com', 'wrong', '198.51.100.4')).status).toBe(401);
  });

  it('still caps an address when no proxy header is sent', async () => {
    const app = appWith({ t: 0 }, false);
    const bare = (email: string) => request(app).post('/login').send({ email, password: 'x' });
    for (let i = 0; i < 5; i++) expect((await bare(`u${i}@example.com`)).status).toBe(401);
    expect((await bare('u9@example.com')).status).toBe(429);
  });

  it('on Vercel, counts by the address Vercel gives', async () => {
    process.env.VERCEL = '1';
    try {
      const app = appWith({ t: 0 });
      const at = (ip: string, email: string) =>
        tryLogin(app, email, 'x', '203.0.113.7').set('X-Vercel-Forwarded-For', ip);
      for (let i = 0; i < 5; i++)
        expect((await at('192.0.2.1', `u${i}@example.com`)).status).toBe(401);
      expect((await at('192.0.2.1', 'u9@example.com')).status).toBe(429);
      // Same X-Forwarded-For, different real visitor.
      expect((await at('192.0.2.2', 'u9@example.com')).status).toBe(401);
    } finally {
      delete process.env.VERCEL;
    }
  });

  it('lets people try again once the window has passed', async () => {
    const clock = { t: 0 };
    const app = appWith(clock);
    await tryLogin(app, 'alex@example.com');
    await tryLogin(app, 'alex@example.com');
    expect((await tryLogin(app, 'alex@example.com')).status).toBe(429);
    clock.t = 1001;
    expect((await tryLogin(app, 'alex@example.com', 'right')).status).toBe(200);
  });
});

describe('concurrencyLimit', () => {
  it('turns requests away while the cap is busy, then lets them in again', async () => {
    let release = (): void => {};
    const held = new Promise<void>((r) => {
      release = r;
    });
    const app = express();
    app.post('/login', concurrencyLimit(1), async (_req, res) => {
      await held;
      res.json({ ok: true });
    });
    app.use(errorHandler);

    const first = request(app)
      .post('/login')
      .then((r) => r.status);
    // Give the first request time to enter the handler.
    await new Promise((r) => setTimeout(r, 50));
    const busy = await request(app).post('/login');
    expect(busy.status).toBe(429);
    expect(busy.body.error.code).toBe(API_ERROR.tooManyRequests);
    release();
    expect(await first).toBe(200);
    expect((await request(app).post('/login')).status).toBe(200);
  });
});
