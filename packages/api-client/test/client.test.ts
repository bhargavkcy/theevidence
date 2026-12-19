import { describe, it, expect, vi } from 'vitest';
import { API_ERROR, CLIENT_ERROR } from '@evidence/constants';
import type { Memory } from '@evidence/core';
import { createApiClient } from '../src/client';

const memory: Memory = {
  id: 'm1',
  kind: 'note',
  title: '',
  text: 'hello',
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
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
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
  it('gives up on a reply that stalls after its headers, instead of waiting forever', async () => {
    vi.useFakeTimers();
    const { api } = clientWith(
      (_url, init) =>
        new Response(
          new ReadableStream({
            start(c) {
              init.signal?.addEventListener('abort', () =>
                c.error(new DOMException('aborted', 'AbortError')),
              );
            },
          }),
          { status: 200 },
        ),
    );
    const pending = api.auth.me();
    await vi.advanceTimersByTimeAsync(120_000);
    vi.useRealTimers();
    expect((await pending).ok).toBe(false);
  });

  it('builds URLs from config, sends cookies, and returns validated data', async () => {
    const { api, calls } = clientWith(() => json(200, { memory }));
    const r = await api.memories.put(memory);
    expect(r).toEqual({ ok: true, data: memory });
    expect(calls[0]?.url).toBe('https://app.test/api/v1/memories/m1');
    expect(calls[0]?.init.method).toBe('PUT');
    expect(calls[0]?.init.credentials).toBe('include');
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual(memory);
  });

  it('encodes path parameters and query strings', async () => {
    const { api, calls } = clientWith(() => json(200, { ok: true }));
    await api.memories.remove('a/b', true);
    expect(calls[0]?.url).toBe('https://app.test/api/v1/memories/a%2Fb?keep=1');
  });

  it('reads every page, and skips a record that fails its check', async () => {
    const second = { ...memory, id: 'm2' };
    const { api, calls } = clientWith((url) =>
      url.includes('cursor=')
        ? json(200, { memories: [second], nextCursor: null })
        : json(200, { memories: [memory, { id: 1 }], nextCursor: 'next page' }),
    );
    const r = await api.memories.list();
    expect(r).toEqual({ ok: true, data: { memories: [memory, second], skipped: 1 } });
    expect(calls.map((c) => c.url)).toEqual([
      'https://app.test/api/v1/memories',
      'https://app.test/api/v1/memories?cursor=next+page',
    ]);
  });

  it('rejects a response that does not match the schema', async () => {
    const { api } = clientWith(() => json(200, { memories: 'nope' }));
    const r = await api.memories.list();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe(CLIENT_ERROR.badResponse);
  });

  it('maps API errors to typed codes and fires onUnauthenticated on 401', async () => {
    const { api, onUnauthenticated } = clientWith(() =>
      json(401, { error: { code: API_ERROR.unauthenticated, message: 'Please sign in.' } }),
    );
    const r = await api.memories.list();
    expect(r).toEqual({
      ok: false,
      status: 401,
      code: API_ERROR.unauthenticated,
      message: 'Please sign in.',
    });
    expect(onUnauthenticated).toHaveBeenCalledOnce();
  });

  it('passes a save conflict through as CONFLICT', async () => {
    const { api } = clientWith(() =>
      json(409, { error: { code: API_ERROR.conflict, message: 'A newer copy is already saved.' } }),
    );
    const r = await api.memories.put(memory);
    expect(r).toMatchObject({ ok: false, status: 409, code: API_ERROR.conflict });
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
    const r = await api.memories.list();
    expect(r).toMatchObject({ ok: false, status: 0, code: CLIENT_ERROR.network });
  });

  it('falls back to INTERNAL_ERROR for a non-JSON error body', async () => {
    const { api } = clientWith(() => new Response('<html>502</html>', { status: 502 }));
    const r = await api.memories.list();
    expect(r).toMatchObject({ ok: false, status: 502, code: API_ERROR.internal });
  });

  // Expo's fetch, used by the phone app, returns its own class, not the global Response.
  it('reads replies that are not instances of the global Response', async () => {
    const foreign = (status: number, body: unknown) =>
      ({ ok: status < 300, status, json: async () => body }) as Response;
    const user = {
      id: 'u1',
      email: 'a@b.co',
      name: 'A',
      username: 'abc',
      createdAt: memory.createdAt,
    };

    const good = clientWith(() => foreign(200, { user }));
    expect(await good.api.auth.login({ email: 'a@b.co', password: 'x' })).toMatchObject({
      ok: true,
      data: { id: 'u1' },
    });

    const message = 'Wrong email or password.';
    const bad = clientWith(() =>
      foreign(401, { error: { code: API_ERROR.invalidCredentials, message } }),
    );
    expect(await bad.api.auth.login({ email: 'a@b.co', password: 'x' })).toEqual({
      ok: false,
      status: 401,
      code: API_ERROR.invalidCredentials,
      message,
    });
  });
});
