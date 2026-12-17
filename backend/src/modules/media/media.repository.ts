/**
 * Media in GridFS (ARCHITECTURE D8). Files are named `<userId>/<imageId>:<variant>`, the same
 * key scheme the client has always used, and carry their owner in metadata so every read is
 * scoped to one user. A put replaces, matching the old IndexedDB `put` semantics.
 */

import type { Readable } from 'node:stream';
import type { GridFSFile } from 'mongodb';
import type { Database } from '../../database/mongo';

const VARIANTS = ['thumb', 'original'] as const;

const filenameOf = (userId: string, key: string): string => `${userId}/${key}`;

/** A stored file as the orphan sweep sees it. */
export interface MediaFileRef {
  fileId: GridFSFile['_id'];
  userId: string;
  imageId: string;
}

/** `<userId>/<imageId>:<variant>` → imageId, or null for a name this code never writes. */
export function imageIdOf(filename: string): string | null {
  const slash = filename.indexOf('/');
  const colon = filename.lastIndexOf(':');
  return slash > 0 && colon > slash + 1 ? filename.slice(slash + 1, colon) : null;
}

export interface StoredMedia {
  stream: Readable;
  mime: string;
  length: number;
}

function mimeOf(file: GridFSFile): string {
  const meta: unknown = file.metadata;
  if (typeof meta === 'object' && meta !== null && 'mime' in meta && typeof meta.mime === 'string')
    return meta.mime;
  return 'application/octet-stream';
}

export function createMediaRepository(db: Database) {
  async function deleteByFilenames(filenames: string[]): Promise<void> {
    if (!filenames.length) return;
    const files = await db.media.find({ filename: { $in: filenames } }).toArray();
    await Promise.all(files.map((f) => db.media.delete(f._id)));
  }

  return {
    async put(userId: string, key: string, data: Buffer, mime: string): Promise<void> {
      const filename = filenameOf(userId, key);
      await deleteByFilenames([filename]);
      await new Promise<void>((resolve, reject) => {
        const upload = db.media.openUploadStream(filename, { metadata: { userId, mime } });
        upload.once('finish', () => resolve());
        upload.once('error', reject);
        upload.end(data);
      });
    },

    async open(userId: string, key: string): Promise<StoredMedia | null> {
      const [file] = await db.media
        .find({ filename: filenameOf(userId, key), 'metadata.userId': userId })
        .sort({ uploadDate: -1 })
        .limit(1)
        .toArray();
      if (!file) return null;
      return {
        stream: db.media.openDownloadStream(file._id),
        mime: mimeOf(file),
        length: file.length,
      };
    },

    /** Delete both variants of each image. */
    deleteImages(userId: string, imageIds: readonly string[]): Promise<void> {
      return deleteByFilenames(
        imageIds.flatMap((id) => VARIANTS.map((v) => filenameOf(userId, `${id}:${v}`))),
      );
    },

    /** Files uploaded in [from, to), with their owner and image id. */
    async uploadedBetween(from: Date, to: Date): Promise<MediaFileRef[]> {
      const files = await db.media.find({ uploadDate: { $gte: from, $lt: to } }).toArray();
      return files.flatMap((f) => {
        const meta: unknown = f.metadata;
        const userId =
          typeof meta === 'object' && meta !== null && 'userId' in meta ? meta.userId : null;
        const imageId = imageIdOf(f.filename);
        return typeof userId === 'string' && imageId ? [{ fileId: f._id, userId, imageId }] : [];
      });
    },

    async deleteFiles(fileIds: readonly GridFSFile['_id'][]): Promise<void> {
      await Promise.all(fileIds.map((id) => db.media.delete(id)));
    },

    async deleteAllForUser(userId: string): Promise<void> {
      const files = await db.media.find({ 'metadata.userId': userId }).toArray();
      await Promise.all(files.map((f) => db.media.delete(f._id)));
    },
  };
}

export type MediaRepository = ReturnType<typeof createMediaRepository>;
