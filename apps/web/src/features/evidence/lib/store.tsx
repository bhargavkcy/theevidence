import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  deletePost,
  eraseEverything,
  getAllPosts,
  putBlob,
  putPost,
  restoreTombstone,
  SCHEMA,
  StorageError,
} from './db';
import { forgetAllUrls, forgetUrls, seedUrl } from './blobUrl';
import { processImage } from './images';
import { toISODate, todayISO, uid } from './format';
import type { ImageRef, Post, SectionId } from './types';

export interface Draft {
  /** Chosen by the caller when it saves details about the post alongside it. */
  id?: string | undefined;
  section: SectionId;
  flair: string | null;
  flairs?: string[] | undefined;
  title: string;
  body: string;
  files: File[];
  people: string[];
  metAt?: string | undefined;
  occurredAt?: string | undefined;
  favorite?: boolean | undefined;
  /** Kept, but never brought back on its own. */
  resting?: boolean | undefined;
  sample?: boolean | undefined;
}

export type SaveResult =
  { ok: true; post: Post; warning?: string | undefined } | { ok: false; error: string };

interface StoreApi {
  posts: Post[];
  ready: boolean;
  /** Boot read failed — data may exist but can't be shown. */
  loadError: string | null;
  create(d: Draft): Promise<SaveResult>;
  update(id: string, patch: Partial<Post>): Promise<boolean>;
  /** Delete; returns an undo() that restores it. */
  remove(id: string): Promise<(() => Promise<void>) | null>;
  importPosts(posts: Post[], blobs: Map<string, Blob>): Promise<number>;
  eraseAll(): Promise<void>;
  /** Resolves with the ids that went. */
  removeSamples(): Promise<string[]>;
  /** Re-read from the server (e.g. after the native app saved something). */
  refresh(): Promise<void>;
}

const Ctx = createContext<StoreApi | null>(null);

const sortPosts = (list: Post[]) =>
  [...list].sort((a, b) =>
    a.occurredAt === b.occurredAt
      ? b.createdAt.localeCompare(a.createdAt)
      : b.occurredAt.localeCompare(a.occurredAt),
  );

/** Keep `flair` and `flairs` in sync whenever either changes. */
function normalizeFlairs(p: Post): Post {
  const flairs = p.flairs && p.flairs.length ? p.flairs : p.flair ? [p.flair] : [];
  return { ...p, flairs, flair: flairs[0] ?? null };
}

