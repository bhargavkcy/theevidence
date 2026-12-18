import { describe, expect, it } from 'vitest';
import type { Memory } from '@evidence/core';
import { parseImportZip, restoreStopped } from '@/features/evidence/lib/exportZip';
import { makeZip } from '@/features/evidence/lib/zip';

/** A post as v0.2 and v0.3 saved it. */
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

const memory = (id: string, over: Partial<Memory> = {}): Memory => ({
  id,
  kind: 'note',
  title: '',
  text: id,
  photos: [],
  tags: [],
  people: [],
  spaceId: null,
  eventId: null,
  date: '2026-06-01',
  time: null,
  saidBy: null,
  howWeMet: null,
  personStatus: null,
  isFavorite: false,
  isQuiet: false,
  isExample: false,
  createdAt: '2026-06-01T10:00:00.000Z',
  updatedAt: '2026-06-01T10:00:00.000Z',
  ...over,
});

const backup = async (
  json: unknown,
  extra: { name: string; data: Blob }[] = [],
  name = 'mira.json',
) => makeZip([{ name, data: new Blob([JSON.stringify(json)]) }, ...extra]);

describe('parseImportZip', () => {
  it('reads a schema-4 copy and leaves damaged records out', async () => {
    const zip = await backup({
      version: 4,
      memories: [memory('ok'), { ...memory('bad'), date: 'yesterday' }, 'not a memory'],
      spaces: [{ id: 'g', name: 'Garden', color: 'moss', order: 0 }, { id: 'x' }],
      events: [{ id: 'e', name: 'Goa', color: 'sky', startDate: '2026-05-01', endDate: null }],
    });
    const found = await parseImportZip(zip);
    expect(found.memories.map((m) => m.id)).toEqual(['ok']);
    expect(found.spaces.map((s) => s.id)).toEqual(['g']);
    expect(found.events.map((e) => e.id)).toEqual(['e']);
    expect(found.skipped).toBe(2);
  });

  it('converts an old v0.3 copy, with its library of spaces, events and times', async () => {
    const zip = await backup(
      {
        version: 3,
        posts: [
          post('note', { flairs: ['food'] }),
          post('quote', { section: 'kind', body: 'Proud of you', metAt: 'Amma' }),
          post('bad', { occurredAt: 'yesterday' }),
        ],
        library: {
          spaces: [{ id: 'g', name: 'Garden', c: 'moss' }],
          events: [{ id: 'e1', name: 'Goa', c: 'sky', from: '2026-05-01', to: '2026-06-02' }],
          extras: { note: { s: 'g', t: '09:30', e: 'e1' } },
        },
      },
      [],
      'evidence.json',
    );
    const found = await parseImportZip(zip);
    expect(found.memories.map((m) => m.id)).toEqual(['note', 'quote']);
    expect(found.memories[0]).toMatchObject({
      kind: 'note',
      spaceId: 'g',
      eventId: 'e1',
      time: '09:30',
      tags: ['Good food'],
    });
    // A post still in an old section brings that section along as a space.
    expect(found.memories[1]).toMatchObject({ kind: 'quote', saidBy: 'Amma', spaceId: 'kind' });
    expect(found.spaces.map((s) => s.id)).toEqual(['g', 'kind']);
    expect(found.events).toEqual([
      { id: 'e1', name: 'Goa', color: 'sky', startDate: '2026-05-01', endDate: '2026-06-02' },
    ]);
    expect(found.skipped).toBe(1);
  });

  it('moves v0.2 spaces to today’s before converting', async () => {
    const zip = await backup(
      {
        posts: [
          post('old', { section: 'achievements', flair: 'career' }),
          post('x', { section: 'made-up' }),
        ],
      },
      [],
      'evidence.json',
    );
    const found = await parseImportZip(zip);
    expect(found.memories.map((m) => [m.id, m.spaceId, m.tags])).toEqual([
      ['old', 'wins', ['Work']],
    ]);
    expect(found.skipped).toBe(1);
  });

  it('picks up the photo files a memory points at, old or new', async () => {
    const photo = {
      id: 'img',
      width: 1,
      height: 1,
      type: 'image/png',
      fileName: null,
      sizeBytes: null,
      hasPreview: true,
    };
    const files = [
      { name: 'photos/img.png', data: new Blob(['o']) },
      { name: 'thumbs/img.webp', data: new Blob(['t']) },
    ];
    const withFile = { ...memory('p'), photos: [{ ...photo, file: 'photos/img.png' }] };
    const now = await parseImportZip(await backup({ memories: [withFile] }, files));
    expect(now.memories[0]?.photos).toEqual([photo]);
    expect([...now.blobs.keys()].sort()).toEqual(['img:original', 'img:thumb']);

    const image = { id: 'img', width: 1, height: 1, mime: 'image/png', file: 'photos/img.png' };
    const old = await parseImportZip(
      await backup({ posts: [post('p', { images: [image] })] }, files, 'evidence.json'),
    );
    expect(old.memories[0]?.photos).toEqual([photo]);
    expect([...old.blobs.keys()].sort()).toEqual(['img:original', 'img:thumb']);
  });

  it('says so plainly when the file is not a backup', async () => {
    await expect(parseImportZip(new Blob(['hello']))).rejects.toThrow('.zip');
    await expect(parseImportZip(await backup('nope'))).rejects.toThrow('damaged');
  });
});

describe('a restore that stops partway', () => {
  it('says how many came back and that running it again finishes it', () => {
    expect(restoreStopped(3)).toMatch(/^Restored 3 memories so far\. .*Run Restore again/);
    expect(restoreStopped(1)).toMatch(/^Restored 1 memory so far\./);
    expect(restoreStopped(0)).toMatch(/^It didn’t all come through/);
  });
});
