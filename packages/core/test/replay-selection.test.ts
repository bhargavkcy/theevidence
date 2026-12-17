import { describe, it, expect } from 'vitest';
import { REPLAY_OUTCOME } from '@evidence/constants';
import {
  selectReplay,
  reconcileFrozenRun,
  type EligibilityResolver,
} from '../src/replay/selection';
import type { Post, PersonStatus, SectionId } from '../src/model/post';

/** Minimal Post factory for tests — only the fields the selection logic reads. */
function post(
  id: string,
  over: Partial<Post> & { section?: SectionId; status?: PersonStatus } = {},
): Post {
  return {
    id,
    section: 'joys',
    flair: null,
    title: '',
    body: id,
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

/** Default context: no space exclusions, not inside the ideas space. */
const plainCtx: EligibilityResolver = () => ({ excludedBySpace: false, inIdeasContext: false });

describe('selectReplay — eligible-set cases (PRD R1)', () => {
  it('zero eligible → NOTHING_ELIGIBLE, empty ids', () => {
    const r = selectReplay({
      results: [post('1', { resting: true })],
      resolveEligibility: plainCtx,
    });
    expect(r.outcome).toBe(REPLAY_OUTCOME.nothingEligible);
    expect(r.ids).toEqual([]);
  });

  it('one eligible → SINGLE_ITEM (reader, no timer)', () => {
    const r = selectReplay({ results: [post('1')], resolveEligibility: plainCtx });
    expect(r.outcome).toBe(REPLAY_OUTCOME.singleItem);
    expect(r.ids).toEqual(['1']);
  });

  it('2..20 eligible → PLAYABLE, displayed order preserved', () => {
    const r = selectReplay({
      results: [post('1'), post('2'), post('3')],
      resolveEligibility: plainCtx,
    });
    expect(r.outcome).toBe(REPLAY_OUTCOME.playable);
    expect(r.ids).toEqual(['1', '2', '3']);
    expect(r.eligibleCount).toBe(3);
  });

  it('>20 eligible → CAPPED_TO_MAX, first N in order, reports full count', () => {
    const results = Array.from({ length: 25 }, (_, i) => post(String(i + 1)));
    const r = selectReplay({ results, resolveEligibility: plainCtx, maxItems: 20 });
    expect(r.outcome).toBe(REPLAY_OUTCOME.cappedToMax);
    expect(r.ids).toHaveLength(20);
    expect(r.ids[0]).toBe('1');
    expect(r.ids[19]).toBe('20');
    expect(r.eligibleCount).toBe(25);
  });

  it('de-dupes repeated ids, keeping first displayed position', () => {
    const r = selectReplay({
      results: [post('1'), post('2'), post('1'), post('3')],
      resolveEligibility: plainCtx,
    });
    expect(r.ids).toEqual(['1', '2', '3']);
  });
});

describe('selectReplay — restrictions are honoured (PRD R1/R2, visibility spine)', () => {
  it('resting, sample, and sensitive items are excluded', () => {
    const r = selectReplay({
      results: [
        post('1'),
        post('2', { resting: true }),
        post('3', { sample: true }),
        post('4', { status: 'memory' }),
        post('5', { status: 'past' }),
        post('6'),
      ],
      resolveEligibility: plainCtx,
    });
    expect(r.ids).toEqual(['1', '6']);
  });

  it('ideas-section items are excluded from general playback', () => {
    const r = selectReplay({
      results: [post('1'), post('2', { section: 'ideas' }), post('3')],
      resolveEligibility: plainCtx,
    });
    expect(r.ids).toEqual(['1', '3']);
  });

  it('ideas items DO play when deliberately inside the ideas context', () => {
    const ideasCtx: EligibilityResolver = () => ({ excludedBySpace: false, inIdeasContext: true });
    const r = selectReplay({
      results: [post('a', { section: 'ideas' }), post('b', { section: 'ideas' })],
      resolveEligibility: ideasCtx,
    });
    expect(r.ids).toEqual(['a', 'b']);
  });

  it('space exclusion wins even if the item would otherwise be eligible (PRD S4)', () => {
    const excluded: EligibilityResolver = (p) => ({
      excludedBySpace: p.id === '2',
      inIdeasContext: false,
    });
    const r = selectReplay({
      results: [post('1'), post('2'), post('3')],
      resolveEligibility: excluded,
    });
    expect(r.ids).toEqual(['1', '3']);
  });
});

describe('selectReplay — selected start (PRD R2 "Play from here")', () => {
  it('moves the chosen eligible id to the front, rest in display order', () => {
    const r = selectReplay({
      results: [post('1'), post('2'), post('3')],
      startAtId: '2',
      resolveEligibility: plainCtx,
    });
    expect(r.ids).toEqual(['2', '1', '3']);
  });

  it('ignores a start id that is not eligible', () => {
    const r = selectReplay({
      results: [post('1'), post('2', { resting: true }), post('3')],
      startAtId: '2',
      resolveEligibility: plainCtx,
    });
    expect(r.ids).toEqual(['1', '3']);
  });
});

describe('reconcileFrozenRun — changes while open (PRD R1 "Changes while open")', () => {
  it('drops a newly-hidden item and never backfills', () => {
    const live = new Map<string, Post>([
      ['1', post('1')],
      ['3', post('3', { resting: true })], // became restricted mid-run
      // '2' was deleted — absent from the live map
    ]);
    const surviving = reconcileFrozenRun(['1', '2', '3'], live, plainCtx);
    expect(surviving).toEqual(['1']);
  });
});

/**
 * PRD §5 REGRESSION EXAMPLE — must pass exactly.
 * 8-item collection, oldest first, filtered June 1–7 + Favorites.
 * Expect ids 1,2,3 in order. Item 4 not a favorite, 5 outside dates, 6 hidden,
 * 7–8 sensitive. (The filtering is the search layer's job; here we assert the selection
 * over the ALREADY-FILTERED result set and the restriction behaviour.)
 */
describe('selectReplay — PRD §5 regression example', () => {
  // The displayed, filtered result set the user sees (June 1–7 + Favorites applied):
  // 1,2,3 eligible favorites in range; 6 is hidden; 7,8 are sensitive. 4 and 5 were already
  // filtered out by the search layer (not a favorite / out of dates) and are not present.
  const filteredResults: Post[] = [
    post('1', { favorite: true, occurredAt: '2026-06-01' }),
    post('2', { favorite: true, occurredAt: '2026-06-02' }),
    post('3', { favorite: true, occurredAt: '2026-06-03' }),
    post('6', { favorite: true, occurredAt: '2026-06-04', resting: true }),
    post('7', { favorite: true, occurredAt: '2026-06-05', status: 'memory' }),
    post('8', { favorite: true, occurredAt: '2026-06-06', status: 'past' }),
  ];

  it('plays exactly 1,2,3 in order', () => {
    const r = selectReplay({ results: filteredResults, resolveEligibility: plainCtx });
    expect(r.ids).toEqual(['1', '2', '3']);
    expect(r.outcome).toBe(REPLAY_OUTCOME.playable);
  });

  it('starting at 2 yields 2,1,3', () => {
    const r = selectReplay({
      results: filteredResults,
      startAtId: '2',
      resolveEligibility: plainCtx,
    });
    expect(r.ids).toEqual(['2', '1', '3']);
  });

  it('if 3 is hidden before it appears, the run omits it', () => {
    const live = new Map<string, Post>([
      ['1', post('1', { favorite: true })],
      ['2', post('2', { favorite: true })],
      ['3', post('3', { favorite: true, resting: true })], // hidden mid-run
    ]);
    const surviving = reconcileFrozenRun(['1', '2', '3'], live, plainCtx);
    expect(surviving).toEqual(['1', '2']);
  });

  it('matches on a secondary flair are still eligible (separate test per PRD)', () => {
    // A post whose match came from flairs[1], not the primary flair, must still play.
    const withSecondary = post('9', {
      favorite: true,
      flair: 'career',
      flairs: ['career', 'family'],
    });
    const r = selectReplay({
      results: [...filteredResults, withSecondary],
      resolveEligibility: plainCtx,
    });
    expect(r.ids).toEqual(['1', '2', '3', '9']);
  });
});
