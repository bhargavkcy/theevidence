import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { API_ERROR } from '@evidence/constants';
import { createApp } from '../src/app';
import { createPhotosService, photoTypeOf } from '../src/modules/photos/photos.service';
import {
  PNG,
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
const send = (agent: Agent, key: string, bytes: Buffer = PNG, contentType = 'image/png') =>
  agent.post('/api/v1/photos').field('key', key).attach('file', bytes, { filename: 'a', contentType });
const bytesOf = (agent: Agent, path: string) =>
  agent
    .get(path)
    .buffer(true)
    .parse((r, cb) => {
      const chunks: Buffer[] = [];
      r.on('data', (c: Buffer) => chunks.push(c));
      r.on('end', () => cb(null, Buffer.concat(chunks)));
    });

const isoBox = (...brands: string[]) => {
  const b = Buffer.alloc(8 + 4 * (brands.length + 1));
  b.writeUInt32BE(b.length, 0);
  b.write('ftyp', 4, 'latin1');
  b.write(brands[0] ?? '', 8, 'latin1');
  brands.slice(1).forEach((x, i) => b.write(x, 16 + 4 * i, 'latin1'));
  return b;
};

describe('photoTypeOf', () => {
  it('reads the real type from the first bytes', () => {
    expect(photoTypeOf(Buffer.from('ffd8ffe000104a46', 'hex'))).toBe('image/jpeg');
    expect(photoTypeOf(PNG)).toBe('image/png');
    expect(photoTypeOf(Buffer.from('GIF89a......', 'latin1'))).toBe('image/gif');
    expect(photoTypeOf(Buffer.from('RIFF\0\0\0\0WEBPVP8 ', 'latin1'))).toBe('image/webp');
    expect(photoTypeOf(isoBox('heic', 'mif1', 'heic'))).toBe('image/heic');
    expect(photoTypeOf(isoBox('mif1', 'mif1', 'avif'))).toBe('image/avif');
    expect(photoTypeOf(isoBox('mif1', 'mif1'))).toBe('image/heif');
    expect(photoTypeOf(Buffer.from('<svg onload=alert(1)>'))).toBeNull();
    expect(photoTypeOf(Buffer.alloc(0))).toBeNull();
  });

  it('knows a kept voice note too', () => {
    expect(photoTypeOf(Buffer.from('1a45dfa3', 'hex'))).toBe('audio/webm');
    expect(photoTypeOf(Buffer.from('OggS\0', 'latin1'))).toBe('audio/ogg');
    expect(photoTypeOf(isoBox('M4A ', 'M4A ', 'mp42'))).toBe('audio/mp4');
    expect(photoTypeOf(Buffer.from('RIFF\0\0\0\0WAVEfmt ', 'latin1'))).toBe('audio/wav');
    expect(photoTypeOf(Buffer.from('ID3\x04', 'latin1'))).toBe('audio/mpeg');
  });
});

describe('photos', () => {
  it('stores and serves a photo with hardened headers', async () => {
    const agent = await signedIn(ctx.app);
    expect((await send(agent, 'p1:original')).status).toBe(201);
    const res = await bytesOf(agent, '/api/v1/photos/p1/original');
    expect(res.status).toBe(200);
    expect(Buffer.compare(res.body as Buffer, PNG)).toBe(0);
    expect(res.headers['content-type']).toBe('image/png');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toContain('sandbox');
  });

  it('refuses a file that is not a photo, whatever type it claims', async () => {
    const agent = await signedIn(ctx.app);
    const res = await send(agent, 'evil:original', Buffer.from('<script>alert(1)</script>'));
    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe(API_ERROR.unsupportedMedia);
    expect((await agent.get('/api/v1/photos/evil/original')).status).toBe(404);
  });

  it('a second upload under the same key replaces the first', async () => {
    const agent = await signedIn(ctx.app);
    const jpeg = Buffer.from('ffd8ffe000104a46', 'hex');
    await send(agent, 'k:thumb').expect(201);
    await send(agent, 'k:thumb', jpeg, 'image/jpeg').expect(201);
    expect(await ctx.db.db.collection('photos.files').countDocuments()).toBe(1);
    const res = await bytesOf(agent, '/api/v1/photos/k/thumb');
    expect(Buffer.compare(res.body as Buffer, jpeg)).toBe(0);
    expect(res.headers['content-type']).toBe('image/jpeg');
  });

  it('rejects a malformed key and keeps other users out', async () => {
    const a = await signedIn(ctx.app, 'a@example.com');
    const b = await signedIn(ctx.app, 'b@example.com');
    expect((await send(a, '../../etc:original')).status).toBe(400);
    await send(a, 'img:thumb').expect(201);
    expect((await b.get('/api/v1/photos/img/thumb')).status).toBe(404);
  });

  it('caps uploads per user', async () => {
    const app = createApp({
      env: testEnv,
      db: ctx.db,
      attemptLimits: { perIp: 1000, perEmail: 1000, uploadsPerUser: 2, windowMs: 60_000 },
    });
    const a = await signedIn(app, 'a@example.com');
    const b = await signedIn(app, 'b@example.com');
    await send(a, 'x:thumb').expect(201);
    await send(a, 'y:thumb').expect(201);
    const third = await send(a, 'z:thumb');
    expect(third.status).toBe(429);
    expect(third.body.error.code).toBe(API_ERROR.tooManyRequests);
    await send(b, 'x:thumb').expect(201);
  });

  it('refuses a file over 4 MB', async () => {
    const agent = await signedIn(ctx.app);
    const big = Buffer.concat([PNG, Buffer.alloc(4 * 1024 * 1024)]);
    const res = await send(agent, 'big:original', big);
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe(API_ERROR.payloadTooLarge);
    expect(res.body.error.message).toContain('4 MB');
  });
});

describe('orphaned photo sweep', () => {
  it('removes photos no memory or deleted copy points at, once the grace period has passed', async () => {
    const agent = await signedIn(ctx.app);
    for (const key of ['live:thumb', 'undo:thumb', 'lost:thumb', 'lost:original'])
      await send(agent, key).expect(201);
    await agent.put('/api/v1/memories/live').send(makeMemory('live', { photos: [photo('live')] }));
    await agent.put('/api/v1/memories/undo').send(makeMemory('undo', { photos: [photo('undo')] }));
    await agent.delete('/api/v1/memories/undo?keep=1').expect(200);

    const service = createPhotosService({ env: testEnv, db: ctx.db });
    // Too fresh: the memory that uses it may still be on its way.
    expect(await service.sweepOrphans(new Date())).toBe(0);
    const in2Days = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    expect(await service.sweepOrphans(in2Days)).toBe(2);
    expect((await agent.get('/api/v1/photos/lost/thumb')).status).toBe(404);
    expect((await agent.get('/api/v1/photos/live/thumb')).status).toBe(200);
    expect((await agent.get('/api/v1/photos/undo/thumb')).status).toBe(200);
  });
});
