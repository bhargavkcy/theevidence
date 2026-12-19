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
import type { ApiResult } from '@evidence/api-client';
import { APP_CONFIG } from '@evidence/config';
import { API_ERROR } from '@evidence/constants';
import {
  DEFAULT_SPACES,
  type Memory,
  type MemoryEvent,
  type Photo,
  type Space,
} from '@evidence/core';
import { api } from '@/lib/api';
import { forgetAllUrls, forgetUrls, seedUrl } from './blobUrl';
import { putPhoto, StorageError, unwrap } from './db';
import { restoreStopped, type ImportParsed } from './exportZip';
import { fitUpload, processImage } from './images';
import { EXAMPLE_EVENT } from './sections';
import { uid } from './format';

/** Everything about a new memory except what saving it fills in. */
export type NewMemory = Omit<Memory, 'photos' | 'createdAt' | 'updatedAt'>;
export type SaveResult =
  { ok: true; memory: Memory; warning?: string | undefined } | { ok: false; error: string };
/** `conflict`: another device saved a newer copy, which is now on screen instead. */
export type Saved = 'ok' | 'failed' | 'conflict';

interface StoreApi {
  memories: Memory[];
  /** As stored. Empty means she still has the starting four (DEFAULT_SPACES). */
  spaces: Space[];
  events: MemoryEvent[];
  /** The newest copy, even before the next render. */
  findEvent(id: string | null): MemoryEvent | undefined;
  ready: boolean;
  /** Boot read failed — data may exist but can't be shown. */
  loadError: string | null;
  create(m: NewMemory, files: File[]): Promise<SaveResult>;
  update(id: string, patch: Partial<Memory>): Promise<Saved>;
  /** Delete; returns an undo() that restores it. */
  remove(id: string): Promise<(() => Promise<void>) | null>;
  /** Bring one back from the 30-day bin. False when it is no longer there. */
  restore(id: string): Promise<boolean>;
  /** Change her spaces. The starting four are written down the first time. */
  setSpaces(change: (list: Space[]) => Space[]): Promise<boolean>;
  saveEvent(e: MemoryEvent): Promise<boolean>;
  removeEvent(id: string): Promise<boolean>;
  /** `tooBig`: photos over the upload limit that couldn't be made smaller, left out. */
  importAll(found: ImportParsed): Promise<{ added: number; tooBig: number }>;
  eraseAll(): Promise<void>;
  /** Take the examples away, with their spaces and events. */
  removeSamples(): Promise<void>;
  /** Re-read from the server (e.g. after the native app saved something). */
  refresh(): Promise<void>;
}

const Ctx = createContext<StoreApi | null>(null);

const sorted = (list: Memory[]) =>
  [...list].sort((a, b) =>
    a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date),
  );

/** The server's message when there is one; a calm generic one otherwise. Never a stack trace. */
function friendlyError(e: unknown): string {
  if (e instanceof StorageError) return e.message;
  return 'Couldn’t save just now. Check your connection, then try again — nothing was lost.';
}

const plainSpace = ({ id, name, color }: Space, order: number): Space => ({
  id,
  name,
  color,
  order,
});
const sameSpace = (a: Space | undefined, b: Space) =>
  !!a && a.name === b.name && a.color === b.color && a.order === b.order;

/**
 * Saves of one memory wait for the one before, so they land in the order she made them. A failed
 * save goes back only to the last copy the server confirmed, and only if nothing newer is on its
 * way. After a CONFLICT, saves already queued on the old copy are dropped, not sent.
 */
