export type SectionId = 'kind' | 'wins' | 'through' | 'loved' | 'humans' | 'ideas' | 'joys';

/** How a tagged person relates to you now — guards against grief ambushes. */
export type PersonStatus = 'present' | 'memory' | 'past';

export interface ImageRef {
  id: string;
  width: number;
  height: number;
  mime: string;
  name?: string;
  size?: number;
  /** Original couldn't be decoded for a thumbnail (e.g. HEIC on Windows). File is still kept. */
  undecoded?: boolean;
}

export interface Post {
  id: string;
  section: SectionId;
  /** Primary flair (kept for back-compat and single-choice UIs). */
  flair: string | null;
  /** All flairs, newest model. `flair` mirrors flairs[0]. */
  flairs?: string[];
  /** Story title, or the person's name in Good People. */
  title: string;
  body: string;
  images: ImageRef[];
  /** People tagged in this moment. */
  people: string[];
  /** Good People only — where / how you met. */
  metAt?: string;
  /** "memory" (they died) or "past" (ex / not in my life) — kept out of surprise picks. */
  status?: PersonStatus;
  /** YYYY-MM-DD */
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
  favorite: boolean;
  resting: boolean;
  /** Example content — removable in one tap. */
  sample?: boolean;
  /** Schema version this record was last written at. */
  v?: number;
}

export type PostKind = 'moment' | 'note' | 'story' | 'person';

export const kindOf = (p: Post): PostKind =>
  p.section === 'humans' ? 'person' : p.title ? 'story' : p.images.length ? 'moment' : 'note';

/** Every flair on a post (new multi model, falling back to the single flair). */
export const flairsOf = (p: Post): string[] => (p.flairs && p.flairs.length ? p.flairs : p.flair ? [p.flair] : []);