/** The server's message when there is one; a calm generic one otherwise. Never a stack trace. */
function friendlyError(e: unknown): string {
  if (e instanceof StorageError) return e.message;
  return 'Couldn’t save just now. Check your connection, then try again — nothing was lost.';
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const postsRef = useRef<Post[]>([]);
  postsRef.current = posts;

  useEffect(() => {
    getAllPosts()
      .then((all) => {
        // Normalise flairs on older records. (Old v0.2 spaces are migrated when a backup is
        // imported; the server rejects anything else.)
        const toRewrite: Post[] = [];
        const fixed = all.map((raw) => {
          const norm = normalizeFlairs(raw);
          if (!raw.flairs || raw.v !== SCHEMA) toRewrite.push({ ...norm, v: SCHEMA });
          return norm;
        });
        setPosts(sortPosts(fixed));
        // Persist migrations in the background; failure here is non-fatal (we re-run next boot).
        toRewrite.forEach((p) => putPost(p).catch(() => {}));
      })
      .catch((e) => setLoadError(friendlyError(e)))
      .finally(() => setReady(true));
  }, []);

  const create = useCallback(async (d: Draft): Promise<SaveResult> => {
    const images: ImageRef[] = [];
    const blobs: { id: string; original: Blob; thumb: Blob | null }[] = [];
    let undecodedCount = 0;
    for (const f of d.files) {
      const { thumb, width, height, undecoded } = await processImage(f);
      const id = uid();
      images.push({
        id,
        width,
        height,
        mime: f.type,
        name: f.name,
        size: f.size,
        ...(undecoded ? { undecoded: true } : {}),
      });
      blobs.push({ id, original: f, thumb });
      if (thumb) seedUrl(id, 'thumb', thumb);
      seedUrl(id, 'original', f);
      if (undecoded) undecodedCount++;
    }
    const firstFileDate = d.files.find((f) => f.lastModified)?.lastModified;
    const now = new Date().toISOString();
    const flairs = d.flairs && d.flairs.length ? d.flairs : d.flair ? [d.flair] : [];
    const post: Post = {
      id: d.id ?? uid(),
      section: d.section,
      flair: flairs[0] ?? null,
      flairs,
      title: d.title.trim(),
      body: d.body.trim(),
      images,
      people: d.people,
      metAt: d.metAt?.trim() || undefined,
      occurredAt:
        d.occurredAt ||
        (firstFileDate && d.files.length ? toISODate(new Date(firstFileDate)) : todayISO()),
      createdAt: now,
      updatedAt: now,
      favorite: !!d.favorite,
      resting: !!d.resting,
      v: SCHEMA,
      ...(d.sample ? { sample: true } : {}),
    };
    // Optimistic: show it, then persist. If the write fails, roll back and tell the truth.
    setPosts((prev) => sortPosts([post, ...prev]));
    try {
      // Originals of undecodable images (no thumb) go first too: the post is saved last, so it
      // never points at a file the server does not have.
      for (const b of blobs.filter((b) => !b.thumb)) await putBlob(`${b.id}:original`, b.original);
      await putPost(
        post,
        blobs.flatMap((b) => (b.thumb ? [{ id: b.id, original: b.original, thumb: b.thumb }] : [])),
      );
      const warning =
        undecodedCount > 0
          ? `Kept, but ${undecodedCount === 1 ? 'one image' : `${undecodedCount} images`} can’t preview here (iPhone HEIC). The original is safe.`
          : undefined;
      return { ok: true, post, warning };
    } catch (e) {
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      images.forEach((im) => forgetUrls(im.id));
      return { ok: false, error: friendlyError(e) };
    }
  }, []);

  const update = useCallback(async (id: string, patch: Partial<Post>): Promise<boolean> => {
    const current = postsRef.current.find((p) => p.id === id);
    if (!current) return false;
    const next = normalizeFlairs({
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
      v: SCHEMA,
    });
    setPosts((prev) => {
      const list = prev.map((p) => (p.id === id ? next : p));
      return 'occurredAt' in patch ? sortPosts(list) : list;
    });
    try {
      await putPost(next);
      return true;
    } catch {
      setPosts((prev) => prev.map((p) => (p.id === id ? current : p))); // roll back
      return false;
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    const victim = postsRef.current.find((p) => p.id === id);
    if (!victim) return null;
    setPosts((prev) => prev.filter((p) => p.id !== id));
    try {
      await deletePost(victim, true);
    } catch (e) {
      // Still stored: show it again rather than let the person believe it is gone.
      setPosts((prev) => sortPosts([victim, ...prev.filter((p) => p.id !== id)]));
      throw new StorageError(friendlyError(e), 'delete');
    }
    victim.images.forEach((im) => forgetUrls(im.id));
    return async () => {
      const restored = await restoreTombstone(id);
      if (restored) setPosts((prev) => sortPosts([restored, ...prev.filter((p) => p.id !== id)]));
    };
  }, []);

  const importPosts = useCallback(
    async (incoming: Post[], blobs: Map<string, Blob>): Promise<number> => {
      const have = new Set(postsRef.current.map((p) => p.id));
      let added = 0;
      for (const raw of incoming) {
        if (have.has(raw.id)) continue; // merge: skip duplicates by id
        const p = normalizeFlairs({ ...raw, v: SCHEMA });
        const postBlobs: { id: string; original: Blob; thumb: Blob }[] = [];
        for (const im of p.images) {
          const o = blobs.get(`${im.id}:original`) ?? blobs.get(im.id);
          const t = blobs.get(`${im.id}:thumb`);
          if (o && t) postBlobs.push({ id: im.id, original: o, thumb: t });
          else if (o) {
            const { thumb } = await processImage(o);
            if (thumb) postBlobs.push({ id: im.id, original: o, thumb });
            else await putBlob(`${im.id}:original`, o);
          }
        }
        await putPost(p, postBlobs);
        added++;
      }
      const all = await getAllPosts();
      setPosts(sortPosts(all.map(normalizeFlairs)));
      return added;
    },
    [],
  );

  const removeSamples = useCallback(async () => {
    const victims = postsRef.current.filter((p) => p.sample);
    setPosts((prev) => prev.filter((p) => !p.sample));
    for (const v of victims) {
      await deletePost(v, false);
      v.images.forEach((im) => forgetUrls(im.id));
    }
    return victims.map((v) => v.id);
  }, []);

  const eraseAll = useCallback(async () => {
    await eraseEverything();
    forgetAllUrls();
    setPosts([]);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const all = await getAllPosts();
      setPosts(sortPosts(all.map(normalizeFlairs)));
    } catch {
      /* keep what is on screen; the next action will surface any real problem */
    }
  }, []);

  const api = useMemo(
    () => ({
      posts,
      ready,
      loadError,
      create,
      update,
      remove,
      importPosts,
      eraseAll,
      removeSamples,
      refresh,
    }),
    [
      posts,
      ready,
      loadError,
      create,
      update,
      remove,
      importPosts,
      eraseAll,
      removeSamples,
      refresh,
    ],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore(): StoreApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('StoreProvider missing');
  return v;
}
