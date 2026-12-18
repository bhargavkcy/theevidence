import { describe, expect, it } from 'vitest';
import type { Photo } from '@evidence/core';
import { buildMemory, hasContent, type PostDraft } from '@/features/post/build-memory';

const draft = (patch: Partial<PostDraft> = {}): PostDraft => ({
  spaceId: null,
  text: '',
  photos: [],
  ...patch,
});

const photo: Photo = {
  id: 'img1',
  width: 10,
  height: 10,
  type: 'image/jpeg',
  fileName: null,
  sizeBytes: null,
  hasPreview: true,
};

const MEMORY_KEYS = [
  'id', 'kind', 'title', 'text', 'photos', 'tags', 'people', 'spaceId', 'eventId', 'date',
  'time', 'saidBy', 'howWeMet', 'personStatus', 'isFavorite', 'isQuiet', 'isExample',
  'createdAt', 'updatedAt',
].sort();

describe('buildMemory', () => {
  const now = new Date(2026, 11, 17, 21, 4);

  it('refuses an empty draft without saving anything', () => {
    expect(hasContent(draft({ text: '   ' }))).toBe(false);
    expect(buildMemory(draft({ text: '   ' }), 'id1', now)).toEqual({
      ok: false,
      message: 'Write a few words or add a photo first.',
    });
  });

  it('text alone is enough: a note, dated and timed now, every key present', () => {
    const r = buildMemory(draft({ text: ' I did it ' }), 'id1', now);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(Object.keys(r.memory).sort()).toEqual(MEMORY_KEYS);
    expect(r.memory).toEqual({
      id: 'id1',
      kind: 'note',
      title: '',
      text: 'I did it',
      photos: [],
      tags: [],
      people: [],
      spaceId: null,
      eventId: null,
      date: '2026-12-17',
      time: '21:04',
      saidBy: null,
      howWeMet: null,
      personStatus: null,
      isFavorite: false,
      isQuiet: false,
      isExample: false,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
  });

  it('a memory with photos is a photo, in the chosen space', () => {
    const r = buildMemory(draft({ photos: [photo], spaceId: 'joys' }), 'id2', now);
    expect(r.ok && r.memory.kind).toBe('photo');
    expect(r.ok && r.memory.spaceId).toBe('joys');
    expect(r.ok && r.memory.photos).toEqual([photo]);
  });

  it('rejects content over the server limits before uploading', () => {
    expect(buildMemory(draft({ text: 'x'.repeat(20_001) }), 'id3', now).ok).toBe(false);
  });
});
