import { describe, expect, it } from 'vitest';
import type { Photo } from '@evidence/core';
import {
  buildMemory,
  hasContent,
  localISODate,
  localTime,
  type PostDraft,
} from '@/features/post/build-memory';
import { fitTries, fitWithin } from '@/features/post/image-size';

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

  it('formats local dates and times with padding', () => {
    expect(localISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(localTime(new Date(2026, 0, 5, 9, 3))).toBe('09:03');
  });
});

describe('fitWithin', () => {
  it('never upscales', () => {
    expect(fitWithin(400, 300, 720, 2000)).toEqual({ width: 400, height: 300 });
  });
  it('keeps the aspect ratio when shrinking', () => {
    expect(fitWithin(4000, 3000, 2048, 2048)).toEqual({ width: 2048, height: 1536 });
    expect(fitWithin(1000, 5000, 720, 2000)).toEqual({ width: 400, height: 2000 });
  });
  it('survives a photo that reports no size', () => {
    expect(fitWithin(0, 0, 720, 2000)).toEqual({ width: 1, height: 1 });
  });
});

describe('fitTries', () => {
  it('lowers quality first, then shrinks 15% a step, never upscaling', () => {
    const tries = [...fitTries(2048, 1536)];
    expect(tries.slice(0, 4)).toEqual([
      { quality: 0.9, width: 2048, height: 1536 },
      { quality: 0.8, width: 2048, height: 1536 },
      { quality: 0.7, width: 2048, height: 1536 },
      { quality: 0.7, width: 1741, height: 1306 },
    ]);
    for (const [i, t] of tries.entries())
      if (i > 0) expect(t.width).toBeLessThanOrEqual((tries[i - 1]?.width ?? Infinity));
    expect(Math.max(tries.at(-1)?.width ?? 0, tries.at(-1)?.height ?? 0)).toBeGreaterThanOrEqual(320);
  });
});
