/**
 * Visibility & playback eligibility — the privacy spine of the product. This module is the
 * single source of truth for "may this item ever appear unbidden?" and "may this item play
 * in a sequence?". Every feed and every replay transition consults isEligibleForReplay.
 *
 * Rules (PRD P1, P2, R1, R2):
 *  - A `resting` item (archived / "Rest this") never appears in ordinary results, previews,
 *    suggestions or slideshows.
 *  - A person-status of `memory` or `past` is readable deliberately but never auto-surfaced
 *    and never inserted into a sequence.
 *  - A `sample` item is excluded from playback and real counts.
 *  - An item in a space excluded from resurfacing cannot reach a general suggestion/mashup,
 *    even via another (non-excluded) membership — exclusion wins.
 */

import type { Post } from './post';

export interface EligibilityContext {
  /** Space ids (from this post's memberships) that are excluded from resurfacing. */
  excludedBySpace: boolean;
  /** True only when the user is deliberately inside the My Ideas space. */
  inIdeasContext: boolean;
}

/** Is this post sensitive — openable only alone, never mid-sequence (PRD R2)? */
export function isSensitive(p: Post): boolean {
  return p.status === 'memory' || p.status === 'past';
}

/**
 * May this post appear in GENERAL playback / resurfacing right now?
 * Conservative by construction: any single restriction is disqualifying. General playback
 * never includes the ideas section unless the user is deliberately in that context.
 */
export function isEligibleForReplay(p: Post, ctx: EligibilityContext): boolean {
  if (p.sample) return false;
  if (p.resting) return false;
  if (isSensitive(p)) return false;
  if (ctx.excludedBySpace) return false;
  if (p.section === 'ideas' && !ctx.inIdeasContext) return false;
  return true;
}

/** May this post be shown in ordinary (non-playback) results? Hidden items are omitted. */
export function isVisibleInOrdinaryResults(p: Post): boolean {
  if (p.sample) return false;
  if (p.resting) return false;
  return true;
}
