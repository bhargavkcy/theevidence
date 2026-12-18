/**
 * Photo files in GridFS (docs/SCHEMA.md). Files are named `<userId>/<photoId>/<variant>` and
 * carry their owner in metadata, so every read is scoped to one user.
 */

import type { Readable } from 'node:stream';
import type { GridFSFile } from 'mongodb';
import type { Database } from '../../database/mongo';

const VARIANTS = ['thumb', 'original'] as const;
/** Files removed per round trip, so a big delete never fires thousands of requests at once. */
const BATCH = 500;

type FileId = GridFSFile['_id'];

const filenameOf = (userId: string, photoId: string, variant: string): string =>
  `${userId}/${photoId}/${variant}`;

/** `<userId>/<photoId>/<variant>` → photoId, or null for a name this code never writes. */
export function photoIdOf(filename: string): string | null {
  const parts = filename.split('/');
  return parts.length === 3 && parts[1] ? parts[1] : null;
}

/** A stored file as the orphan sweep sees it. */
export interface PhotoFileRef {
  fileId: FileId;
  userId: string;
  photoId: string;
}

export interface StoredPhoto {
  stream: Readable;
  type: string;
  length: number;
}

function metaOf(file: GridFSFile): { userId: string | null; type: string | null } {
  const meta: unknown = file.metadata;
  const pick = (k: string): string | null => {
    if (typeof meta !== 'object' || meta === null) return null;
    const v: unknown = Reflect.get(meta, k);
    return typeof v === 'string' ? v : null;
  };
  return { userId: pick('userId'), type: pick('type') };
}

export function createPhotosRepository(db: Database) {
  const files = db.db.collection('photos.files');
  const chunks = db.db.collection('photos.chunks');

  /** Chunks first: a retry after a crash still finds the file record and finishes the job. */
  async function deleteFiles(ids: readonly FileId[]): Promise<void> {
    for (let i = 0; i < ids.length; i += BATCH) {
      const batch = ids.slice(i, i + BATCH);
      await chunks.deleteMany({ files_id: { $in: batch } });
      await files.deleteMany({ _id: { $in: batch } });
    }
  }

  const idsOf = async (filter: Parameters<typeof db.photos.find>[0]): Promise<FileId[]> =>
    (await db.photos.find(filter, { projection: { _id: 1 } }).toArray()).map((f) => f._id);

  return {
    deleteFiles,

    /** Stores a file, then removes older copies of it, so a failed upload never loses one. */
    async put(
      userId: string,
      photoId: string,
      variant: string,
      data: Buffer,
      type: string,
    ): Promise<void> {
      const filename = filenameOf(userId, photoId, variant);
      const upload = db.photos.openUploadStream(filename, { metadata: { userId, type } });
      await new Promise<void>((resolve, reject) => {
        upload.once('finish', () => resolve());
        upload.once('error', reject);
        upload.end(data);
      });
      await deleteFiles(await idsOf({ filename, _id: { $ne: upload.id } }));
    },

    async open(userId: string, photoId: string, variant: string): Promise<StoredPhoto | null> {
      const [file] = await db.photos
        .find({ filename: filenameOf(userId, photoId, variant), 'metadata.userId': userId })
        .sort({ uploadDate: -1 })
        .limit(1)
        .toArray();
      if (!file) return null;
      return {
        stream: db.photos.openDownloadStream(file._id),
        type: metaOf(file).type ?? 'application/octet-stream',
        length: file.length,
      };
    },

    /** Delete both files of each photo. */
    async deletePhotos(userId: string, photoIds: readonly string[]): Promise<void> {
      if (!photoIds.length) return;
      const names = photoIds.flatMap((id) => VARIANTS.map((v) => filenameOf(userId, id, v)));
      await deleteFiles(await idsOf({ filename: { $in: names } }));
    },

    /** Files uploaded in [from, to), with their owner and photo id. */
    async uploadedBetween(from: Date, to: Date): Promise<PhotoFileRef[]> {
      const found = await db.photos.find({ uploadDate: { $gte: from, $lt: to } }).toArray();
      return found.flatMap((f) => {
        const { userId } = metaOf(f);
        const photoId = photoIdOf(f.filename);
        return userId && photoId ? [{ fileId: f._id, userId, photoId }] : [];
      });
    },

    /** A batch at a time, so it holds little in memory and a retry carries on where it stopped. */
    async deleteAllForUser(userId: string): Promise<void> {
      for (;;) {
        const ids = (
          await db.photos
            .find({ 'metadata.userId': userId }, { projection: { _id: 1 } })
            .limit(BATCH)
            .toArray()
        ).map((f) => f._id);
        if (!ids.length) return;
        await deleteFiles(ids);
      }
    },
  };
}

export type PhotosRepository = ReturnType<typeof createPhotosRepository>;
