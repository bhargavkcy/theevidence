import { getBlob } from './db';
import { extFor } from './images';
import { makeZip, unzip, type ZipEntry } from './zip';
import type { Post } from './types';

type IndexPost = Omit<Post, 'images'> & { images: (Post['images'][number] & { file?: string })[] };

export async function exportEverything(posts: Post[]): Promise<Blob> {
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
      if (thumb) entries.push({ name: `thumbs/${im.id}.webp`, data: thumb, date: new Date(p.createdAt) });
      imgs.push({ ...im, ...(file ? { file } : {}) });
    }
    index.push({ ...p, images: imgs });
  }
  entries.unshift(
    {
      name: 'README.txt',
      data:
        'This is your Evidence.\n\n' +
        'evidence.json holds every post — your words, dates, spaces, flairs and people.\n' +
        'The media/ folder holds your original images; thumbs/ are small previews.\n' +
        'Spaces: Kind Words, My Wins, I Got Through It, My People, Good Humans, My Ideas, Happy Little Things.\n\n' +
        'You can open all of it without the app. It is yours.\n' +
        'To bring it back, open The Evidence → Settings → Restore from backup, and choose this .zip.\n\n' +
        'All of this was you. It still is.\n',
    },
    { name: 'evidence.json', data: JSON.stringify({ version: 3, exportedAt: new Date().toISOString(), posts: index }, null, 2) },
  );
  return makeZip(entries);
}

export interface ImportParsed {
  posts: Post[];
  blobs: Map<string, Blob>;
}

/** Read an exported .zip back into posts + blobs for merge-import. */
export async function parseImportZip(file: Blob): Promise<ImportParsed> {
  const files = await unzip(file);
  const json = files.find((f) => f.name.endsWith('evidence.json'));
  if (!json) throw new Error('This file isn’t an Evidence backup (no evidence.json inside).');
  let data: { posts?: IndexPost[] };
  try {
    data = JSON.parse(await json.text());
  } catch {
    throw new Error('The backup file is damaged and can’t be read.');
  }
  const byName = new Map(files.map((f) => [f.name, f.blob]));
  const blobs = new Map<string, Blob>();
  const posts: Post[] = [];
  for (const raw of data.posts ?? []) {
    const images = (raw.images ?? []).map((im) => {
      if (im.file && byName.has(im.file)) blobs.set(`${im.id}:original`, byName.get(im.file)!);
      const thumb = byName.get(`thumbs/${im.id}.webp`);
      if (thumb) blobs.set(`${im.id}:thumb`, thumb);
      const { file: _f, ...rest } = im;
      return rest;
    });
    posts.push({ ...(raw as Post), images });
  }
  return { posts, blobs };
}
