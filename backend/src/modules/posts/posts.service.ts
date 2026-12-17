/**
 * Post rules. Writes are ordered so a crash between two steps never loses data — MongoDB
 * multi-document transactions need a replica set, and these steps are each idempotent:
 *   delete:  write tombstone → delete post     (crash ⇒ post still exists; delete again)
 *   restore: write post     → delete tombstone (crash ⇒ tombstone remains; restore again)
 */

import { APP_CONFIG } from '@evidence/config';
import type { Post } from '@evidence/core';
import type { AppDeps } from '../../types/deps';
import { badRequest } from '../../utils/http-error';
import { createMediaRepository, type MediaFileRef } from '../media/media.repository';
import { createPostsRepository } from './posts.repository';

const imageIdsOf = (p: Post): string[] => p.images.map((im) => im.id);

const HOUR = 60 * 60 * 1000;
/** An upload younger than this may still be waiting for its post to be saved. */
const ORPHAN_GRACE_MS = 24 * HOUR;
/**
 * shortcut: only uploads from the last week are checked, so the work per run stays small; the
 * job runs every six hours, so each file is checked many times first. An orphan made while the
 * job was down for over a week stays; widen the window (or sweep once by hand) if that happens.
 */
const ORPHAN_WINDOW_MS = 7 * 24 * HOUR;

export function createPostsService({ db }: AppDeps) {
  const posts = createPostsRepository(db);
  const media = createMediaRepository(db);

  return {
    list: (userId: string): Promise<Post[]> => posts.list(userId),

    async put(userId: string, pathId: string, post: Post): Promise<Post> {
      if (post.id !== pathId) throw badRequest('id: must match the URL.');
      await posts.upsert(userId, post);
      return post;
    },

    /** Deleting something already gone succeeds — the outcome the caller wanted holds. */
    async remove(userId: string, id: string, keepTombstone: boolean): Promise<void> {
      const post = await posts.find(userId, id);
      if (!post) return;
      if (keepTombstone && !post.sample) {
        await posts.putTombstone(userId, post); // media stays until the tombstone expires
        await posts.remove(userId, id);
        return;
      }
      await posts.remove(userId, id);
      await media.deleteImages(userId, imageIdsOf(post));
    },

    /** Undo a delete. Returns null when there is nothing (left) to restore. */
    async restore(userId: string, id: string): Promise<Post | null> {
      const tomb = await posts.findTombstone(userId, id);
      if (!tomb) return null;
      await posts.upsert(userId, tomb.post);
      await posts.removeTombstone(userId, id);
      return tomb.post;
    },

    /** Purge tombstones past the undo window, and their media (ARCHITECTURE D9). */
    async purgeExpired(now: Date = new Date()): Promise<number> {
      const cutoff = new Date(now.getTime() - APP_CONFIG.undoRetentionDays * 24 * 60 * 60 * 1000);
      const expired = await posts.expiredTombstones(cutoff);
      for (const t of expired) {
        // A post restored then re-created under the same id must keep its images.
        if (await posts.find(t.userId, t.postId)) {
          await posts.removeTombstone(t.userId, t.postId);
          continue;
        }
        await media.deleteImages(t.userId, imageIdsOf(t.post));
        await posts.removeTombstone(t.userId, t.postId);
      }
      return expired.length;
    },

    /**
     * Delete photos no post points at: uploaded, then the post save failed or was abandoned.
     * Returns how many files were removed.
     */
    async sweepOrphanedMedia(now: Date = new Date()): Promise<number> {
      const files = await media.uploadedBetween(
        new Date(now.getTime() - ORPHAN_WINDOW_MS),
        new Date(now.getTime() - ORPHAN_GRACE_MS),
      );
      const referenced = new Map<string, Set<string>>();
      const orphans: MediaFileRef['fileId'][] = [];
      for (const f of files) {
        let ids = referenced.get(f.userId);
        if (!ids) {
          ids = await posts.referencedImageIds(f.userId);
          referenced.set(f.userId, ids);
        }
        if (!ids.has(f.imageId)) orphans.push(f.fileId);
      }
      await media.deleteFiles(orphans);
      return orphans.length;
    },
  };
}

export type PostsService = ReturnType<typeof createPostsService>;
