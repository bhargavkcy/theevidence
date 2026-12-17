import { describe, it, expect } from 'vitest';
import {
  isSensitive,
  isEligibleForReplay,
  isVisibleInOrdinaryResults,
} from '../src/model/visibility';
import type { Post } from '../src/model/post';

function post(over: Partial<Post> = {}): Post {
  return {
    id: 'x',
    section: 'joys',
    flair: null,
    title: '',
    body: '',
    images: [],
    people: [],
    occurredAt: '2026-06-01',
    createdAt: '2026-06-01T00:00:00Z',
    updatedAt: '2026-06-01T00:00:00Z',
    favorite: false,
    resting: false,
    ...over,
  };
}

const ctx = { excludedBySpace: false, inIdeasContext: false };

describe('isSensitive', () => {
  it('is true for memory and past statuses only', () => {
    expect(isSensitive(post({ status: 'memory' }))).toBe(true);
    expect(isSensitive(post({ status: 'past' }))).toBe(true);
    expect(isSensitive(post({ status: 'present' }))).toBe(false);
    expect(isSensitive(post())).toBe(false);
  });
});

describe('isVisibleInOrdinaryResults', () => {
  it('hides samples and resting items, shows the rest', () => {
    expect(isVisibleInOrdinaryResults(post())).toBe(true);
    expect(isVisibleInOrdinaryResults(post({ sample: true }))).toBe(false);
    expect(isVisibleInOrdinaryResults(post({ resting: true }))).toBe(false);
  });
});

describe('isEligibleForReplay — any single restriction disqualifies', () => {
  it('an ordinary present item is eligible', () => {
    expect(isEligibleForReplay(post(), ctx)).toBe(true);
  });
  it('sample / resting / sensitive / space-excluded are not', () => {
    expect(isEligibleForReplay(post({ sample: true }), ctx)).toBe(false);
    expect(isEligibleForReplay(post({ resting: true }), ctx)).toBe(false);
    expect(isEligibleForReplay(post({ status: 'past' }), ctx)).toBe(false);
    expect(isEligibleForReplay(post(), { excludedBySpace: true, inIdeasContext: false })).toBe(
      false,
    );
  });
});
