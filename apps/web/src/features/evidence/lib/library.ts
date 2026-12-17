import { useSyncExternalStore } from 'react';
import { getMeta, setMeta } from './db';
import { EMPTY_LIBRARY, LibrarySchema, type Library } from './library-schema';

const KEY = 'library';
type Change = (lib: Library) => Library;

let saved = EMPTY_LIBRARY;
let pending: Change[] = [];
let view = EMPTY_LIBRARY;
let queue: Promise<unknown> = Promise.resolve();
const subs = new Set<() => void>();

function publish() {
  view = pending.reduce((lib, f) => f(lib), saved);
  subs.forEach((f) => f());
}
const read = async (): Promise<Library> => LibrarySchema.parse((await getMeta(KEY)) ?? {});

export async function loadLibrary(): Promise<void> {
  saved = await read();
  publish();
}

/** Show a change at once and save it. It is applied to the newest saved copy, so another tab's or
 *  phone's changes are kept. Resolves false, with the change undone, if it could not be saved. */
export function changeLibrary(change: Change): Promise<boolean> {
  pending.push(change);
  publish();
  const job = queue.then(async () => {
    try {
      const next = change(await read());
      await setMeta(KEY, next);
      saved = next;
      return true;
    } catch {
      return false;
    } finally {
      pending = pending.filter((f) => f !== change);
      publish();
    }
  });
  queue = job;
  return job;
}

export function forgetLibrary() {
  saved = EMPTY_LIBRARY;
  pending = [];
  publish();
}

export const getLibrary = () => view;
export const useLibrary = () =>
  useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => view,
  );
