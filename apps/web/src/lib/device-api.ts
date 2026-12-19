/**
 * Stands in for the backend when there isn't one (see device-only.ts). It answers the same
 * requests with the same replies (docs/SCHEMA.md), from this browser's IndexedDB, so nothing above
 * it changes. Bodies are checked with the same schemas the server uses.
 * shortcut: one browser only, no accounts or sync; set BACKEND_URL when those are needed.
 */

import { API_CONFIG, APP_CONFIG } from '@evidence/config';
import { API_ERROR } from '@evidence/constants';
import { APPEARANCES, DEFAULT_SETTINGS, type Memory, type Settings } from '@evidence/core';
import {
  EventSchema,
  MemoryPageQuerySchema,
  MemorySchema,
  PhotoKeySchema,
  ProfilePatchSchema,
  SettingsPatchSchema,
  SpaceSchema,
  type DeletedMemory,
  type User,
} from '@evidence/validation';
import type { z } from 'zod';
import { readOldData } from '@/features/evidence/lib/sections';

const STORE = 'kv';
/** 1: posts and a `library` record. 2: schema 4 (memory, space, event, photo, deleted). */
const VERSION = 2;
const DAY = 24 * 60 * 60 * 1000;
/** How many old posts the upgrade couldn't open; they stay under their old keys. */
const UNREADABLE = 'note:unreadable';

/**
 * What the upgrade from version 1 writes and removes, worked out before anything is touched.
 * A post, a deleted one or the library that can't be converted is left exactly as it was.
 */
export function planUpgrade(old: Map<string, unknown>): {
  put: [string, unknown][];
  del: string[];
} {
  const list = (prefix: string) => [...old].filter(([k]) => k.startsWith(prefix));
  const tombs = list('tomb:').map(([key, t]) => {
    const { post, deletedAt } = (t ?? {}) as { post?: unknown; deletedAt?: unknown };
    return { key, post, deletedAt: typeof deletedAt === 'number' ? deletedAt : Date.now() };
  });
  const library = old.get('meta:library');
  const live = readOldData(
    list('post:').map(([, p]) => p),
    library,
  );
  const gone = readOldData(
    tombs.map((t) => t.post),
    library,
  );
  const put: [string, unknown][] = [];
  const del: string[] = [];
  for (const m of live.memories) {
    put.push([`memory:${m.id}`, m]);
    del.push(`post:${m.id}`);
  }
  for (const m of gone.memories) {
    const t = tombs.find((x) => x.key === `tomb:${m.id}`);
    if (!t) continue;
    put.push([`deleted:${m.id}`, { memory: m, deletedAt: new Date(t.deletedAt).toISOString() }]);
    del.push(t.key);
  }
  for (const s of live.spaces) put.push([`space:${s.id}`, s]);
  for (const e of live.events) put.push([`event:${e.id}`, e]);
  for (const [key, blob] of list('media:')) {
    put.push([`photo:${key.slice(6)}`, blob]);
    del.push(key);
  }
  // The library also holds the details of any post left behind, so it stays with them.
  const left = live.failed.length + gone.failed.length;
  if (old.has('meta:library') && !left) del.push('meta:library');
  // Left behind is invisible to her, so the app says so once (see takeUpgradeNote).
  if (left) put.push([UNREADABLE, left]);
  const appearance = APPEARANCES.find((a) => a === old.get('meta:appearance'));
  if (appearance) put.push(['settings', { ...DEFAULT_SETTINGS, appearance } satisfies Settings]);
  if (old.has('meta:appearance')) del.push('meta:appearance');
  return { put, del };
}

/** Runs inside the version change, so it happens once, and all of it or none of it lands. */
function upgradeFromV1(s: IDBObjectStore) {
  const old = new Map<string, unknown>();
  const c = s.openCursor();
  c.onsuccess = () => {
    const at = c.result;
    if (at) {
      const key = String(at.key);
      if (/^(post|tomb|media):/.test(key) || key === 'meta:library' || key === 'meta:appearance')
        old.set(key, at.value);
      at.continue();
      return;
    }
    let plan: ReturnType<typeof planUpgrade>;
    try {
      plan = planUpgrade(old);
    } catch {
      return; // leave the old data exactly as it was
    }
    for (const [k, v] of plan.put) s.put(v, k);
    for (const k of plan.del) s.delete(k);
  };
}

let opening: Promise<IDBDatabase> | undefined;
function open(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open('evidence-device', VERSION);
    r.onupgradeneeded = (e) => {
      if (e.oldVersion < 1) r.result.createObjectStore(STORE);
      else if (e.oldVersion < 2 && r.transaction) upgradeFromV1(r.transaction.objectStore(STORE));
    };
    // An older Myraa tab still holds the store open, so the upgrade has to wait for it.
    r.onblocked = () => reject(new Error('blocked'));
    r.onsuccess = () => {
      r.result.onversionchange = () => r.result.close();
      resolve(r.result);
    };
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
    (s) => s.getAll(IDBKeyRange.bound(`${kind}:`, `${kind}:￿`)) as IDBRequest<T[]>,
  ).then((found) => found ?? []);