export function makeSaver(put: (m: Memory) => Promise<ApiResult<Memory>>) {
  const saved = new Map<string, Memory>();
  const queues = new Map<string, Promise<unknown>>();
  const seq = new Map<string, number>();
  const stale = new Map<string, number>();
  function save(
    next: Memory,
    show: (m: Memory) => void,
    reload: () => Promise<Memory | undefined>,
  ): Promise<Saved> {
    const { id } = next;
    const n = (seq.get(id) ?? 0) + 1;
    seq.set(id, n);
    const latest = () => seq.get(id) === n;
    const job = (queues.get(id) ?? Promise.resolve()).then(async (): Promise<Saved> => {
      if (n <= (stale.get(id) ?? 0)) return 'conflict';
      const r = await put(next);
      if (r.ok) {
        saved.set(id, r.data);
        if (latest()) show(r.data);
        return 'ok';
      }
      if (r.code === API_ERROR.conflict) {
        stale.set(id, seq.get(id) ?? n);
        const fresh = await reload();
        if (fresh) {
          saved.set(id, fresh);
          show(fresh);
        }
        return 'conflict';
      }
      const back = saved.get(id);
      if (latest() && back) show(back);
      return 'failed';
    });
    const settled = job.catch((): Saved => 'failed');
    queues.set(id, settled);
    return settled;
  }
  /** Settles once every save of this memory already asked for has landed or failed. */
  const idle = (id: string): Promise<unknown> => queues.get(id) ?? Promise.resolve();
  return { saved, save, idle };
}

