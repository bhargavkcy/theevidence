import type { Mood } from './sections';
import { isSensitive } from '@evidence/core';
import { flairsOf, type Post, type SectionId } from './types';

export interface ReplayScope {
  sections?: SectionId[] | undefined;
  flair?: string | null | undefined;
  mood?: Mood | undefined;
  startWith?: string | undefined;
}

/** Sections that soothe. Ideas energise, so they only replay on their own. */
export const SOOTHING: SectionId[] = ['kind', 'wins', 'through', 'loved', 'humans', 'joys'];

/**
 * Weighted shuffle (Efraimidis–Spirakis): favorites ×2, mood weights by section or section:flair.
 * Resting and grief-sensitive ("in memory" / "past") posts never join a sequence (PRD P2, R2);
 * chosen deliberately as the start, such a post plays alone.
 * Any of a post's flairs can trigger a mood weight (multi-flair). Then sections are spaced out.
 */
export function selectReplay(all: Post[], scope: ReplayScope, max = 20): Post[] {
  const sections = scope.mood?.sections ?? scope.sections ?? SOOTHING;
  const pool = all.filter((p) => {
    if (p.resting) return false;
    if (!sections.includes(p.section)) return false;
    if (scope.flair && !flairsOf(p).includes(scope.flair)) return false;
    if (isSensitive(p)) return false;
    return true;
  });
  const w = scope.mood?.weights ?? {};
  const keyed = pool.map((p) => {
    let weight = p.favorite ? 2 : 1;
    weight *= w[p.section] ?? 1;
    for (const f of flairsOf(p)) weight *= w[`${p.section}:${f}`] ?? 1;
    if (scope.mood?.favoriteBoost && p.favorite) weight *= scope.mood.favoriteBoost;
    return { p, k: Math.pow(Math.random(), 1 / weight) };
  });
  keyed.sort((a, b) => b.k - a.k);
  let picked = spread(keyed.slice(0, max).map((x) => x.p));
  if (scope.startWith) {
    const first = all.find((p) => p.id === scope.startWith);
    if (first)
      picked =
        first.resting || isSensitive(first)
          ? [first]
          : [first, ...picked.filter((p) => p.id !== first.id)];
  }
  return picked;
}

function spread(list: Post[]): Post[] {
  const rest = [...list];
  const out: Post[] = [];
  while (rest.length) {
    const last = out[out.length - 1];
    let i = rest.findIndex((p) => !last || p.section !== last.section);
    if (i < 0) i = 0;
    const [next] = rest.splice(i, 1);
    if (next) out.push(next);
  }
  return out;
}
