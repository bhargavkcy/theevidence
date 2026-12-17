import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { API_ERROR, SESSION_COOKIE } from '@evidence/constants';
import { loadEnv } from '../src/config/env';
import { clearDb, signedIn, startTestApp, type TestContext } from './helpers';

let ctx: TestContext;
beforeAll(async () => {
  ctx = await startTestApp();
});
afterAll(async () => {
  if (ctx) await ctx.stop();
});
beforeEach(async () => clearDb(ctx.db));

const cookieHeader = (res: request.Response): string => {
  const raw: unknown = res.headers['set-cookie'];
  return Array.isArray(raw) ? raw.join('; ') : String(raw ?? '');
};

describe('auth', () => {
  it('register starts an httpOnly, SameSite=Lax session and hides the password hash', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/auth/register')
      .send({ email: 'Alex@Example.com ', password: 'correct horse battery', displayName: 'Alex' });
    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      id: expect.any(String),
      email: 'alex@example.com',
      displayName: 'Alex',
    });
    const cookie = cookieHeader(res);
    expect(cookie).toContain(`${SESSION_COOKIE}=`);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(JSON.stringify(res.body)).not.toContain('scrypt');
  });

  it('me returns the user for a valid session', async () => {
    const agent = await signedIn(ctx.app);
    const res = await agent.get('/api/v1/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('alex@example.com');
  });

  it('rejects a duplicate email regardless of case', async () => {
    await signedIn(ctx.app, 'alex@example.com');
    const res = await request(ctx.app)
      .post('/api/v1/auth/register')
      .send({ email: 'ALEX@example.com', password: 'another password', displayName: 'A' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe(API_ERROR.emailTaken);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await signedIn(ctx.app);
    const wrong = await request(ctx.app)
      .post('/api/v1/auth/login')
      .send({ email: 'alex@example.com', password: 'nope nope nope' });
    const unknown = await request(ctx.app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@example.com', password: 'nope nope nope' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
    expect(wrong.body.error.code).toBe(API_ERROR.invalidCredentials);
  });

  it('logs in with the right password', async () => {
    await signedIn(ctx.app);
    const agent = request.agent(ctx.app);
    const res = await agent
      .post('/api/v1/auth/login')
      .send({ email: 'alex@example.com', password: 'correct horse battery' });
    expect(res.status).toBe(200);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(200);
  });

  it('logout ends the session', async () => {
    const agent = await signedIn(ctx.app);
    expect((await agent.post('/api/v1/auth/logout').send({})).status).toBe(200);
    const me = await agent.get('/api/v1/auth/me');
    expect(me.status).toBe(401);
    expect(me.body.error.code).toBe(API_ERROR.unauthenticated);
  });

  it('ignores a tampered session cookie, and deletes it so the web guard cannot loop', async () => {
    const res = await request(ctx.app)
      .get('/api/v1/posts')
      .set('Cookie', `${SESSION_COOKIE}=not.a.jwt`);
    expect(res.status).toBe(401);
    expect(cookieHeader(res)).toMatch(
      new RegExp(`${SESSION_COOKIE}=;.*Expires=Thu, 01 Jan 1970`, 'i'),
    );
  });

  it('rejects a weak password with a readable reason', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/auth/register')
      .send({ email: 'a@b.co', password: 'short', displayName: 'A' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe(API_ERROR.validation);
    expect(res.body.error.message).toContain('password');
  });
});

describe('environment', () => {
  it('names the missing credential instead of crashing obscurely', () => {
    expect(() => loadEnv({ SESSION_SECRET: 'x'.repeat(40) })).toThrow(/MONGODB_URI/);
    expect(() => loadEnv({ MONGODB_URI: 'mongodb://x' })).toThrow(/SESSION_SECRET/);
  });
});
