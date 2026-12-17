import { describe, expect, it } from 'vitest';
import { buildPost, hasContent, localISODate, type KeepDraft } from '@/features/keep/build-post';
import { fitWithin } from '@/features/keep/image-size';

const draft = (patch: Partial<KeepDraft> = {}): KeepDraft => ({
  section: 'joys',
  title: '',
  body: '',
  images: [],
  ...patch,
});

describe('buildPost', () => {
  const now = new Date(2026, 11, 17, 23, 30);

  it('refuses an empty draft without saving anything', () => {
    expect(hasContent(draft({ body: '   ' }))).toBe(false);
    expect(buildPost(draft({ body: '   ' }), 'id1', now)).toEqual({
      ok: false,
      message: 'Write a few words or add a photo first.',
    });
  });

  it('builds a valid, trimmed post dated on the local day', () => {
    const r = buildPost(draft({ title: '  A win ', body: ' I did it ' }), 'id1', now);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.post).toMatchObject({
      id: 'id1',
      section: 'joys',
      title: 'A win',
      body: 'I did it',
      occurredAt: '2026-12-17',
      favorite: false,
      resting: false,
    });
    expect(r.post.createdAt).toBe(now.toISOString());
  });

  it('accepts a photo-only moment', () => {
    const r = buildPost(
      draft({ images: [{ id: 'img1', width: 10, height: 10, mime: 'image/jpeg' }] }),
      'id2',
      now,
    );
    expect(r.ok).toBe(true);
  });

  it('rejects content over the server limits before uploading', () => {
    const r = buildPost(draft({ body: 'x'.repeat(20_001) }), 'id3', now);
    expect(r.ok).toBe(false);
  });

  it('formats local dates with padding', () => {
    expect(localISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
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
