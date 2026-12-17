import type { AppDeps } from '../types/deps';
import { createPostsService } from '../modules/posts/posts.service';

const EVERY_SIX_HOURS = 6 * 60 * 60 * 1000;

/** Runs once at boot, then periodically. Returns a stop function for graceful shutdown. */
export function schedulePurge(deps: AppDeps): () => void {
  const posts = createPostsService(deps);
  const run = (): void => {
    posts
      .purgeExpired()
      .then((n) => n > 0 && console.info(`[purge] removed ${n} expired undo record(s)`))
      .then(() => posts.sweepOrphanedMedia())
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
