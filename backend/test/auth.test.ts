import { randomBytes, scryptSync } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { API_ERROR, SESSION_COOKIE } from '@evidence/constants';
import { loadEnv } from '../src/config/env';
import { PASSWORD, clearDb, signedIn, startTestApp, type TestContext } from './helpers';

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

const register = (body: Record<string, string>) =>
  request(ctx.app)
    .post('/api/v1/auth/register')
    .send({ email: 'a@b.co', password: PASSWORD, name: 'A', username: 'someone', ...body });

describe('auth', () => {
  it('register starts an httpOnly, SameSite=Lax session and hides the password hash', async () => {
    const res = await register({ email: 'Alex@Example.com ', name: 'Alex', username: 'Alex.K' });
    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      id: expect.any(String),
      email: 'alex@example.com',
      username: 'alex.k',
      name: 'Alex',
      createdAt: expect.any(String),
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
    const res = await register({ email: 'ALEX@example.com', username: 'other' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe(API_ERROR.emailTaken);
  });

  it('signs up with only an email and a password, more than once', async () => {
    for (const email of ['one@example.com', 'two@example.com']) {
      const res = await request(ctx.app)
        .post('/api/v1/auth/register')
        .send({ email, password: PASSWORD });
      expect(res.status).toBe(201);
      expect(res.body.user).toMatchObject({ email, name: '', username: null });
    }
  });

  it('rejects a username that is taken, whatever its casing', async () => {
    await signedIn(ctx.app, 'alex@example.com', 'alex');
    const res = await register({ email: 'sam@example.com', username: 'ALEX' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe(API_ERROR.usernameTaken);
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
      .send({ email: 'alex@example.com', password: PASSWORD });
    expect(res.status).toBe(200);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(200);
  });

  it('upgrades a hash made with older, weaker settings on login', async () => {
    const salt = randomBytes(16);
    const key = scryptSync(PASSWORD, salt, 64, { N: 16_384, r: 8, p: 1 });
    const old = ['scrypt', 16_384, 8, 1, salt.toString('base64'), key.toString('base64')].join('$');
    const now = new Date();
    await ctx.db.users.insertOne({
      _id: new ObjectId(),
      email: 'old@example.com',
      username: null,
      name: 'Old',
      passwordHash: old,
      passwordChangedAt: null,
      createdAt: now,
      updatedAt: now,
    });
    const login = () =>
      request(ctx.app)
        .post('/api/v1/auth/login')
        .send({ email: 'old@example.com', password: PASSWORD });
    expect((await login()).status).toBe(200);
    const stored = (await ctx.db.users.findOne({ email: 'old@example.com' }))?.passwordHash;
    expect(stored?.split('$')[1]).toBe(String(2 ** 17));
    expect((await login()).status).toBe(200);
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
      .get('/api/v1/memories')
      .set('Cookie', `${SESSION_COOKIE}=not.a.jwt`);
    expect(res.status).toBe(401);
    expect(cookieHeader(res)).toMatch(
      new RegExp(`${SESSION_COOKIE}=;.*Expires=Thu, 01 Jan 1970`, 'i'),
    );
  });

  it('rejects a weak password with a readable reason', async () => {
    const res = await register({ password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe(API_ERROR.validation);
    expect(res.body.error.message).toContain('password');
  });
});

describe('users', () => {
  it('changes name and username, and refuses a taken username', async () => {
    await signedIn(ctx.app, 'sam@example.com', 'sam');
    const agent = await signedIn(ctx.app, 'alex@example.com', 'alex');
    const res = await agent.patch('/api/v1/users/me').send({ name: 'Alexandra', username: 'Lexi' });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ name: 'Alexandra', username: 'lexi' });
    expect((await agent.get('/api/v1/auth/me')).body.user.username).toBe('lexi');

    const taken = await agent.patch('/api/v1/users/me').send({ username: 'sam' });
    expect(taken.status).toBe(409);
    expect(taken.body.error.code).toBe(API_ERROR.usernameTaken);
    expect((await agent.patch('/api/v1/users/me').send({})).status).toBe(400);
  });

  it('a password change signs out every other device, but not this one', async () => {
    const here = await signedIn(ctx.app);
    const there = request.agent(ctx.app);
    await there
      .post('/api/v1/auth/login')
      .send({ email: 'alex@example.com', password: PASSWORD })
      .expect(200);

    const wrong = await here
      .post('/api/v1/users/me/password')
      .send({ currentPassword: 'not it at all', newPassword: 'a brand new password' });
    expect(wrong.status).toBe(401);
    expect(wrong.body.error.code).toBe(API_ERROR.invalidCredentials);

    await here
      .post('/api/v1/users/me/password')
      .send({ currentPassword: PASSWORD, newPassword: 'a brand new password' })
      .expect(200);
    expect((await here.get('/api/v1/auth/me')).status).toBe(200);
    expect((await there.get('/api/v1/auth/me')).status).toBe(401);

    const login = (password: string) =>
      request(ctx.app).post('/api/v1/auth/login').send({ email: 'alex@example.com', password });
    expect((await login(PASSWORD)).status).toBe(401);
    expect((await login('a brand new password')).status).toBe(200);
  });
});

describe('environment', () => {
  it('names the missing credential instead of crashing obscurely', () => {
    expect(() => loadEnv({ SESSION_SECRET: 'x'.repeat(40) })).toThrow(/MONGODB_URI/);
    expect(() => loadEnv({ MONGODB_URI: 'mongodb://x' })).toThrow(/SESSION_SECRET/);
  });
});