/** How many old posts the upgrade couldn't open, once: the count is cleared as it is read. */
export async function takeUpgradeNote(): Promise<number> {
  const n = await get<number>(UNREADABLE);
  if (n) await tx('readwrite', (s) => s.delete(UNREADABLE));
  return n ?? 0;
}

const dropPhotos = (s: IDBObjectStore, m: Memory) => {
  for (const p of m.photos) for (const v of ['thumb', 'original']) s.delete(`photo:${p.id}:${v}`);
};

/** The bin copies' photos that no live memory still uses (a restored or re-saved one may). */
export function unusedPhotos(gone: Memory[], live: Memory[]): Memory['photos'] {
  const inUse = new Set(live.flatMap((m) => m.photos.map((p) => p.id)));
  return gone.flatMap((m) => m.photos).filter((p) => !inUse.has(p.id));
}

/** Undo copies past their 30 days go, with the photos only they used. */
async function purge(): Promise<void> {
  const cutoff = Date.now() - APP_CONFIG.undoRetentionDays * DAY;
  const old = (await all<DeletedMemory>('deleted')).filter((d) => Date.parse(d.deletedAt) < cutoff);
  if (!old.length) return;
  const photos = unusedPhotos(
    old.map((d) => d.memory),
    await all<Memory>('memory'),
  );
  await tx('readwrite', (s) => {
    for (const p of photos) for (const v of ['thumb', 'original']) s.delete(`photo:${p.id}:${v}`);
    for (const d of old) s.delete(`deleted:${d.memory.id}`);
  });
}

/** The server's order: newest day first, then newest written, then id. */
const newestFirst = (a: Memory, b: Memory) =>
  b.date.localeCompare(a.date) ||
  b.createdAt.localeCompare(a.createdAt) ||
  b.id.localeCompare(a.id);

/** No accounts here: one person, kept in a local record. */
async function me(): Promise<User> {
  const have = await get<User>('user');
  if (have) return have;
  const user: User = {
    id: 'this-browser',
    email: '',
    username: null,
    name: '',
    createdAt: new Date().toISOString(),
  };
  await tx('readwrite', (s) => s.put(user, 'user'));
  return user;
}

const fail = (status: number, code: string, message: string) =>
  Response.json({ error: { code, message } }, { status });
const ok = () => Response.json({ ok: true });
const invalid = () =>
  fail(400, API_ERROR.validation, 'That couldn’t be saved: part of it isn’t right.');