async function readAll() {
  const [m, s, e] = await Promise.all([api.memories.list(), api.spaces.list(), api.events.list()]);
  // A record that fails its check is skipped by the client; the rest still show.
  return { memories: sorted(unwrap(m).memories), spaces: unwrap(s), events: unwrap(e) };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [spaces, setSpaceList] = useState<Space[]>([]);
  const [events, setEvents] = useState<MemoryEvent[]>([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  // Changed at once, not at the next render, so two quick changes both see each other.
  const mems = useRef<Memory[]>([]);
  const spaceRef = useRef<Space[]>([]);
  const eventRef = useRef<MemoryEvent[]>([]);
  const [saver] = useState(() => makeSaver((m) => api.memories.put(m)));
  const saved = saver.saved;
  const savedSpaces = useRef<Space[]>([]);
  const spaceJobs = useRef<Promise<unknown>>(Promise.resolve());

  const setMems = useCallback((f: (list: Memory[]) => Memory[]) => {
    mems.current = f(mems.current);
    setMemories(mems.current);
  }, []);
  const setSpacesNow = useCallback((list: Space[]) => {
    spaceRef.current = list;
    setSpaceList(list);
  }, []);
  const setEventsNow = useCallback((list: MemoryEvent[]) => {
    eventRef.current = list;
    setEvents(list);
  }, []);
  const replace = useCallback(
    (m: Memory) => setMems((list) => sorted([m, ...list.filter((x) => x.id !== m.id)])),
    [setMems],
  );

  const show = useCallback(
    (all: Awaited<ReturnType<typeof readAll>>) => {
      saved.clear();
      all.memories.forEach((m) => saved.set(m.id, m));
      savedSpaces.current = all.spaces;
      setMems(() => all.memories);
      setSpacesNow(all.spaces);
      setEventsNow(all.events);
    },
    [setMems, saved, setSpacesNow, setEventsNow],
  );

  useEffect(() => {
    readAll()
      .then(show)
      .catch((e: unknown) => setLoadError(friendlyError(e)))
      .finally(() => setReady(true));
  }, [show]);

  const refresh = useCallback(async () => {
    try {
      show(await readAll());
    } catch {
      /* keep what is on screen; the next action will surface any real problem */
    }
  }, [show]);

  const create = useCallback(
    async (base: NewMemory, files: File[]): Promise<SaveResult> => {
      const photos: Photo[] = [];
      const blobs: { id: string; original: Blob; thumb: Blob | null }[] = [];
      for (const f of files) {
        const { thumb, width, height, undecoded } = await processImage(f);
        const id = uid();
        photos.push({
          id,
          width,
          height,
          type: f.type,
          fileName: f.name || null,
          sizeBytes: f.size,
          hasPreview: !undecoded,
        });
        blobs.push({ id, original: f, thumb });
        if (thumb) seedUrl(id, 'thumb', thumb);
        seedUrl(id, 'original', f);
      }
      const now = new Date().toISOString();
      const memory: Memory = { ...base, photos, createdAt: now, updatedAt: now };
      // Optimistic: show it, then save. If the save fails, take it away and tell the truth.
      replace(memory);
      try {
        // Photos go first: a memory pointing at a missing photo is worse than the other way.
        for (const b of blobs) {
          await putPhoto(b.id, 'original', b.original);
          if (b.thumb) await putPhoto(b.id, 'thumb', b.thumb);
        }
        const kept = unwrap(await api.memories.put(memory));
        saved.set(kept.id, kept);
        const undecoded = photos.filter((p) => !p.hasPreview).length;
        const warning = undecoded
          ? `Kept, but ${undecoded === 1 ? 'one photo' : `${undecoded} photos`} can’t preview here (iPhone HEIC). The original is safe.`
          : undefined;
        return { ok: true, memory: kept, warning };
      } catch (e) {
        setMems((list) => list.filter((m) => m.id !== memory.id));
        photos.forEach((p) => forgetUrls(p.id));
        return { ok: false, error: friendlyError(e) };
      }
    },
    [replace, setMems, saved],
  );

  const update = useCallback(
    (id: string, patch: Partial<Memory>): Promise<Saved> => {
      const current = mems.current.find((m) => m.id === id);
      if (!current) return Promise.resolve('failed');
      const next: Memory = { ...current, ...patch, id, updatedAt: new Date().toISOString() };
      replace(next);
      return saver.save(next, replace, async () => {
        const r = await api.memories.list();
        return r.ok ? r.data.memories.find((m) => m.id === id) : undefined;
      });
    },
    [replace, saver],
  );

  const remove = useCallback(
    async (id: string) => {
      // A save still on its way would land after the delete and bring the memory back.
      await saver.idle(id);
      const victim = mems.current.find((m) => m.id === id);
      if (!victim) return null;
      setMems((list) => list.filter((m) => m.id !== id));
      try {
        unwrap(await api.memories.remove(id, true));
      } catch (e) {
        // Still stored: show it again rather than let the person believe it is gone.
        replace(victim);
        throw new StorageError(friendlyError(e), 'delete');
      }
      saved.delete(id);
      victim.photos.forEach((p) => forgetUrls(p.id));
      return async () => {
        const back = unwrap(await api.memories.restore(id));
        if (back) {
          saved.set(id, back);
          replace(back);
        }
      };
    },
    [replace, setMems, saved, saver],
  );

  const restore = useCallback(
    async (id: string) => {
      const back = unwrap(await api.memories.restore(id));
      if (!back) return false;
      saved.set(id, back);
      replace(back);
      return true;
    },
    [replace, saved],
  );

  const setSpaces = useCallback(
    (change: (list: Space[]) => Space[]): Promise<boolean> => {
      const was = spaceRef.current.length ? spaceRef.current : DEFAULT_SPACES;
      const next = change([...was]).map(plainSpace);
      const gone = was.filter((s) => !next.some((x) => x.id === s.id)).map((s) => s.id);
      setSpacesNow(next);
      // The server takes deleted spaces off their memories; show that at once.
      if (gone.length)
        setMems((list) =>
          list.map((m) => (m.spaceId && gone.includes(m.spaceId) ? { ...m, spaceId: null } : m)),
        );
      const job = spaceJobs.current.then(async () => {
        try {
          const before = savedSpaces.current;
          for (const s of next)
            if (
              !sameSpace(
                before.find((x) => x.id === s.id),
                s,
              )
            )
              unwrap(await api.spaces.put(s));
          for (const s of before)
            if (!next.some((x) => x.id === s.id)) unwrap(await api.spaces.remove(s.id));
          savedSpaces.current = next;
          return true;
        } catch {
          // Part may have gone through: show what is really saved.
          const r = await api.spaces.list();
          savedSpaces.current = r.ok ? r.data : savedSpaces.current;
          setSpacesNow(savedSpaces.current);
          return false;
        }
      });
      spaceJobs.current = job;
      return job;
    },
    [setMems, setSpacesNow],
  );

  const findEvent = useCallback(
    (id: string | null) => eventRef.current.find((e) => e.id === id),
    [],
  );

  const saveEvent = useCallback(
    async (e: MemoryEvent) => {
      const old = eventRef.current.find((x) => x.id === e.id);
      const swap = (to: MemoryEvent | undefined) =>
        setEventsNow([...eventRef.current.filter((x) => x.id !== e.id), ...(to ? [to] : [])]);
      swap(e);
      const r = await api.events.put(e);
      if (!r.ok) swap(old);
      return r.ok;
    },
    [setEventsNow],
  );

  const removeEvent = useCallback(
    async (id: string) => {
      const it = eventRef.current.find((e) => e.id === id);
      if (!it) return true;
      setEventsNow(eventRef.current.filter((e) => e.id !== id));
      const r = await api.events.remove(id);
      if (!r.ok) setEventsNow([...eventRef.current, it]);
      return r.ok;
    },
    [setEventsNow],
  );

  const importAll = useCallback(
    async (found: ImportParsed) => {
      // Spaces and events first, so a memory never arrives before the place it lives in.
      const here = spaceRef.current.length ? spaceRef.current : DEFAULT_SPACES;
      const newSpaces = found.spaces.filter((s) => !here.some((x) => x.id === s.id));
      if (newSpaces.length && !(await setSpaces((list) => [...list, ...newSpaces])))
        throw new Error('Couldn’t restore just now. Nothing changed.');
      const have = new Set(mems.current.map((m) => m.id));
      let added = 0;
      let tooBig = 0;
      // A big restore can meet the server's upload cap partway. What was saved is shown, and
      // skipped next time, so running Restore again carries on where this one stopped.
      try {
        for (const e of found.events)
          if (!eventRef.current.some((x) => x.id === e.id)) unwrap(await api.events.put(e));
        for (const m of found.memories) {
          if (have.has(m.id)) continue; // what is here wins
          const photos: Photo[] = [];
          for (let p of m.photos) {
            let original = found.blobs.get(`${p.id}:original`);
            let thumb = found.blobs.get(`${p.id}:thumb`);
            if (original && original.size > APP_CONFIG.maxUploadBytes) {
              const small = await fitUpload(
                new File([original], p.fileName ?? 'photo', { type: p.type }),
              );
              if (!small) {
                tooBig++;
                continue;
              }
              original = small;
              p = { ...p, type: small.type, fileName: small.name };
            }
            if (original && !thumb) thumb = (await processImage(original)).thumb ?? undefined;
            if (original) await putPhoto(p.id, 'original', original);
            if (thumb) await putPhoto(p.id, 'thumb', thumb);
            photos.push(original && !thumb ? { ...p, hasPreview: false } : p);
          }
          unwrap(await api.memories.put({ ...m, photos }));
          added++;
        }
      } catch {
        throw new Error(restoreStopped(added));
      } finally {
        await refresh();
      }
      return { added, tooBig };
    },
    [refresh, setSpaces],
  );

  const removeSamples = useCallback(async () => {
    const victims = mems.current.filter((m) => m.isExample);
    setMems((list) => list.filter((m) => !m.isExample));
    try {
      for (const v of victims) {
        unwrap(await api.memories.remove(v.id, false));
        v.photos.forEach((p) => forgetUrls(p.id));
      }
      for (const e of eventRef.current.filter((x) => x.id.startsWith(EXAMPLE_EVENT)))
        unwrap(await api.events.remove(e.id));
      // The examples' own spaces go too; left with only Kind Words, she gets the starting four.
      await setSpaces((list) => {
        const mine = list.filter((x) => !x.id.startsWith(EXAMPLE_EVENT));
        return mine.length === 1 && mine[0]?.id === 'kind' && mine.length < list.length
          ? [...DEFAULT_SPACES]
          : mine;
      });
    } finally {
      await refresh();
    }
  }, [refresh, setMems, setSpaces]);

  const eraseAll = useCallback(async () => {
    unwrap(await api.account.eraseData());
    forgetAllUrls();
    show({ memories: [], spaces: [], events: [] });
  }, [show]);

  const value = useMemo(
    () => ({
      memories,
      spaces,
      events,
      findEvent,
      ready,
      loadError,
      create,
      update,
      remove,
      restore,
      setSpaces,
      saveEvent,
      removeEvent,
      importAll,
      eraseAll,
      removeSamples,
      refresh,
    }),
    [
      memories,
      spaces,
      events,
      findEvent,
      ready,
      loadError,
      create,
      update,
      remove,
      restore,
      setSpaces,
      saveEvent,
      removeEvent,
      importAll,
      eraseAll,
      removeSamples,
      refresh,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('StoreProvider missing');
  return v;
}
