/**
 * The canonical data model. One canonical Post per id. Preserved verbatim from the existing
 * web app (web/src/lib/types.ts) so records in the wild keep working — fields are neither
 * renamed nor dropped. Spaces and visibility are modelled as first-class, independently
 * queryable concepts (see space.ts, visibility.ts), not buried in this blob.
 */

/** Version of the Post shape every client writes. Bump when the shape changes. */
export const POST_SCHEMA_VERSION = 3;

/** The seven existing space ids. Preserved for back-compat (PRD S5). */
export const SECTION_IDS = ['kind', 'wins', 'through', 'loved', 'humans', 'ideas', 'joys'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** How a tagged person relates to you now — guards against grief ambushes (PRD P2). */
export type PersonStatus = 'present' | 'memory' | 'past';

export interface ImageRef {
  id: string;
  width: number;
  height: number;
  mime: string;
  name?: string | undefined;
  size?: number | undefined;
  /** Original couldn't be decoded for a thumbnail (e.g. HEIC on Windows). File is still kept. */
  undecoded?: boolean | undefined;
}

export interface Post {
  id: string;
  section: SectionId;
  /** Primary flair (kept for back-compat and single-choice UIs; mirrors flairs[0]). */
  flair: string | null;
  /** All flairs, newest model. */
  flairs?: string[] | undefined;
  /** Story title, or the person's name in the people section. */
  title: string;
  body: string;
  images: ImageRef[];
  /** People tagged in this moment. */
  people: string[];
  /** People section only — where / how you met. */
  metAt?: string | undefined;
  /** "memory" (they died) or "past" (ex / not in my life) — kept out of surprise picks. */
  status?: PersonStatus | undefined;
  /** YYYY-MM-DD */
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
  favorite: boolean;
  /** "Rest this" — archived; excluded from replay and surprise picks (PRD P1). */
  resting: boolean;
  /** Example content — removable in one tap; excluded from counts/exports (PRD S5). */
  sample?: boolean | undefined;
  /** Schema version this record was last written at. */
  v?: number | undefined;
}

export type PostKind = 'moment' | 'note' | 'story' | 'person';

/** Derived kind — identical rule to the existing app so search/filter stay consistent. */
export const kindOf = (p: Post): PostKind =>
  p.section === 'humans' ? 'person' : p.title ? 'story' : p.images.length ? 'moment' : 'note';

/** Every flair on a post (new multi model, falling back to the single flair). */
export const flairsOf = (p: Post): string[] =>
  p.flairs && p.flairs.length ? p.flairs : p.flair ? [p.flair] : [];
