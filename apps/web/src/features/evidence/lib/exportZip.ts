import { z } from 'zod';
import { SCHEMA_VERSION, type Memory, type MemoryEvent, type Space } from '@evidence/core';
import { EventSchema, MemorySchema, SpaceSchema } from '@evidence/validation';
import { getBlob } from './db';
import { extFor } from './images';
import { EXAMPLE_EVENT, readOldData } from './sections';
import { makeZip, unzip, type ZipEntry } from './zip';

type IndexMemory = Omit<Memory, 'photos'> & {
  photos: (Memory['photos'][number] & { file?: string })[];
};

/**
 * Her memories (never the examples), spaces, events and every photo file, as one ZIP.
 * `missing` counts originals that could not be fetched, so she is told the copy is not whole.
 */
export async function exportEverything(
  memories: Memory[],
  spaces: Space[],
  events: MemoryEvent[],
): Promise<{ zip: Blob; missing: number }> {
  const entries: ZipEntry[] = [];
  let missing = 0;
  const index: IndexMemory[] = [];
  for (const m of [...memories].reverse()) {
    if (m.isExample) continue;
    const photos: IndexMemory['photos'] = [];
    for (const [i, p] of m.photos.entries()) {
      // One more try: a dropped request must not leave a photo out of her only copy.
      const original =
        (await getBlob(p.id, 'original')) ?? (await getBlob(p.id, 'original'));
      if (!original) missing++;
      const thumb = await getBlob(p.id, 'thumb');
      const base = `photos/${m.date}_${p.id}${m.photos.length > 1 ? `_${i + 1}` : ''}`;
      const file = original ? `${base}.${extFor(p.type, p.fileName ?? undefined)}` : undefined;
      if (original && file)
        entries.push({ name: file, data: original, date: new Date(m.createdAt) });
      if (thumb)
        entries.push({ name: `thumbs/${p.id}.webp`, data: thumb, date: new Date(m.createdAt) });
      photos.push({ ...p, ...(file ? { file } : {}) });
    }
    index.push({ ...m, photos });
  }
  entries.unshift(
    {
      name: 'README.txt',
      data:
        'This is your copy of Myraa.\n\n' +
        'myraa.json holds every memory: your words, days, times, tags and people,\n' +
        'and your spaces and the chapters you named.\n' +
        'The photos/ folder holds your original photos; thumbs/ are small previews.\n' +
        'You can open all of it without the app. It is yours.\n' +
        'To bring it back, open Myraa → Settings → Bring a copy back, and choose this .zip.\n\n' +
        'All of this was you. It still is.\n',
    },
    {
      name: 'myraa.json',
      data: JSON.stringify(
        {
          version: SCHEMA_VERSION,
          exportedAt: new Date().toISOString(),
          memories: index,
          spaces,
          events: events.filter((e) => !e.id.startsWith(EXAMPLE_EVENT)),
        },
        null,
        2,
      ),
    },
  );
  return { zip: await makeZip(entries), missing };
}

export interface ImportParsed {
  memories: Memory[];
  spaces: Space[];
  events: MemoryEvent[];
  /** Photo files by `<photoId>:<original|thumb>`. */
  blobs: Map<string, Blob>;
  /** Records in the backup that are damaged or unrecognisable, left out rather than guessed at. */
  skipped: number;
}

const Files = z.array(z.object({ id: z.string(), file: z.string().optional() })).catch([]);
/** Where each record's photo files are: `photos` now, `images` in backups before schema 4. */
const FilesSchema = z.object({
  id: z.string(),
  photos: Files.optional(),
  images: Files.optional(),
});
const BackupSchema = z.union([
  z.object({
    memories: z.array(z.unknown()),
    spaces: z.array(z.unknown()).catch([]),
    events: z.array(z.unknown()).catch([]),
  }),
  // v0.2 and v0.3: posts, and from v0.3 the `library` record beside them.
  z.object({ posts: z.array(z.unknown()), library: z.unknown().optional() }),
]);

const valid = <T>(schema: z.ZodType<T>, list: unknown[]) =>
  list.flatMap((x) => {
    const r = schema.safeParse(x);
    return r.success ? [r.data] : [];
  });

/** Read a downloaded .zip back for a merge. Takes today's copies and older ones alike. */
export async function parseImportZip(file: Blob): Promise<ImportParsed> {
  let files: Awaited<ReturnType<typeof unzip>>;
  try {
    files = await unzip(file);
  } catch {
    throw new Error('That file isn’t a readable .zip backup.');
  }
  const json = files.find((f) => /(^|\/)(myraa|mira|evidence)\.json$/.test(f.name));
  if (!json) throw new Error('This file isn’t a Myraa backup (there’s no myraa.json inside).');
  let data: unknown;
  try {
    data = JSON.parse(await json.text());
  } catch {
    throw new Error('The backup file is damaged and can’t be read.');
  }
  const backup = BackupSchema.safeParse(data);
  if (!backup.success) throw new Error('The backup file is damaged and can’t be read.');

  let found: Omit<ImportParsed, 'blobs'>;
  let raws: unknown[];
  if ('memories' in backup.data) {
    raws = backup.data.memories;
    const memories = valid(MemorySchema, raws);
    found = {
      memories,
      spaces: valid(SpaceSchema, backup.data.spaces),
      events: valid(EventSchema, backup.data.events),
      skipped: raws.length - memories.length,
    };
  } else {
    raws = backup.data.posts;
    const { failed, ...old } = readOldData(raws, backup.data.library);
    found = { ...old, skipped: failed.length };
  }

  const byName = new Map(files.map((f) => [f.name, f.blob]));
  const kept = new Set(found.memories.map((m) => m.id));
  const blobs = new Map<string, Blob>();
  for (const raw of raws) {
    const r = FilesSchema.safeParse(raw);
    if (!r.success || !kept.has(r.data.id)) continue;
    for (const p of [...(r.data.photos ?? []), ...(r.data.images ?? [])]) {
      const original = p.file ? byName.get(p.file) : undefined;
      if (original) blobs.set(`${p.id}:original`, original);
      const thumb = byName.get(`thumbs/${p.id}.webp`);
      if (thumb) blobs.set(`${p.id}:thumb`, thumb);
    }
  }
  return { ...found, blobs };
}

/** What a restore that stopped partway says. Running it again finishes it. */
export const restoreStopped = (added: number): string =>
  `${added ? `Restored ${added} ${added === 1 ? 'memory' : 'memories'} so far. ` : ''}` +
  'It didn’t all come through this time. Run Restore again in a few minutes to finish; ' +
  'what’s already here won’t be added twice.';
