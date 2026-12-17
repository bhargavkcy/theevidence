import { describe, expect, it } from 'vitest';
import { parseImportZip } from '@/features/evidence/lib/exportZip';
import { makeZip } from '@/features/evidence/lib/zip';

const post = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  section: 'joys',
  flair: null,
  title: '',
  body: id,
  images: [],
  people: [],
  occurredAt: '2026-06-01',
  createdAt: '2026-06-01T10:00:00.000Z',
  updatedAt: '2026-06-01T10:00:00.000Z',
  favorite: false,
  resting: false,
  ...over,
});

const backup = async (posts: unknown, extra: { name: string; data: Blob }[] = []) =>
  makeZip([{ name: 'evidence.json', data: new Blob([JSON.stringify({ posts })]) }, ...extra]);

describe('parseImportZip', () => {
  it('keeps valid posts, moves v0.2 spaces, and leaves damaged records out', async () => {
    const zip = await backup([
      post('ok'),
      post('old', { section: 'achievements', flair: 'career' }),
      post('bad', { occurredAt: 'yesterday' }),
      'not a post',
      post('nospace', { section: 'made-up' }),
    ]);
    const { posts, skipped } = await parseImportZip(zip);
    expect(posts.map((p) => p.id)).toEqual(['ok', 'old']);
    expect(posts[1]).toMatchObject({ section: 'wins', flair: 'work' });
    expect(skipped).toBe(3);
  });

  it('picks up the photo files a post points at', async () => {
    const image = { id: 'img', width: 1, height: 1, mime: 'image/png', file: 'images/img.png' };
    const zip = await backup(
      [post('p', { images: [image] })],
      [
        { name: 'images/img.png', data: new Blob(['o']) },
        { name: 'thumbs/img.webp', data: new Blob(['t']) },
      ],
    );
    const { posts, blobs } = await parseImportZip(zip);
    expect(posts[0]?.images).toEqual([{ id: 'img', width: 1, height: 1, mime: 'image/png' }]);
    expect([...blobs.keys()].sort()).toEqual(['img:original', 'img:thumb']);
  });

  it('says so plainly when the file is not a backup', async () => {
    await expect(parseImportZip(new Blob(['hello']))).rejects.toThrow('.zip');
    await expect(parseImportZip(await backup('nope'))).rejects.toThrow('damaged');
  });
});
