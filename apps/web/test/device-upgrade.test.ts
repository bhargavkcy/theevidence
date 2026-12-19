import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type Memory } from '@evidence/core';
import { planUpgrade, unusedPhotos } from '@/lib/device-api';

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

describe('the device store upgrade to schema 4', () => {
  it('turns posts, the library, deleted copies and photos into schema-4 records', () => {
    const photo = new Blob(['o']);
    const old = new Map<string, unknown>([
      ['post:a', post('a', { images: [{ id: 'img', width: 2, height: 1, mime: 'image/jpeg' }] })],
      ['tomb:b', { post: post('b'), deletedAt: Date.UTC(2026, 5, 2) }],
      ['media:img:original', photo],
      [
        'meta:library',
        {
          spaces: [{ id: 'g', name: 'Garden', c: 'moss' }],
          events: [{ id: 'e1', name: 'Goa', c: 'sky', from: '2026-05-01', to: null }],
          extras: { a: { s: 'g', t: '08:15', e: 'e1' } },
        },
      ],
    ]);
    const { put, del } = planUpgrade(old);
    const wrote = new Map(put);
    expect(wrote.get('memory:a')).toMatchObject({
      kind: 'photo',
      spaceId: 'g',
      eventId: 'e1',
      time: '08:15',
      photos: [{ id: 'img', type: 'image/jpeg', hasPreview: true }],
    });
    expect(wrote.get('deleted:b')).toMatchObject({
      memory: { id: 'b', text: 'b' },
      deletedAt: '2026-06-02T00:00:00.000Z',
    });
    expect(wrote.get('space:g')).toEqual({ id: 'g', name: 'Garden', color: 'moss', order: 0 });
    expect(wrote.get('event:e1')).toMatchObject({ startDate: '2026-05-01', endDate: null });
    expect(wrote.get('photo:img:original')).toBe(photo);
    expect(del.sort()).toEqual(['media:img:original', 'meta:library', 'post:a', 'tomb:b']);
  });

  it('never loses a record: one it can’t read stays as it was, with the library', () => {
    const old = new Map<string, unknown>([
      ['post:good', post('good')],
      ['post:bad', post('bad', { images: 'not a list' })],
      ['meta:library', { extras: { bad: { t: '09:00' } } }],
    ]);
    const { put, del } = planUpgrade(old);
    expect(put.map(([k]) => k)).toContain('memory:good');
    expect(put.map(([k]) => k)).not.toContain('memory:bad');
    expect(del).toEqual(['post:good']);
    expect(put).toContainEqual(['note:unreadable', 1]); // so the app can tell her, once
  });

  it('only writes down the starting spaces for a store that was never used', () => {
    const { put, del } = planUpgrade(new Map());
    expect(put.every(([k]) => k.startsWith('space:'))).toBe(true);
    expect(del).toEqual([]);
  });
});

describe('the rest of the upgrade', () => {
  it('carries a valid appearance into settings and drops a bad one', () => {
    const dark = planUpgrade(new Map([['meta:appearance', 'dark']]));
    expect(dark.put).toContainEqual(['settings', { ...DEFAULT_SETTINGS, appearance: 'dark' }]);
    expect(dark.del).toContain('meta:appearance');
    expect(planUpgrade(new Map([['meta:appearance', 'neon']])).put.map(([k]) => k)).not.toContain(
      'settings',
    );
  });
});

describe('emptying the bin', () => {
  it('keeps photos a live memory still uses', () => {
    const withPhotos = (...ids: string[]) =>
      ({ photos: ids.map((id) => ({ id })) }) as unknown as Memory;
    expect(unusedPhotos([withPhotos('a', 'b')], [withPhotos('b')]).map((p) => p.id)).toEqual(['a']);
  });
});
