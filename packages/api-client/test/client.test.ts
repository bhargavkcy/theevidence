import { describe, it, expect, vi } from 'vitest';
import { API_ERROR, CLIENT_ERROR } from '@evidence/constants';
import type { Post } from '@evidence/core';
import { createApiClient } from '../src/client';

const post: Post = {
  id: 'p1',
  section: 'joys',
  flair: null,
  title: '',
  body: 'hello',
  images: [],
  people: [],
  occurredAt: '2026-06-01',
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
  favorite: false,
  resting: false,
};

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function clientWith(responder: (url: string, init: RequestInit) => Response | Promise<Response>) {
  const calls: { url: string; init: RequestInit }[] = [];
  const onUnauthenticated = vi.fn();
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const i = init ?? {};
    calls.push({ url, init: i });
    return responder(url, i);
  }) as typeof fetch;
  const api = createApiClient({ origin: 'https://app.test', fetchImpl, onUnauthenticated });
  return { api, calls, onUnauthenticated };
}

describe('createApiClient', () => {
  it('builds URLs from config, sends cookies, and returns validated data', async () => {
    const { api, calls } = clientWith(() => json(200, { post }));
    const r = await api.posts.put(post);
    expect(r).toEqual({ ok: true, data: post });
    expect(calls[0]?.url).toBe('https://app.test/api/v1/posts/p1');
    expect(calls[0]?.init.method).toBe('PUT');
    expect(calls[0]?.init.credentials).toBe('include');
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual(post);
  });

  it('encodes path parameters and query strings', async () => {
    const { api, calls } = clientWith(() => json(200, { ok: true }));
    await api.posts.remove('a/b', true);
    expect(calls[0]?.url).toBe('https://app.test/api/v1/posts/a%2Fb?tombstone=1');
  });

  it('rejects a response that does not match the schema', async () => {
    const { api } = clientWith(() => json(200, { posts: [{ id: 1 }] }));
    const r = await api.posts.list();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe(CLIENT_ERROR.badResponse);
  });

  it('maps API errors to typed codes and fires onUnauthenticated on 401', async () => {
    const { api, onUnauthenticated } = clientWith(() =>
      json(401, { error: { code: API_ERROR.unauthenticated, message: 'Please sign in.' } }),
    );
    const r = await api.posts.list();
    expect(r).toEqual({
      ok: false,
      status: 401,
      code: API_ERROR.unauthenticated,
      message: 'Please sign in.',
    });
    expect(onUnauthenticated).toHaveBeenCalledOnce();
  });

  it('does not treat wrong credentials as an expired session', async () => {
    const { api, onUnauthenticated } = clientWith(() =>
      json(401, {
        error: { code: API_ERROR.invalidCredentials, message: 'Wrong email or password.' },
      }),
    );
    const r = await api.auth.login({ email: 'a@b.co', password: 'x' });
    expect(r.ok).toBe(false);
    expect(onUnauthenticated).not.toHaveBeenCalled();
  });

  it('returns a network failure instead of throwing', async () => {
    const { api } = clientWith(() => {
      throw new TypeError('Failed to fetch');
    });
    const r = await api.posts.list();
    expect(r).toMatchObject({ ok: false, status: 0, code: CLIENT_ERROR.network });
  });

  it('falls back to INTERNAL_ERROR for a non-JSON error body', async () => {
    const { api } = clientWith(() => new Response('<html>502</html>', { status: 502 }));
    const r = await api.posts.list();
    expect(r).toMatchObject({ ok: false, status: 502, code: API_ERROR.internal });
  });
});
