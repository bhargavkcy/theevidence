import type { Post } from './types';

const DB_NAME = 'the-evidence';
/** v3: adds the `tombstones` store for "recently deleted" (undo). */
const VERSION = 3;
/** Current post schema version. Bump when the Post shape changes. */
export const SCHEMA = 3;
export type BlobVariant = 'thumb' | 'original';
export interface Tombstone {
  post: Post;
  blobs: Record<string, Blob>;
  deletedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

/** v1 items → v2 posts. Blob keys (`<id>:original`) stay the same, so images carry over. */
const LEGACY_MAP: Record<string, [Post['section'], string | null]> = {
  wins: ['wins', 'little'],
  kind: ['kind', 'nice-words'],
  growth: ['wins', 'first'],
  impact: ['kind', 'thank-you'],
  courage: ['through', null],
  loved: ['loved', null],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function migrateLegacy(old: any): Post {
  const [section, flair] = LEGACY_MAP[old.category] ?? ['kind', null];
  return {
    id: old.id,
    section,
    flair,
    title: '',
    body: old.note ?? '',
    images:
      old.kind === 'image'
        ? [{ id: old.id, width: old.width ?? 1, height: old.height ?? 1, mime: old.mime ?? 'image/png', name: old.fileName, size: old.size }]
        : [],
    people: old.person ? [old.person] : [],
    occurredAt: old.occurredAt,
    createdAt: old.createdAt,
    updatedAt: old.createdAt,
    favorite: !!old.favorite,
    resting: !!old.resting,
  };
}

function open(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const r = indexedDB.open(DB_NAME, VERSION);
      r.onupgradeneeded = (ev) => {
        const db = r.result;
        const tx = r.transaction!;
        if (!db.objectStoreNames.contains('blobs')) db.createObjectStore('blobs');
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
        if (!db.objectStoreNames.contains('posts')) db.createObjectStore('posts', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('tombstones')) db.createObjectStore('tombstones', { keyPath: 'post.id' });
        if (ev.oldVersion >= 1 && db.objectStoreNames.contains('items')) {
          const posts = tx.objectStore('posts');
          tx.objectStore('items').openCursor().onsuccess = (e) => {
            const cur = (e.target as IDBRequest<IDBCursorWithValue | null>).result;
            if (!cur) return;
            posts.put(migrateLegacy(cur.value));
            cur.continue();
          };
        }
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  return dbPromise;
}

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function getAllPosts(): Promise<Post[]> {
  const db = await open();
  return req(db.transaction('posts', 'readonly').objectStore('posts').getAll()) as Promise<Post[]>;
}

export async function putPost(p: Post, blobs: { id: string; original: Blob; thumb: Blob }[] = []): Promise<void> {
  const db = await open();
  const tx = db.transaction(['posts', 'blobs'], 'readwrite');
  for (const b of blobs) {
    tx.objectStore('blobs').put(b.original, `${b.id}:original`);
    tx.objectStore('blobs').put(b.thumb, `${b.id}:thumb`);
  }
  tx.objectStore('posts').put(p);
  await done(tx);
}

/** Delete a post. When `keepTombstone`, its blobs are copied into `tombstones` first so it can be restored. */
export async function deletePost(p: Post, keepTombstone = true): Promise<void> {
  const db = await open();
  if (keepTombstone && !p.sample) {
    const blobs: Record<string, Blob> = {};
    for (const im of p.images) {
      const o = await getBlob(im.id, 'original');
      const t = await getBlob(im.id, 'thumb');
      if (o) blobs[`${im.id}:original`] = o;
      if (t) blobs[`${im.id}:thumb`] = t;
    }
    const tx0 = db.transaction('tombstones', 'readwrite');
    tx0.objectStore('tombstones').put({ post: p, blobs, deletedAt: Date.now() } satisfies Tombstone);
    await done(tx0);
  }
  const tx = db.transaction(['posts', 'blobs'], 'readwrite');
  tx.objectStore('posts').delete(p.id);
  for (const im of p.images) {
    tx.objectStore('blobs').delete(`${im.id}:original`);
    tx.objectStore('blobs').delete(`${im.id}:thumb`);
  }
  await done(tx);
}

/** Restore a tombstoned post (undo delete). Returns the post, or undefined if gone. */
export async function restoreTombstone(id: string): Promise<Post | undefined> {
  const db = await open();
  const t = (await req(db.transaction('tombstones', 'readonly').objectStore('tombstones').get(id))) as Tombstone | undefined;
  if (!t) return undefined;
  const tx = db.transaction(['posts', 'blobs', 'tombstones'], 'readwrite');
  tx.objectStore('posts').put(t.post);
  for (const [key, blob] of Object.entries(t.blobs)) tx.objectStore('blobs').put(blob, key);
  tx.objectStore('tombstones').delete(id);
  await done(tx);
  return t.post;
}

/** Drop tombstones older than `days` (called on boot). */
export async function purgeTombstones(days = 30): Promise<void> {
  const db = await open();
  const cutoff = Date.now() - days * 86400000;
  const tx = db.transaction('tombstones', 'readwrite');
  const store = tx.objectStore('tombstones');
  (await req(store.getAll())).forEach((t: Tombstone) => {
    if (t.deletedAt < cutoff) store.delete(t.post.id);
  });
  await done(tx);
}

/** Store a single blob under an exact key (e.g. `<id>:original`). */
export async function putBlob(key: string, blob: Blob): Promise<void> {
  const db = await open();
  const tx = db.transaction('blobs', 'readwrite');
  tx.objectStore('blobs').put(blob, key);
  await done(tx);
}

export async function getBlob(id: string, variant: BlobVariant): Promise<Blob | undefined> {
  const db = await open();
  return req(db.transaction('blobs', 'readonly').objectStore('blobs').get(`${id}:${variant}`)) as Promise<Blob | undefined>;
}

export async function getMeta<T>(key: string): Promise<T | undefined> {
  const db = await open();
  return req(db.transaction('meta', 'readonly').objectStore('meta').get(key)) as Promise<T | undefined>;
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  const db = await open();
  await req(db.transaction('meta', 'readwrite').objectStore('meta').put(value, key));
}

export async function eraseEverything(): Promise<void> {
  const db = await open();
  const names = ['posts', 'blobs', 'meta', 'tombstones'].concat(db.objectStoreNames.contains('items') ? ['items'] : []);
  const tx = db.transaction(names, 'readwrite');
  names.forEach((n) => tx.objectStore(n).clear());
  await done(tx);
}

/** Ask the browser to keep our storage (so it isn't evicted). Returns the current persisted state. */
export async function ensurePersisted(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
