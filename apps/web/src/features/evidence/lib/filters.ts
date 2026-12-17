import { flairOf, sectionById } from './sections';
import { kindOf, type Post, type PostKind, type SectionId } from './types';

export type View = 'home' | SectionId;

export interface Filters {
  q: string;
  kind: 'all' | PostKind;
  from: string;
  to: string;
  favOnly: boolean;
  sort: 'new' | 'old' | 'shuffle';
  flair: string | null;
  showResting: boolean;
}

export const EMPTY_FILTERS: Filters = {
  q: '',
  kind: 'all',
  from: '',
  to: '',
  favOnly: false,
  sort: 'new',
  flair: null,
  showResting: false,
};

export const HOME_SECTIONS: SectionId[] = ['kind', 'wins', 'through', 'loved', 'humans', 'joys'];

function hash(s: string, seed: number) {
  let h = seed;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

export function searchText(p: Post): string {
  const s = sectionById(p.section);
  return [
    p.title,
    p.body,
    p.people.join(' '),
    p.metAt ?? '',
    s.name,
    flairOf(p.section, p.flair)?.label ?? '',
    p.occurredAt,
  ]
    .join(' ')
    .toLowerCase();
}

export function applyFilters(posts: Post[], view: View, f: Filters, seed: number): Post[] {
  const q = f.q.trim().toLowerCase();
  let out = posts.filter((p) => {
    if (view === 'home' ? !HOME_SECTIONS.includes(p.section) && !q : p.section !== view)
      return false;
    if (p.resting && !f.showResting) return false;
    if (f.flair && p.flair !== f.flair) return false;
    if (f.kind !== 'all' && kindOf(p) !== f.kind) return false;
    if (f.from && p.occurredAt < f.from) return false;
    if (f.to && p.occurredAt > f.to) return false;
    if (f.favOnly && !p.favorite) return false;
    if (q && !searchText(p).includes(q)) return false;
    return true;
  });
  if (f.sort === 'old') out = [...out].reverse();
  if (f.sort === 'shuffle') out = [...out].sort((a, b) => hash(a.id, seed) - hash(b.id, seed));
  return out;
}

export const isFiltered = (f: Filters) =>
  !!(
    f.q ||
    f.kind !== 'all' ||
    f.from ||
    f.to ||
    f.favOnly ||
    f.sort !== 'new' ||
    f.flair ||
    f.showResting
  );
