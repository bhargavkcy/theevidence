import { describe, expect, it } from 'vitest';
import type { Post } from '@evidence/core';
import { selectReplay } from '@/features/evidence/lib/replay';

const post = (id: string, over: Partial<Post> = {}): Post => ({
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

const all = [
  post('a'),
  post('b'),
  post('gone', { section: 'humans', status: 'memory' }),
  post('ex', { section: 'loved', status: 'past' }),
  post('hidden', { resting: true }),
];
const ids = (list: Post[]) => list.map((p) => p.id).sort();

describe('selectReplay (PRD P2 / R2)', () => {
  it('never puts grief-sensitive or hidden posts into a slideshow', () => {
    expect(ids(selectReplay(all, {}))).toEqual(['a', 'b']);
  });

  it('keeps them out even when the slideshow starts from a chosen post', () => {
    const run = selectReplay(all, { startWith: 'a', sections: ['joys', 'humans', 'loved'] });
    expect(run[0]?.id).toBe('a');
    expect(ids(run)).toEqual(['a', 'b']);
  });

  it('plays a deliberately chosen sensitive post alone', () => {
    expect(selectReplay(all, { startWith: 'gone' }).map((p) => p.id)).toEqual(['gone']);
    expect(selectReplay(all, { startWith: 'hidden' }).map((p) => p.id)).toEqual(['hidden']);
  });
});
