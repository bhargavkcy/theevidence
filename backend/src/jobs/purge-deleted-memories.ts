import type { AppDeps } from '../types/deps';
import { createMemoriesService } from '../modules/memories/memories.service';
import { createPhotosService } from '../modules/photos/photos.service';

const EVERY_SIX_HOURS = 6 * 60 * 60 * 1000;

/** Removes undo copies past 30 days, then photo files nothing points at. */
export async function purgeOnce(deps: AppDeps): Promise<{ expired: number; orphans: number }> {
  const expired = await createMemoriesService(deps).purgeExpired();
  const orphans = await createPhotosService(deps).sweepOrphans();
  return { expired, orphans };
}

/** Runs once at boot, then periodically. Returns a stop function for graceful shutdown. */
export function schedulePurge(deps: AppDeps): () => void {
  const run = (): void => {
    purgeOnce(deps)
      .then(({ expired, orphans }) => {
        if (expired > 0) console.info(`[purge] removed ${expired} expired undo copy(ies)`);
        if (orphans > 0) console.info(`[purge] removed ${orphans} orphaned photo file(s)`);
      })
      .catch((err: unknown) =>
        console.error('[purge] failed', err instanceof Error ? err.message : err),
      );
  };
  run();
  const timer = setInterval(run, EVERY_SIX_HOURS);
  timer.unref();
  return () => clearInterval(timer);
}
