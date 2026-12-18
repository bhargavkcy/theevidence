import type { AppDeps } from '../types/deps';
import { createMemoriesService } from '../modules/memories/memories.service';
import { createPhotosService } from '../modules/photos/photos.service';

const EVERY_SIX_HOURS = 6 * 60 * 60 * 1000;

/** Runs once at boot, then periodically. Returns a stop function for graceful shutdown. */
export function schedulePurge(deps: AppDeps): () => void {
  const memories = createMemoriesService(deps);
  const photos = createPhotosService(deps);
  const run = (): void => {
    memories
      .purgeExpired()
      .then((n) => n > 0 && console.info(`[purge] removed ${n} expired undo copy(ies)`))
      .then(() => photos.sweepOrphans())
      .then((n) => n > 0 && console.info(`[purge] removed ${n} orphaned photo file(s)`))
      .catch((err: unknown) =>
        console.error('[purge] failed', err instanceof Error ? err.message : err),
      );
  };
  run();
  const timer = setInterval(run, EVERY_SIX_HOURS);
  timer.unref();
  return () => clearInterval(timer);
}
