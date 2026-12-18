/**
 * Stands in for the backend when there isn't one (see device-only.ts). It answers the same
 * requests with the same replies, from this browser's IndexedDB, so nothing above it changes.
 * shortcut: one browser only, no accounts or sync; set BACKEND_URL when those are needed.
 */

import { API_CONFIG, APP_CONFIG } from '@evidence/config';
import { API_ERROR } from '@evidence/constants';
import type { Post } from '@evidence/core';

const STORE = 'kv';
const DAY = 24 * 60 * 60 * 1000;
interface Tombstone {
  post: Post;
  deletedAt: number;
}

let opening: Promise<IDBDatabase> | undefined;
function open(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open('evidence-device', 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }).catch((e: unknown) => {
    opening = undefined; // the next request tries again
    throw e;
  });
  return opening;
}

/** One transaction. Resolves only once it is on disk, with the result of `work`'s request. */
async function tx<T>(
  mode: IDBTransactionMode,
  work: (s: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const t = (await open()).transaction(STORE, mode);
  return new Promise((resolve, reject) => {
    const r = work(t.objectStore(STORE));
    t.oncomplete = () => resolve(r?.result);
    t.onabort = t.onerror = () => reject(t.error);
  });
}

const get = <T>(key: string) => tx<T>('readonly', (s) => s.get(key) as IDBRequest<T>);
const all = <T>(kind: string) =>
  tx<T[]>(
    'readonly',
    (s) => s.getAll(IDBKeyRange.bound(`${kind}:`, `${kind}:\uffff`)) as IDBRequest<T[]>,
  ).then((found) => found ?? []);

const dropMedia = (s: IDBObjectStore, p: Post) => {
  for (const im of p.images) for (const v of ['thumb', 'original']) s.delete(`media:${im.id}:${v}`);
};

/** Undo copies past their 30 days go, with their photos. */
async function purge(): Promise<void> {
  const cutoff = Date.now() - APP_CONFIG.undoRetentionDays * DAY;
  const old = (await all<Tombstone>('tomb')).filter((t) => t.deletedAt < cutoff);
  if (!old.length) return;
  await tx('readwrite', (s) => {
    for (const t of old) {
      dropMedia(s, t.post);
      s.delete(`tomb:${t.post.id}`);
    }
  });
}

const fail = (status: number, code: string, message: string) =>
  Response.json({ error: { code, message } }, { status });
const ok = () => Response.json({ ok: true });

async function answer(url: URL, init: RequestInit): Promise<Response> {
  const method = init.method ?? 'GET';
  const [area, id = '', last] = url.pathname
    .slice(API_CONFIG.basePath.length + 1)
    .split('/')
    .map(decodeURIComponent);
  const json = (): unknown => JSON.parse(String(init.body));

  if (area === 'auth' && id === 'me')
    return Response.json({ user: { id: 'this-browser', email: '', displayName: '' } });

  // No server here: voice notes take their words from the browser instead.
  if (area === 'voice')
    return fail(503, API_ERROR.unavailable, 'Voice notes are written on this device.');
  if (area === 'posts' && method === 'GET') {
    await purge();
    return Response.json({ posts: await all<Post>('post') });
  }
  if (area === 'posts' && method === 'PUT') {
    const post = json() as Post;
    await tx('readwrite', (s) => s.put(post, `post:${id}`));
    void navigator.storage?.persist?.().catch(() => undefined); // ask not to be cleared
    return Response.json({ post });
  }
  if (area === 'posts' && method === 'DELETE') {
    const post = await get<Post>(`post:${id}`);
    if (!post) return ok();
    await tx('readwrite', (s) => {
      s.delete(`post:${id}`);
      if (url.searchParams.get('tombstone') === '0' || post.sample) dropMedia(s, post);
      else s.put({ post, deletedAt: Date.now() } satisfies Tombstone, `tomb:${id}`);
    });
    return ok();
  }
  if (area === 'posts' && last === 'restore') {
    const tomb = await get<Tombstone>(`tomb:${id}`);
    if (!tomb) return Response.json({ post: null });
    await tx('readwrite', (s) => {
      s.put(tomb.post, `post:${id}`);
      s.delete(`tomb:${id}`);
    });
    return Response.json({ post: tomb.post });
  }

  if (area === 'media' && method === 'POST') {
    const form = init.body as FormData;
    const key = String(form.get('key'));
    const file = form.get('file') as File;
    if (file.size > APP_CONFIG.maxUploadBytes)
      return fail(413, API_ERROR.payloadTooLarge, 'That photo is too large. The limit is 25 MB.');
    await tx('readwrite', (s) => s.put(file, `media:${key}`));
    return Response.json({ key });
  }
  if (area === 'media') {
    const file = await get<Blob>(`media:${id}:${last}`);
    return file ? new Response(file) : fail(404, API_ERROR.notFound, 'Image not found.');
  }

  if (area === 'meta' && method === 'PUT') {
    const { value } = json() as { value: unknown };
    await tx('readwrite', (s) => s.put(value, `meta:${id}`));
    return ok();
  }
  if (area === 'meta') return Response.json({ value: (await get<unknown>(`meta:${id}`)) ?? null });

  if (area === 'account' && method === 'DELETE') {
    await tx('readwrite', (s) => void s.clear());
    return ok();
  }
  return fail(404, API_ERROR.notFound, 'Not found.');
}

export const deviceFetch: typeof fetch = async (input, init = {}) => {
  try {
    return await answer(new URL(String(input), 'http://device'), init);
  } catch (e) {
    const full = e instanceof DOMException && e.name === 'QuotaExceededError';
    return fail(
      full ? 507 : 500,
      API_ERROR.internal,
      full
        ? 'This browser is out of space. Remove some photos, then try again.'
        : 'This browser couldn’t save or open your memories. Private windows often block it.',
    );
  }
};