async function answer(url: URL, init: RequestInit): Promise<Response> {
  const method = init.method ?? 'GET';
  const [area, id = '', last] = url.pathname
    .slice(API_CONFIG.basePath.length + 1)
    .split('/')
    .map(decodeURIComponent);
  /** The body, checked like the server checks it; null when it doesn't pass. */
  const body = <T>(schema: z.ZodType<T>): T | null => {
    try {
      const r = schema.safeParse(JSON.parse(String(init.body)));
      return r.success ? r.data : null;
    } catch {
      return null;
    }
  };

  if (area === 'auth' && id === 'me') return Response.json({ user: await me() });
  if (area === 'auth' && id === 'logout') return ok();
  if (area === 'users' && !last && method === 'PATCH') {
    const patch = body(ProfilePatchSchema);
    if (!patch) return invalid();
    const user = { ...(await me()), ...patch };
    await tx('readwrite', (s) => s.put(user, 'user'));
    return Response.json({ user });
  }

  // No server here: voice notes take their words from the browser instead.
  if (area === 'voice')
    return fail(503, API_ERROR.unavailable, 'Voice notes are written on this device.');
  if (area === 'memories' && id === 'deleted' && method === 'GET') {
    await purge();
    const deleted = await all<DeletedMemory>('deleted');
    deleted.sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
    return Response.json({ deleted: deleted.slice(0, 200) }); // the server's cap
  }
  if (area === 'memories' && !id && method === 'GET') {
    await purge();
    const q = MemoryPageQuerySchema.safeParse(Object.fromEntries(url.searchParams));
    if (!q.success) return invalid();
    const list = (await all<Memory>('memory')).sort(newestFirst);
    const from = /^\d+$/.test(q.data.cursor ?? '') ? Number(q.data.cursor) : 0;
    const to = from + q.data.limit;
    return Response.json({
      memories: list.slice(from, to),
      nextCursor: to < list.length ? String(to) : null,
    });
  }
  if (area === 'memories' && last === 'restore' && method === 'POST') {
    const bin = await get<DeletedMemory>(`deleted:${id}`);
    if (!bin) return Response.json({ memory: null });
    await tx('readwrite', (s) => {
      s.put(bin.memory, `memory:${id}`);
      s.delete(`deleted:${id}`);
    });
    return Response.json({ memory: bin.memory });
  }
  if (area === 'memories' && id && !last && method === 'PUT') {
    const memory = body(MemorySchema);
    if (!memory || memory.id !== id) return invalid();
    const have = await get<Memory>(`memory:${id}`);
    if (have && Date.parse(have.updatedAt) > Date.parse(memory.updatedAt))
      return fail(409, API_ERROR.conflict, 'A newer copy of this memory is already saved.');
    await tx('readwrite', (s) => s.put(memory, `memory:${id}`));
    void navigator.storage?.persist?.().catch(() => undefined); // ask not to be cleared
    return Response.json({ memory });
  }
  if (area === 'memories' && id && !last && method === 'DELETE') {
    const memory = await get<Memory>(`memory:${id}`);
    if (!memory) return ok();
    await tx('readwrite', (s) => {
      s.delete(`memory:${id}`);
      if (url.searchParams.get('keep') !== '1') dropPhotos(s, memory);
      else
        s.put(
          { memory, deletedAt: new Date().toISOString() } satisfies DeletedMemory,
          `deleted:${id}`,
        );
    });
    return ok();
  }

  if (area === 'spaces' || area === 'events') {
    const kind = area === 'spaces' ? 'space' : 'event';
    if (!id && method === 'GET') {
      const list = await all<{ order?: number }>(kind);
      if (kind === 'space') list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      return Response.json({ [area]: list });
    }
    if (id && method === 'PUT') {
      const record = body<{ id: string }>(kind === 'space' ? SpaceSchema : EventSchema);
      if (!record || record.id !== id) return invalid();
      await tx('readwrite', (s) => s.put(record, `${kind}:${id}`));
      return ok();
    }
    if (id && method === 'DELETE') {
      // A deleted space leaves its memories in no space. A deleted event leaves its links,
      // so Undo brings them all back.
      const held =
        kind === 'space' ? (await all<Memory>('memory')).filter((m) => m.spaceId === id) : [];
      await tx('readwrite', (s) => {
        s.delete(`${kind}:${id}`);
        for (const m of held) s.put({ ...m, spaceId: null }, `memory:${m.id}`);
      });
      return ok();
    }
  }

  if (area === 'settings' && method === 'PUT') {
    const settings = body(SettingsPatchSchema);
    if (!settings) return invalid();
    const was = await get<Settings>('settings');
    await tx('readwrite', (s) => s.put({ ...DEFAULT_SETTINGS, ...was, ...settings }, 'settings'));
    return ok();
  }
  if (area === 'settings')
    return Response.json({ settings: (await get('settings')) ?? DEFAULT_SETTINGS });

  if (area === 'photos' && method === 'POST') {
    const form = init.body as FormData;
    const key = PhotoKeySchema.safeParse(form.get('key'));
    const file = form.get('file');
    if (!key.success || !(file instanceof Blob)) return invalid();
    if (file.size > APP_CONFIG.maxUploadBytes)
      return fail(
        413,
        API_ERROR.payloadTooLarge,
        `That photo is too large. The limit is ${APP_CONFIG.maxUploadBytes / 1024 / 1024} MB.`,
      );
    await tx('readwrite', (s) => s.put(file, `photo:${key.data}`));
    return Response.json({ key: key.data });
  }
  if (area === 'photos' && method === 'GET') {
    const file = await get<Blob>(`photo:${id}:${last}`);
    return file ? new Response(file) : fail(404, API_ERROR.notFound, 'Photo not found.');
  }

  if (area === 'account' && method === 'DELETE') {
    // The data goes; the account (here, the local name) stays. Deleting the account is never
    // offered in this mode, so DELETE /account lands here too and only erases.
    const user = await me();
    await tx('readwrite', (s) => {
      s.clear();
      s.put(user, 'user');
    });
    return ok();
  }
  return fail(404, API_ERROR.notFound, 'There’s no account on this device.');
}

export const deviceFetch: typeof fetch = async (input, init = {}) => {
  try {
    return await answer(new URL(String(input), 'http://device'), init);
  } catch (e) {
    const full = e instanceof DOMException && e.name === 'QuotaExceededError';
    const blocked = e instanceof Error && e.message === 'blocked';
    return fail(
      full ? 507 : 500,
      API_ERROR.internal,
      full
        ? 'This browser is out of space. Remove some photos, then try again.'
        : blocked
          ? 'Myraa is open in another tab. Close it, then try again.'
          : 'This browser couldn’t save or open your memories. Private windows often block it.',
    );
  }
};
