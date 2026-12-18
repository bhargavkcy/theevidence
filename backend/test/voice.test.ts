import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { API_ERROR } from '@evidence/constants';
import { signedIn, startTestApp, type TestContext } from './helpers';

const LIMITS = { perIp: 10_000, perEmail: 10_000, uploadsPerUser: 10_000, windowMs: 60_000 };
const AUDIO = Buffer.from('1a45dfa3', 'hex'); // a WebM header is enough: the engine is fake

let set: TestContext;
let unset: TestContext;
const heard: { mime: string; names: string[] }[] = [];
beforeAll(async () => {
  set = await startTestApp(LIMITS, {
    text: async (_audio, mime, names) => {
      heard.push({ mime, names });
      return 'Arjun made filter coffee.';
    },
  });
  unset = await startTestApp(LIMITS, null);
});
afterAll(async () => {
  await set?.stop();
  await unset?.stop();
});

describe('voice → words', () => {
  let agent: Awaited<ReturnType<typeof signedIn>>;
  beforeAll(async () => {
    agent = await signedIn(set.app);
  });
  it('requires a session', async () => {
    await request(set.app)
      .post('/api/v1/voice/text')
      .attach('file', AUDIO, { filename: 'voice.webm', contentType: 'audio/webm' })
      .expect(401);
  });

  it('returns the words and passes her names along', async () => {
    const res = await agent
      .post('/api/v1/voice/text')
      .field('names', 'Arjun, Riya')
      .attach('file', AUDIO, { filename: 'voice.webm', contentType: 'audio/webm' })
      .expect(200);
    expect(res.body).toEqual({ text: 'Arjun made filter coffee.' });
    expect(heard.at(-1)).toEqual({ mime: 'audio/webm', names: ['Arjun', 'Riya'] });
  });

  it('refuses anything that is not a recording', async () => {
    await agent
      .post('/api/v1/voice/text')
      .attach('file', Buffer.from('<html>'), { filename: 'x.html', contentType: 'text/html' })
      .expect(400);
  });

  it('says it is unavailable until the server is set up, so the app uses the device', async () => {
    const other = await signedIn(unset.app);
    const res = await other
      .post('/api/v1/voice/text')
      .attach('file', AUDIO, { filename: 'voice.webm', contentType: 'audio/webm' })
      .expect(503);
    expect(res.body.error.code).toBe(API_ERROR.unavailable);
  });
});
