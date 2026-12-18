import { describe, it, expect } from 'vitest';
import { fromLegacy, type LegacyPost } from '../src/legacy/legacy';
import { DEFAULT_SPACES } from '../src/model/memory';

function post(over: Partial<LegacyPost> = {}): LegacyPost {
  return {
    id: 'p1',
    section: 'joys',
    flair: null,
    title: '',
    body: 'hello',
    images: [],
    people: [],
    occurredAt: '2026-06-01',
    createdAt: '2026-05-01T10:00:00.000Z',
    updatedAt: '2026-05-01T10:00:00.000Z',
    favorite: false,
    resting: false,
    ...over,
  };
}

describe('fromLegacy', () => {
  it('fills every key and keeps the plain fields', () => {
    const { memories } = fromLegacy([post({ favorite: true, resting: true, sample: true })], {});
    expect(memories[0]).toEqual({
      id: 'p1',
      kind: 'note',
      title: '',
      text: 'hello',
      photos: [],
      tags: [],
      people: [],
      spaceId: 'joys',
      eventId: null,
      date: '2026-06-01',
      time: null,
      saidBy: null,
      howWeMet: null,
      personStatus: null,
      isFavorite: true,
      isQuiet: true,
      isExample: true,
      createdAt: '2026-05-01T10:00:00.000Z',
      updatedAt: '2026-05-01T10:00:00.000Z',
    });
  });

  it('uses the starting spaces when none were stored, and adds old sections still in use', () => {
    const { spaces } = fromLegacy([post({ section: 'ideas' })], {});
    expect(spaces.map((s) => s.id)).toEqual([...DEFAULT_SPACES.map((s) => s.id), 'ideas']);
    expect(spaces.at(-1)).toEqual({ id: 'ideas', name: 'My Ideas', color: 'sky', order: 4 });
  });

  it('reads the library extras: own space, kind, time and event', () => {
    const { memories } = fromLegacy([post({ title: 'Got it', section: 'wins' })], {
      spaces: [{ id: 'sX', name: 'Work', c: 'sky' }],
      events: [{ id: 'e1', name: 'Goa', c: 'kw', from: '2026-06-01', to: '2026-06-03' }],
      extras: { p1: { s: 'sX', k: 'win', t: 'night', e: 'e1' } },
    });
    expect(memories[0]).toMatchObject({ kind: 'win', spaceId: 'sX', time: 'night', eventId: 'e1' });
  });

  it('drops links to spaces and events that no longer exist', () => {
    const { memories } = fromLegacy([post()], { extras: { p1: { s: 'gone', e: 'gone' } } });
    expect(memories[0]).toMatchObject({ spaceId: null, eventId: null });
  });

  it('turns old tag ids into the words she saw, once each', () => {
    const { memories } = fromLegacy(
      [post({ section: 'kind', flair: 'thank-you', flairs: ['thank-you', 'thank-you', 'odd'] })],
      {},
    );
    expect(memories[0]?.tags).toEqual(['Thank you', 'odd']);
  });

  it('keeps who said a quote and how she met a person', () => {
    const { memories } = fromLegacy(
      [
        post({ id: 'q', section: 'kind', body: 'Well done', people: ['Dad'] }),
        post({ id: 'h', section: 'humans', title: 'Ravi', metAt: 'college', status: 'memory' }),
      ],
      {},
    );
    expect(memories[0]).toMatchObject({ kind: 'quote', saidBy: 'Dad' });
    expect(memories[1]).toMatchObject({
      kind: 'person',
      howWeMet: 'college',
      personStatus: 'passedAway',
    });
  });

  it('maps photos and marks the ones without a preview', () => {
    const { memories } = fromLegacy(
      [post({ images: [{ id: 'i1', width: 4, height: 3, mime: 'image/heic', undecoded: true }] })],
      {},
    );
    expect(memories[0]?.kind).toBe('photo');
    expect(memories[0]?.photos).toEqual([
      { id: 'i1', width: 4, height: 3, type: 'image/heic', fileName: null, sizeBytes: null, hasPreview: false },
    ]);
  });
});
