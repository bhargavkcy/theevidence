/**
 * The Replay selection algorithm — the product's crown jewel and highest-risk logic.
 * It decides EXACTLY which moments play, in what order. Getting this wrong breaks the core
 * privacy promise ("you can predict what will appear"). Implements PRD §5 R1–R2.
 *
 * Invariants:
 *  - Build the set from the ordered ids of the COMPLETE current results (before pagination).
 *  - Intersect with playback eligibility; de-dupe; PRESERVE displayed order.
 *  - NEVER rebuild a second set from the whole library.
 *  - A selected start moves that eligible id to the front, then the rest in display order.
 *  - Cap at APP_CONFIG.replayMaxItems ("first 20 of N"), never shuffle, never silently
 *    truncate without reporting the cap.
 *  - Sensitive/hidden items are already excluded by eligibility; they open alone elsewhere,
 *    never inside a sequence.
 */

import { APP_CONFIG } from '@evidence/config';
import { REPLAY_OUTCOME, type ReplayOutcome } from '@evidence/constants';
import type { Post } from '../model/post';
import { isEligibleForReplay, type EligibilityContext } from '../model/visibility';

/** How core looks up the eligibility context for one post (space exclusions, ideas context). */
export type EligibilityResolver = (post: Post) => EligibilityContext;

export interface SelectionInput {
  /** The complete, ordered result set (all pages), as displayed. */
  readonly results: readonly Post[];
  /** Optional "Play from here" — the id the user chose to start on. */
  readonly startAtId?: string;
  /** Resolves per-post eligibility context. */
  readonly resolveEligibility: EligibilityResolver;
  /** Override the cap (tests); defaults to APP_CONFIG.replayMaxItems. */
  readonly maxItems?: number;
}

export interface Selection {
  /** The frozen, ordered ids that will play. Empty when nothing is eligible. */
  readonly ids: readonly string[];
  /** Total eligible before the cap — so the UI can say "first 20 of N". */
  readonly eligibleCount: number;
  readonly outcome: ReplayOutcome;
}

/**
 * Compute the replay selection. Pure and deterministic: same inputs → same output.
 * The returned `ids` are FROZEN by the caller for the duration of the run (R2).
 */
export function selectReplay(input: SelectionInput): Selection {
  const max = input.maxItems ?? APP_CONFIG.replayMaxItems;

  // 1. Eligible ids, in displayed order, de-duped. No second pass over the library.
  const seen = new Set<string>();
  const eligible: string[] = [];
  for (const post of input.results) {
    if (seen.has(post.id)) continue;
    seen.add(post.id);
    if (isEligibleForReplay(post, input.resolveEligibility(post))) {
      eligible.push(post.id);
    }
  }

  const eligibleCount = eligible.length;
  if (eligibleCount === 0) {
    return { ids: [], eligibleCount: 0, outcome: REPLAY_OUTCOME.nothingEligible };
  }

  // 2. Selected start: move that eligible id to the front, keep the rest in display order.
  //    A start id that is not eligible (hidden/sensitive/out-of-set) is ignored.
  let ordered = eligible;
  if (input.startAtId !== undefined && eligible.includes(input.startAtId)) {
    const startId = input.startAtId;
    ordered = [startId, ...eligible.filter((id) => id !== startId)];
  }

  if (eligibleCount === 1) {
    // One eligible item opens in the reader without a timer (R1 "One" case).
    return { ids: ordered, eligibleCount, outcome: REPLAY_OUTCOME.singleItem };
  }

  // 3. Cap. Never shuffle; keep displayed order; report when capped.
  if (eligibleCount > max) {
    return { ids: ordered.slice(0, max), eligibleCount, outcome: REPLAY_OUTCOME.cappedToMax };
  }

  return { ids: ordered, eligibleCount, outcome: REPLAY_OUTCOME.playable };
}

/**
 * Re-check a frozen run against the live collection before a slide/transition/resume (R2).
 * Returns the still-eligible subset in the SAME frozen order. Items that were deleted,
 * moved out, or newly restricted drop out; nothing is backfilled (R1 "Changes while open").
 */
export function reconcileFrozenRun(
  frozenIds: readonly string[],
  liveById: ReadonlyMap<string, Post>,
  resolveEligibility: EligibilityResolver,
): readonly string[] {
  const surviving: string[] = [];
  for (const id of frozenIds) {
    const post = liveById.get(id);
    if (post === undefined) continue; // deleted / moved out
    if (isEligibleForReplay(post, resolveEligibility(post))) surviving.push(id);
  }
  return surviving;
}
