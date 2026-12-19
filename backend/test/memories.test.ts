import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { API_ERROR } from '@evidence/constants';
import { DEFAULT_SETTINGS, DEFAULT_SPACES } from '@evidence/core';
import { createMemoriesService } from '../src/modules/memories/memories.service';
import {
  PASSWORD,
  PNG,
  WEB_ORIGIN,
  clearDb,
  makeMemory,
  photo,
  signedIn,
  startTestApp,
  testEnv,
  type TestContext,
} from './helpers';

let ctx: TestContext;
beforeAll(async () => {
  ctx = await startTestApp();
});
afterAll(async () => {
  if (ctx) await ctx.stop();
});
beforeEach(async () => clearDb(ctx.db));

type Agent = Awaited<ReturnType<typeof signedIn>>;
const ids = (list: { id: string }[]) => list.map((m) => m.id);
const listAll = async (agent: Agent) => (await agent.get('/api/v1/memories').expect(200)).body;
const upload = (agent: Agent, key: string) =>
  agent
    .post('/api/v1/photos')
    .field('key', key)
    .attach('file', PNG, { filename: 'a.png', contentType: 'image/png' })
    .expect(201);

describe('memories', () => {
  it('requires a session', async () => {
    const res = await request(ctx.app).get('/api/v1/memories');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe(API_ERROR.unauthenticated);
  });

  it('PUT is an idempotent upsert — a double submit keeps one record (PRD K1)', async () => {
    const agent = await signedIn(ctx.app);
    const memory = makeMemory('m1');
    const res = await agent.put('/api/v1/memories/m1').send(memory).expect(200);
    expect(res.body.memory).toEqual(memory);
    await agent.put('/api/v1/memories/m1').send(memory).expect(200);
    const page = await listAll(agent);
    expect(page.memories).toEqual([memory]);
    expect(page.nextCursor).toBeNull();
  });

  it('pages newest first by date, then createdAt, then id, across several pages', async () => {
    const agent = await signedIn(ctx.app);
    const made = [
      makeMemory('a', { date: '2026-01-01' }),
      makeMemory('b', { date: '2026-03-01', createdAt: '2026-03-01T08:00:00.000Z' }),
      makeMemory('c', { date: '2026-03-01', createdAt: '2026-03-01T09:00:00.000Z' }),
      makeMemory('d', { date: '2026-03-01', createdAt: '2026-03-01T09:00:00.000Z' }),
      makeMemory('e', { date: '2026-05-01' }),
    ];
    for (const m of made) await agent.put(`/api/v1/memories/${m.id}`).send(m).expect(200);

    const seen: string[] = [];
    let cursor: string | null = null;
    let pages = 0;
    do {
      const res: request.Response = await agent
        .get('/api/v1/memories')
        .query(cursor ? { limit: 2, cursor } : { limit: 2 })
        .expect(200);
      seen.push(...ids(res.body.memories));
      cursor = res.body.nextCursor;
      pages++;
    } while (cursor);
    expect(seen).toEqual(['e', 'd', 'c', 'b', 'a']);
    expect(pages).toBe(3);

    const bad = await agent.get('/api/v1/memories').query({ cursor: 'not-a-cursor' });
    expect(bad.status).toBe(400);
  });

  it('refuses a save older than the stored copy with 409 CONFLICT', async () => {
    const agent = await signedIn(ctx.app);
    const newer = makeMemory('m', { text: 'newer', updatedAt: '2026-06-02T10:00:00.000Z' });
    await agent.put('/api/v1/memories/m').send(newer).expect(200);
    const stale = await agent
      .put('/api/v1/memories/m')
      .send(makeMemory('m', { text: 'stale', updatedAt: '2026-06-01T10:00:00.000Z' }));
    expect(stale.status).toBe(409);
    expect(stale.body.error.code).toBe(API_ERROR.conflict);
    expect((await listAll(agent)).memories[0].text).toBe('newer');
  });

  it('rejects a body whose id differs from the URL, and invalid memories', async () => {
    const agent = await signedIn(ctx.app);
    expect((await agent.put('/api/v1/memories/a').send(makeMemory('b'))).status).toBe(400);
    const invalid = await agent
      .put('/api/v1/memories/x')
      .send({ ...makeMemory('x'), kind: 'nope' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe(API_ERROR.validation);
  });

  it('isolates users, and strips a smuggled userId', async () => {
    const a = await signedIn(ctx.app, 'a@example.com');
    const b = await signedIn(ctx.app, 'b@example.com');
    const bId = (await b.get('/api/v1/auth/me')).body.user.id;
    await a
      .put('/api/v1/memories/same')
      .send({ ...makeMemory('same', { text: 'mine' }), userId: bId });
    await b.delete('/api/v1/memories/same?keep=0').expect(200);
    await b
      .put('/api/v1/memories/same')
      .send(makeMemory('same', { text: 'theirs' }))
      .expect(200);
    const mine = (await listAll(a)).memories;
    expect(mine).toHaveLength(1);
    expect(mine[0].text).toBe('mine');
    expect(mine[0]).not.toHaveProperty('userId');
  });

  it('delete with keep=1 goes to the bin, which lists it and restores it', async () => {
    const agent = await signedIn(ctx.app);
    await agent.put('/api/v1/memories/m').send(makeMemory('m')).expect(200);
    await agent.delete('/api/v1/memories/m?keep=1').expect(200);
    expect((await listAll(agent)).memories).toHaveLength(0);
    const bin = (await agent.get('/api/v1/memories/deleted').expect(200)).body.deleted;
    expect(bin).toEqual([{ memory: makeMemory('m'), deletedAt: expect.any(String) }]);
    const restored = await agent.post('/api/v1/memories/m/restore').send({}).expect(200);
    expect(restored.body.memory.id).toBe('m');
    expect((await listAll(agent)).memories).toHaveLength(1);
    // Restoring twice is harmless.
    expect((await agent.post('/api/v1/memories/m/restore').send({})).body.memory).toBeNull();
  });

  it('delete without keep cannot be undone and removes the photos', async () => {
    const agent = await signedIn(ctx.app);
    await upload(agent, 'p1:thumb');
    await agent.put('/api/v1/memories/m').send(makeMemory('m', { photos: [photo('p1')] }));
    await agent.delete('/api/v1/memories/m?keep=0').expect(200);
    expect((await agent.post('/api/v1/memories/m/restore').send({})).body.memory).toBeNull();
    expect((await agent.get('/api/v1/photos/p1/thumb')).status).toBe(404);
  });

  it('a save that drops a photo deletes its files', async () => {
    const agent = await signedIn(ctx.app);
    await upload(agent, 'keep:thumb');
    await upload(agent, 'drop:thumb');
    await upload(agent, 'drop:original');
    await agent
      .put('/api/v1/memories/m')
      .send(makeMemory('m', { photos: [photo('keep'), photo('drop')] }))
      .expect(200);
    await agent
      .put('/api/v1/memories/m')
      .send(makeMemory('m', { photos: [photo('keep')], updatedAt: '2026-06-02T10:00:00.000Z' }))
      .expect(200);
    expect((await agent.get('/api/v1/photos/keep/thumb')).status).toBe(200);
    expect((await agent.get('/api/v1/photos/drop/thumb')).status).toBe(404);
    expect((await agent.get('/api/v1/photos/drop/original')).status).toBe(404);
  });

  it('deleting a memory that is already gone succeeds', async () => {
    const agent = await signedIn(ctx.app);
    await agent.delete('/api/v1/memories/missing').expect(200);
  });
});

describe('undo retention purge', () => {
  it('removes expired copies and their photos, but not photos a live memory uses', async () => {
    const agent = await signedIn(ctx.app);
    await upload(agent, 'gone:thumb');
    await upload(agent, 'kept:thumb');
    await agent.put('/api/v1/memories/gone').send(makeMemory('gone', { photos: [photo('gone')] }));
    await agent.put('/api/v1/memories/kept').send(makeMemory('kept', { photos: [photo('kept')] }));
    await agent.delete('/api/v1/memories/gone?keep=1').expect(200);
    await agent.delete('/api/v1/memories/kept?keep=1').expect(200);
    await agent.put('/api/v1/memories/kept').send(makeMemory('kept', { photos: [photo('kept')] }));

    const service = createMemoriesService({ env: testEnv, db: ctx.db });
    const in31Days = new Date(Date.now() + 31 * 24 * 60 * 60 * 1000);
    expect(await service.purgeExpired(in31Days)).toBe(2);
    expect(await ctx.db.deletedMemories.countDocuments()).toBe(0);
    expect((await agent.get('/api/v1/photos/gone/thumb')).status).toBe(404);
    expect((await agent.get('/api/v1/photos/kept/thumb')).status).toBe(200);
  });
});

describe('spaces, events and settings', () => {
  it('starts with the default spaces, writes them down on the first change', async () => {
    const agent = await signedIn(ctx.app);
    expect((await agent.get('/api/v1/spaces')).body.spaces).toEqual(DEFAULT_SPACES);
    const sky = { id: 'ideas', name: 'Ideas', color: 'sky', order: 4 };
    await agent.put('/api/v1/spaces/ideas').send(sky).expect(200);
    expect(ids((await agent.get('/api/v1/spaces')).body.spaces)).toEqual([
      ...DEFAULT_SPACES.map((s) => s.id),
      'ideas',
    ]);
  });

  it('deleting a space clears spaceId on its memories only', async () => {
    const agent = await signedIn(ctx.app);
    await agent.put('/api/v1/memories/in').send(makeMemory('in', { spaceId: 'kind' }));
    await agent.put('/api/v1/memories/out').send(makeMemory('out', { spaceId: 'wins' }));
    await agent.delete('/api/v1/spaces/kind').expect(200);
    expect(ids((await agent.get('/api/v1/spaces')).body.spaces)).toEqual([
      'humans',
      'joys',
      'wins',
    ]);
    const byId = Object.fromEntries(
      (await listAll(agent)).memories.map((m: { id: string; spaceId: string | null }) => [
        m.id,
        m.spaceId,
      ]),
    );
    expect(byId).toEqual({ in: null, out: 'wins' });
  });

  it('deleting an event leaves eventId on its memories', async () => {
    const agent = await signedIn(ctx.app);
    const goa = { id: 'goa', name: 'Goa', color: 'sky', startDate: '2026-05-01', endDate: null };
    await agent.put('/api/v1/events/goa').send(goa).expect(200);
    expect((await agent.get('/api/v1/events')).body.events).toEqual([goa]);
    await agent.put('/api/v1/memories/m').send(makeMemory('m', { eventId: 'goa' }));
    await agent.delete('/api/v1/events/goa').expect(200);
    expect((await agent.get('/api/v1/events')).body.events).toEqual([]);
    expect((await listAll(agent)).memories[0].eventId).toBe('goa');
  });

  it('settings start at the defaults and keep what she saves', async () => {
    const agent = await signedIn(ctx.app);
    expect((await agent.get('/api/v1/settings')).body.settings).toEqual(DEFAULT_SETTINGS);
    await agent.put('/api/v1/settings').send({ appearance: 'dark' }).expect(200);
    expect((await agent.get('/api/v1/settings')).body.settings).toEqual({
      ...DEFAULT_SETTINGS,
      appearance: 'dark',
    });
    // One key at a time: a silenced person stays silenced when the theme changes.
    await agent
      .put('/api/v1/settings')
      .send({ silencedPeople: ['Rohan'] })
      .expect(200);
    await agent.put('/api/v1/settings').send({ appearance: 'light' }).expect(200);
    expect((await agent.get('/api/v1/settings')).body.settings).toEqual({
      appearance: 'light',
      silencedPeople: ['Rohan'],
      silencedEvents: [],
    });
    expect((await agent.put('/api/v1/settings').send({ appearance: 'blue' })).status).toBe(400);
  });
});

describe('erase everything', () => {
  it('removes every record and photo, and keeps her signed in', async () => {
    const agent = await signedIn(ctx.app);
    const other = await signedIn(ctx.app, 'sam@example.com');
    await upload(other, 'theirs:thumb');
    await upload(agent, 'p:thumb');
    await agent.put('/api/v1/memories/m').send(makeMemory('m', { photos: [photo('p')] }));
    await agent.put('/api/v1/memories/d').send(makeMemory('d'));
    await agent.delete('/api/v1/memories/d?keep=1');
    await agent.put('/api/v1/spaces/x').send({ id: 'x', name: 'X', color: 'sky', order: 9 });
    await agent
      .put('/api/v1/events/e')
      .send({ id: 'e', name: 'E', color: 'sky', startDate: '2026-01-01', endDate: '2026-01-01' });
    await agent.put('/api/v1/settings').send({ appearance: 'dark' });

    await agent.delete('/api/v1/account/data').expect(200);
    expect((await listAll(agent)).memories).toEqual([]);
    expect((await agent.get('/api/v1/memories/deleted')).body.deleted).toEqual([]);
    expect((await agent.get('/api/v1/spaces')).body.spaces).toEqual(DEFAULT_SPACES);
    expect((await agent.get('/api/v1/events')).body.events).toEqual([]);
    expect((await agent.get('/api/v1/settings')).body.settings).toEqual(DEFAULT_SETTINGS);
    expect((await agent.get('/api/v1/photos/p/thumb')).status).toBe(404);
    expect((await other.get('/api/v1/photos/theirs/thumb')).status).toBe(200);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(200);
    // Running it again is harmless.
    await agent.delete('/api/v1/account/data').expect(200);
  });

  it('deletes the account itself only with her password, and signs every session out', async () => {
    const agent = await signedIn(ctx.app);
    const other = await signedIn(ctx.app, 'sam@example.com');
    await agent.put('/api/v1/memories/m').send(makeMemory('m'));
    await agent.delete('/api/v1/account').send({ password: 'not-it' }).expect(401);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(200);

    await agent.delete('/api/v1/account').send({ password: PASSWORD }).expect(200);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(401);
    await request(ctx.app)
      .post('/api/v1/auth/login')
      .send({ email: 'alex@example.com', password: PASSWORD })
      .expect(401);
    expect(await ctx.db.memories.countDocuments({})).toBe(0);
    expect((await other.get('/api/v1/auth/me')).status).toBe(200);
    // The email is free again.
    await signedIn(ctx.app);
  });
});

describe('CSRF origin guard', () => {
  it('blocks changes from an unknown origin and allows the web origin', async () => {
    const agent = await signedIn(ctx.app);
    const evil = await agent
      .put('/api/v1/memories/m')
      .set('Origin', 'https://evil.example')
      .send(makeMemory('m'));
    expect(evil.status).toBe(403);
    expect(evil.body.error.code).toBe(API_ERROR.forbiddenOrigin);
    await agent
      .put('/api/v1/memories/m')
      .set('Origin', WEB_ORIGIN)
      .send(makeMemory('m'))
      .expect(200);
  });

  it('refuses form-encoded or plain-text bodies', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'text/plain')
      .send('{"email":"a"}');
    expect(res.status).toBe(415);
  });
});
