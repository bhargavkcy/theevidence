import { z } from 'zod';
import { SECTION_IDS } from '@evidence/core';
import { PostSchema } from '@evidence/validation';
import { getBlob } from './db';
import { extFor } from './images';
import { V2_MAP } from './sections';
import { makeZip, unzip, type ZipEntry } from './zip';
import { EMPTY_LIBRARY, LibrarySchema, type Library } from './library-schema';
import type { Post } from './types';

type IndexPost = Omit<Post, 'images'> & { images: (Post['images'][number] & { file?: string })[] };

export async function exportEverything(posts: Post[], library: Library): Promise<Blob> {
  const entries: ZipEntry[] = [];
  const index: IndexPost[] = [];
  for (const p of [...posts].reverse()) {
    if (p.sample) continue; // don't back up the examples
    const imgs: IndexPost['images'] = [];
    for (const [i, im] of p.images.entries()) {
      const orig = await getBlob(im.id, 'original');
      const thumb = await getBlob(im.id, 'thumb');
      const base = `media/${p.occurredAt}_${p.section}_${im.id}${p.images.length > 1 ? `_${i + 1}` : ''}`;
      const file = orig ? `${base}.${extFor(im.mime, im.name)}` : undefined;
      if (orig && file) entries.push({ name: file, data: orig, date: new Date(p.createdAt) });
      if (thumb)
        entries.push({ name: `thumbs/${im.id}.webp`, data: thumb, date: new Date(p.createdAt) });
      imgs.push({ ...im, ...(file ? { file } : {}) });
    }
    index.push({ ...p, images: imgs });
  }
  entries.unshift(
    {
      name: 'README.txt',
      data:
        'This is your Evidence.\n\n' +
        'evidence.json holds every post — your words, dates, tags and people,\n' +
        'and under "library" your spaces, your named chapters and the time of each post.\n' +
        'The media/ folder holds your original images; thumbs/ are small previews.\n' +
        'You can open all of it without the app. It is yours.\n' +
        'To bring it back, open The Evidence → Settings → Restore from backup, and choose this .zip.\n\n' +
        'All of this was you. It still is.\n',
    },
    {
      name: 'evidence.json',
      data: JSON.stringify(
        { version: 3, exportedAt: new Date().toISOString(), posts: index, library },
        null,
        2,
      ),
    },
  );
  return makeZip(entries);
}

export interface ImportParsed {
  posts: Post[];
  blobs: Map<string, Blob>;
  /** Her spaces, events and details; empty in backups made before they existed. */
  library: Library;
  /** Records in the backup that are damaged or unrecognisable, left out rather than guessed at. */
  skipped: number;
}

const BackupSchema = z.object({
  posts: z.array(z.unknown()),
  library: LibrarySchema.catch(EMPTY_LIBRARY),
});
const RecordSchema = z.record(z.string(), z.unknown());
const BackupImagesSchema = z.object({
  images: z.array(z.object({ id: z.string(), file: z.string().optional() })),
});

/** v0.2 backups used older space ids: move them to today's spaces before validating. */
function upgradeSpaces(record: Record<string, unknown>): Record<string, unknown> {
  const { section, flair } = record;
  if (typeof section !== 'string' || (SECTION_IDS as readonly string[]).includes(section))
    return record;
  const move = V2_MAP[section];
  if (!move) return record;
  const [next, nextFlair] = move(typeof flair === 'string' ? flair : null);
  return { ...record, section: next, flair: nextFlair, flairs: nextFlair ? [nextFlair] : [] };
}

/** Read an exported .zip back into posts + blobs for merge-import. Every record is validated. */
export async function parseImportZip(file: Blob): Promise<ImportParsed> {
  let files: Awaited<ReturnType<typeof unzip>>;
  try {
    files = await unzip(file);
  } catch {
    throw new Error('That file isn’t a readable .zip backup.');
  }
  const json = files.find((f) => f.name.endsWith('evidence.json'));
  if (!json) throw new Error('This file isn’t an Evidence backup (no evidence.json inside).');
  let data: unknown;
  try {
    data = JSON.parse(await json.text());
  } catch {
    throw new Error('The backup file is damaged and can’t be read.');
  }
  const backup = BackupSchema.safeParse(data);
  if (!backup.success) throw new Error('The backup file is damaged and can’t be read.');

  const byName = new Map(files.map((f) => [f.name, f.blob]));
  const blobs = new Map<string, Blob>();
  const posts: Post[] = [];
  let skipped = 0;
  for (const raw of backup.data.posts) {
    const record = RecordSchema.safeParse(raw);
    // PostSchema also drops the export-only `file` field from each image.
    const post = record.success ? PostSchema.safeParse(upgradeSpaces(record.data)) : null;
    if (!post?.success) {
      skipped++;
      continue;
    }
    const images = BackupImagesSchema.safeParse(record.data);
    for (const im of images.success ? images.data.images : []) {
      const original = im.file ? byName.get(im.file) : undefined;
      if (original) blobs.set(`${im.id}:original`, original);
      const thumb = byName.get(`thumbs/${im.id}.webp`);
      if (thumb) blobs.set(`${im.id}:thumb`, thumb);
    }
    posts.push(post.data);
  }
  return { posts, blobs, library: backup.data.library, skipped };
}
