import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { API_ERROR } from '@evidence/constants';
import { createPostsService } from '../src/modules/posts/posts.service';
import { loadEnv } from '../src/config/env';
import { clearDb, makePost, signedIn, startTestApp, WEB_ORIGIN, type TestContext } from './helpers';

let ctx: TestContext;
beforeAll(async () => {
  ctx = await startTestApp();
});
afterAll(async () => {
  if (ctx) await ctx.stop();
});
beforeEach(async () => clearDb(ctx.db));

const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

describe('posts', () => {
  it('requires a session', async () => {
    const res = await request(ctx.app).get('/api/v1/posts');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe(API_ERROR.unauthenticated);
  });

  it('PUT is an idempotent upsert — a double submit keeps one record (PRD K1)', async () => {
    const agent = await signedIn(ctx.app);
    const post = makePost('p1');
    await agent.put('/api/v1/posts/p1').send(post).expect(200);
    await agent.put('/api/v1/posts/p1').send(post).expect(200);
    const list = await agent.get('/api/v1/posts').expect(200);
    expect(list.body.posts).toHaveLength(1);
    expect(list.body.posts[0]).toEqual(post);
  });

  it('updates in place and lists newest occurrence first', async () => {
    const agent = await signedIn(ctx.app);
    await agent.put('/api/v1/posts/old').send(makePost('old', { occurredAt: '2026-01-01' }));
    await agent.put('/api/v1/posts/new').send(makePost('new', { occurredAt: '2026-06-01' }));
    await agent
      .put('/api/v1/posts/old')
      .send(makePost('old', { occurredAt: '2026-01-01', favorite: true }));
    const { body } = await agent.get('/api/v1/posts');
    expect(body.posts.map((p: { id: string }) => p.id)).toEqual(['new', 'old']);
    expect(body.posts[1].favorite).toBe(true);
  });

  it('rejects a body whose id differs from the URL, and invalid posts', async () => {
    const agent = await signedIn(ctx.app);
    const mismatch = await agent.put('/api/v1/posts/a').send(makePost('b'));
    expect(mismatch.status).toBe(400);
    const invalid = await agent.put('/api/v1/posts/x').send({ ...makePost('x'), section: 'nope' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe(API_ERROR.validation);
  });

  it('strips smuggled fields like userId', async () => {
    const a = await signedIn(ctx.app, 'a@example.com');
    const b = await signedIn(ctx.app, 'b@example.com');
    const meB = await b.get('/api/v1/auth/me');
    await a.put('/api/v1/posts/p').send({ ...makePost('p'), userId: meB.body.user.id });
    expect((await b.get('/api/v1/posts')).body.posts).toHaveLength(0);
    expect((await a.get('/api/v1/posts')).body.posts).toHaveLength(1);
  });

  it('isolates users: no reading, deleting or overwriting someone else’s post', async () => {
    const a = await signedIn(ctx.app, 'a@example.com');
    const b = await signedIn(ctx.app, 'b@example.com');
    await a.put('/api/v1/posts/shared-id').send(makePost('shared-id', { body: 'mine' }));
    await b.delete('/api/v1/posts/shared-id').expect(200);
    await b.put('/api/v1/posts/shared-id').send(makePost('shared-id', { body: 'theirs' }));
    const aList = (await a.get('/api/v1/posts')).body.posts;
    expect(aList).toHaveLength(1);
    expect(aList[0].body).toBe('mine');
  });

  it('delete keeps an undo copy that restore brings back', async () => {
    const agent = await signedIn(ctx.app);
    await agent.put('/api/v1/posts/p').send(makePost('p'));
    await agent.delete('/api/v1/posts/p?tombstone=1').expect(200);
    expect((await agent.get('/api/v1/posts')).body.posts).toHaveLength(0);
    const restored = await agent.post('/api/v1/posts/p/restore').send({}).expect(200);
    expect(restored.body.post.id).toBe('p');
    expect((await agent.get('/api/v1/posts')).body.posts).toHaveLength(1);
    // Restoring twice is harmless.
    expect((await agent.post('/api/v1/posts/p/restore').send({})).body.post).toBeNull();
  });

  it('delete without a tombstone cannot be undone and removes the images', async () => {
    const agent = await signedIn(ctx.app);
    await agent
      .post('/api/v1/media')
      .field('key', 'img1:thumb')
      .attach('file', PNG, { filename: 't.png', contentType: 'image/png' });
    await agent
      .put('/api/v1/posts/p')
      .send(makePost('p', { images: [{ id: 'img1', width: 1, height: 1, mime: 'image/png' }] }));
    await agent.delete('/api/v1/posts/p?tombstone=0').expect(200);
    expect((await agent.post('/api/v1/posts/p/restore').send({})).body.post).toBeNull();
    expect((await agent.get('/api/v1/media/img1/thumb')).status).toBe(404);
  });

  it('deleting a post that is already gone succeeds', async () => {
    const agent = await signedIn(ctx.app);
    await agent.delete('/api/v1/posts/missing').expect(200);
  });
});

describe('media', () => {
  it('stores and serves an image with hardened headers', async () => {
    const agent = await signedIn(ctx.app);
    await agent
      .post('/api/v1/media')
      .field('key', 'img1:original')
      .attach('file', PNG, { filename: 'a.png', contentType: 'image/png' })
      .expect(201);
    const res = await agent
      .get('/api/v1/media/img1/original')
      .buffer(true)
      .parse((r, cb) => {
        const chunks: Buffer[] = [];
        r.on('data', (c: Buffer) => chunks.push(c));
        r.on('end', () => cb(null, Buffer.concat(chunks)));
      });
    expect(res.status).toBe(200);
    expect(Buffer.compare(res.body as Buffer, PNG)).toBe(0);
    expect(res.headers['content-type']).toBe('image/png');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toContain('sandbox');
  });

  it('serves a non-image upload as opaque bytes, never as HTML', async () => {
    const agent = await signedIn(ctx.app);
    await agent
      .post('/api/v1/media')
      .field('key', 'evil:original')
      .attach('file', Buffer.from('<script>alert(1)</script>'), {
        filename: 'x.html',
        contentType: 'text/html',
      });
    const res = await agent.get('/api/v1/media/evil/original');
    expect(res.headers['content-type']).toBe('application/octet-stream');
  });

  it('a second upload under the same key replaces the first', async () => {
    const agent = await signedIn(ctx.app);
    for (const body of ['first', 'second']) {
      await agent
        .post('/api/v1/media')
        .field('key', 'k:thumb')
        .attach('file', Buffer.from(body), { filename: 'a.png', contentType: 'image/png' });
    }
    expect(await ctx.db.db.collection('media.files').countDocuments()).toBe(1);
  });

  it('rejects a malformed key and keeps other users out', async () => {
    const a = await signedIn(ctx.app, 'a@example.com');
    const b = await signedIn(ctx.app, 'b@example.com');
    const bad = await a
      .post('/api/v1/media')
      .field('key', '../../etc:original')
      .attach('file', PNG, { filename: 'a.png', contentType: 'image/png' });
    expect(bad.status).toBe(400);
    await a
      .post('/api/v1/media')
      .field('key', 'img:thumb')
      .attach('file', PNG, { filename: 'a.png', contentType: 'image/png' });
    expect((await b.get('/api/v1/media/img/thumb')).status).toBe(404);
  });
});

describe('undo retention purge', () => {
  it('removes expired tombstones and their media, but not media of a live post', async () => {
    const agent = await signedIn(ctx.app);
    const upload = (key: string) =>
      agent
        .post('/api/v1/media')
        .field('key', key)
        .attach('file', PNG, { filename: 'a.png', contentType: 'image/png' });
    await upload('gone:thumb');
    await upload('kept:thumb');
    await agent
      .put('/api/v1/posts/gone')
      .send(makePost('gone', { images: [{ id: 'gone', width: 1, height: 1, mime: 'image/png' }] }));
    await agent
      .put('/api/v1/posts/kept')
      .send(makePost('kept', { images: [{ id: 'kept', width: 1, height: 1, mime: 'image/png' }] }));
    await agent.delete('/api/v1/posts/gone').expect(200);
    await agent.delete('/api/v1/posts/kept').expect(200);
    await agent
      .put('/api/v1/posts/kept')
      .send(makePost('kept', { images: [{ id: 'kept', width: 1, height: 1, mime: 'image/png' }] }));

    const service = createPostsService({
      env: loadEnv({ MONGODB_URI: 'mongodb://unused', SESSION_SECRET: 'x'.repeat(40) }),
      db: ctx.db,
    });
    const in31Days = new Date(Date.now() + 31 * 24 * 60 * 60 * 1000);
    expect(await service.purgeExpired(in31Days)).toBe(2);
    expect(await ctx.db.tombstones.countDocuments()).toBe(0);
    expect((await agent.get('/api/v1/media/gone/thumb')).status).toBe(404);
    expect((await agent.get('/api/v1/media/kept/thumb')).status).toBe(200);
  });
});

describe('orphaned media sweep', () => {
  it('removes photos no post or undo record points at, once the grace period has passed', async () => {
    const agent = await signedIn(ctx.app);
    const upload = (key: string) =>
      agent
        .post('/api/v1/media')
        .field('key', key)
        .attach('file', PNG, { filename: 'a.png', contentType: 'image/png' })
        .expect(201);
    await upload('live:thumb');
    await upload('undo:thumb');
    await upload('lost:thumb');
    await upload('lost:original');
    const image = (id: string) => ({ images: [{ id, width: 1, height: 1, mime: 'image/png' }] });
    await agent
      .put('/api/v1/posts/live')
      .send(makePost('live', image('live')))
      .expect(200);
    await agent
      .put('/api/v1/posts/undo')
      .send(makePost('undo', image('undo')))
      .expect(200);
    await agent.delete('/api/v1/posts/undo').expect(200);

    const service = createPostsService({
      env: loadEnv({ MONGODB_URI: 'mongodb://unused', SESSION_SECRET: 'x'.repeat(40) }),
      db: ctx.db,
    });
    // Too fresh: the post that uses it may still be on its way.
    expect(await service.sweepOrphanedMedia(new Date())).toBe(0);
    const in2Days = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    expect(await service.sweepOrphanedMedia(in2Days)).toBe(2);
    expect((await agent.get('/api/v1/media/lost/thumb')).status).toBe(404);
    expect((await agent.get('/api/v1/media/live/thumb')).status).toBe(200);
    expect((await agent.get('/api/v1/media/undo/thumb')).status).toBe(200);
  });
});

describe('CSRF origin guard', () => {
  it('blocks changes from an unknown origin and allows the web origin', async () => {
    const agent = await signedIn(ctx.app);
    const evil = await agent
      .put('/api/v1/posts/p')
      .set('Origin', 'https://evil.example')
      .send(makePost('p'));
    expect(evil.status).toBe(403);
    expect(evil.body.error.code).toBe(API_ERROR.forbiddenOrigin);
    await agent.put('/api/v1/posts/p').set('Origin', WEB_ORIGIN).send(makePost('p')).expect(200);
  });

  it('refuses form-encoded or plain-text bodies', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'text/plain')
      .send('{"email":"a"}');
    expect(res.status).toBe(415);
  });
});

describe('meta and erase', () => {
  it('stores per-user records and erases everything on request', async () => {
    const agent = await signedIn(ctx.app);
    await agent
      .put('/api/v1/meta/checkins')
      .send({ value: [{ at: '2026-06-01', felt: 'better' }] })
      .expect(200);
    expect((await agent.get('/api/v1/meta/checkins')).body.value).toEqual([
      { at: '2026-06-01', felt: 'better' },
    ]);
    await agent
      .post('/api/v1/media')
      .field('key', 'i:thumb')
      .attach('file', PNG, { filename: 'a.png', contentType: 'image/png' });
    await agent.put('/api/v1/posts/p').send(makePost('p'));

    await agent.delete('/api/v1/account/data').expect(200);
    expect((await agent.get('/api/v1/posts')).body.posts).toEqual([]);
    expect((await agent.get('/api/v1/meta/checkins')).body.value).toBeNull();
    expect((await agent.get('/api/v1/media/i/thumb')).status).toBe(404);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(200); // still signed in
  });

  it('rejects malformed meta keys', async () => {
    const agent = await signedIn(ctx.app);
    expect((await agent.get('/api/v1/meta/Bad%20Key')).status).toBe(400);
  });
});
