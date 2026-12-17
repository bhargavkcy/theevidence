import type { Post } from '@evidence/core';
import type { Database, PostDoc, TombstoneDoc } from '../../database/mongo';

/** Strip storage-only fields so callers only ever see the shared Post shape. */
function toPost(doc: PostDoc): Post {
  const { userId: _userId, ...post } = doc;
  return post;
}

const HIDDEN = { projection: { _id: 0 } } as const;

export function createPostsRepository(db: Database) {
  return {
    async list(userId: string): Promise<Post[]> {
      const docs = await db.posts
        .find({ userId }, HIDDEN)
        .sort({ occurredAt: -1, createdAt: -1 })
        .toArray();
      return docs.map(toPost);
    },

    async find(userId: string, id: string): Promise<Post | null> {
      const doc = await db.posts.findOne({ userId, id }, HIDDEN);
      return doc ? toPost(doc) : null;
    },

    /** Create-or-replace by (userId, id). Running it twice leaves one record (PRD K1). */
    async upsert(userId: string, post: Post): Promise<void> {
      await db.posts.replaceOne({ userId, id: post.id }, { ...post, userId }, { upsert: true });
    },

    async remove(userId: string, id: string): Promise<void> {
      await db.posts.deleteOne({ userId, id });
    },

    async putTombstone(userId: string, post: Post): Promise<void> {
      const doc: TombstoneDoc = { userId, postId: post.id, post, deletedAt: new Date() };
      await db.tombstones.replaceOne({ userId, postId: post.id }, doc, { upsert: true });
    },

    findTombstone: (userId: string, postId: string): Promise<TombstoneDoc | null> =>
      db.tombstones.findOne({ userId, postId }),

    async removeTombstone(userId: string, postId: string): Promise<void> {
      await db.tombstones.deleteOne({ userId, postId });
    },

    expiredTombstones: (before: Date): Promise<TombstoneDoc[]> =>
      db.tombstones.find({ deletedAt: { $lt: before } }).toArray(),

    /** Every image id a user's posts or restorable deletes still point at. */
    async referencedImageIds(userId: string): Promise<Set<string>> {
      const [live, deleted] = await Promise.all([
        db.posts.find({ userId }, { projection: { _id: 0, images: 1 } }).toArray(),
        db.tombstones.find({ userId }, { projection: { _id: 0, 'post.images': 1 } }).toArray(),
      ]);
      return new Set([
        ...live.flatMap((p) => p.images.map((im) => im.id)),
        ...deleted.flatMap((t) => t.post.images.map((im) => im.id)),
      ]);
    },

    async removeAllForUser(userId: string): Promise<void> {
      await Promise.all([db.posts.deleteMany({ userId }), db.tombstones.deleteMany({ userId })]);
    },
  };
}

export type PostsRepository = ReturnType<typeof createPostsRepository>;
