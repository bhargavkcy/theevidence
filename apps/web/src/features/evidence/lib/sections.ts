/**
 * The starting spaces' prompts and tags, and how data from before schema 4 is read: old device
 * stores and old backups both come through `readOldData`.
 */

import {
  eventsFromLegacy,
  isLegacyPost,
  LEGACY_SECTIONS,
  MEMORY_KINDS,
  memoryFromLegacy,
  spacesFromLegacy,
  type LegacyLibrary,
  type LegacyPost,
  type LegacySection,
  type Memory,
  type MemoryEvent,
  type Space,
} from '@evidence/core';
import { EventSchema, IsoDay, MemorySchema, SpaceSchema } from '@evidence/validation';
import { z } from 'zod';

const BUILT_IN: Record<string, { prompt: string; tags: string[] }> = {
  kind: { prompt: 'What did someone say that stayed with you?', tags: ['Work', 'Courage'] },
  humans: { prompt: 'Who do you want to remember, and why?', tags: [] },
  joys: {
    prompt: 'What small moment felt like something today?',
    tags: ['Home', 'Food', 'Travel', 'Firsts'],
  },
  wins: {
    prompt: 'What did you do that you’re proud of?',
    tags: ['Work', 'Courage', 'Learning', 'Health'],
  },
  // Spaces from the earlier design, for memories that still sit in one.
  through: { prompt: 'What did you get through?', tags: [] },
  loved: { prompt: 'What did someone you love do?', tags: [] },
  ideas: { prompt: 'What’s the idea?', tags: [] },
};

/** The examples' events carry this at the start of their id. */
export const EXAMPLE_EVENT = 'example-';
/** Raise when the examples change: an older set still in place is swapped once. */
export const SAMPLES_SET = 5;

/** A space's prompt and starting tags. */
export const builtIn = (id: string) =>
  BUILT_IN[id] ?? { prompt: 'What do you want to keep here?', tags: [] };

/** v0.2 → v0.3 space/flair mapping (keeps people's real data). */
const V2_MAP: Record<string, (flair: string | null) => [LegacySection, string | null]> = {
  wins: (f) =>
    f === 'kind-words'
      ? ['kind', 'nice-words']
      : f === 'thank-you'
        ? ['kind', 'thank-you']
        : f === 'helped'
          ? ['kind', 'thank-you']
          : f === 'courage'
            ? ['through', null]
            : f === 'growth'
              ? ['wins', 'first']
              : ['wins', 'little'],
  us: (f) => [
    'loved',
    f === 'our-days'
      ? 'sweet'
      : f === 'sweet' ||
          f === 'partner' ||
          f === 'family' ||
          f === 'friends' ||
          f === 'showed-up' ||
          f === 'making-up'
        ? f
        : null,
  ],
  achievements: (f) => [
    'wins',
    f === 'career'
      ? 'work'
      : f === 'education' || f === 'certificate'
        ? 'school'
        : f === 'personal-best'
          ? 'body'
          : f === 'money'
            ? 'money'
            : 'big',
  ],
  people: (f) => [
    'humans',
    f === 'colleague' ? 'coworker' : f === 'friend' || f === 'client' ? 'online' : f,
  ],
  ideas: (f) => [
    'ideas',
    f === 'product' ? 'make' : f === 'writing' ? 'write' : f === 'shower' ? 'random' : f,
  ],
};

const isSection = (v: unknown): v is LegacySection =>
  (LEGACY_SECTIONS as readonly unknown[]).includes(v);

/** v0.2 records used older space ids: move them to the v0.3 ones first. */
function upgradeSection(r: Record<string, unknown>): Record<string, unknown> {
  const { section, flair } = r;
  const move = typeof section === 'string' && !isSection(section) ? V2_MAP[section] : undefined;
  if (!move) return r;
  const [next, nextFlair] = move(typeof flair === 'string' ? flair : null);
  return { ...r, section: next, flair: nextFlair, flairs: nextFlair ? [nextFlair] : [] };
}

const Str = z.string();
// Damaged parts are dropped, never guessed at; the rest still comes through.
const LibrarySchema = z
  .object({
    spaces: z.array(z.object({ id: Str, name: Str, c: Str })).catch([]),
    events: z
      .array(z.object({ id: Str, name: Str, c: Str, from: Str, to: Str.nullable() }))
      .catch([]),
    extras: z
      .record(
        Str,
        z
          .object({
            s: Str.nullable().optional(),
            k: z.enum(MEMORY_KINDS).optional(),
            t: Str.optional(),
            e: Str.optional(),
          })
          .catch({}),
      )
      .catch({}),
  })
  .catch({ spaces: [], events: [], extras: {} });

const looksRight = (r: Record<string, unknown>) =>
  isLegacyPost(r) &&
  isSection(r.section) &&
  Array.isArray(r.images) &&
  Array.isArray(r.people) &&
  typeof r.id === 'string' &&
  typeof r.createdAt === 'string' &&
  // A post with no real day would still add its old section as a space; leave it out first.
  IsoDay.safeParse(r.occurredAt).success;

/**
 * Old posts and their `library` record in, checked schema-4 records out. A post that can't be
 * read is counted in `failed` (by its id when it has one) and left out, never guessed at.
 */
export function readOldData(
  posts: unknown[],
  library: unknown,
): { memories: Memory[]; spaces: Space[]; events: MemoryEvent[]; failed: (string | null)[] } {
  const lib: LegacyLibrary = LibrarySchema.parse(library ?? {});
  const failed: (string | null)[] = [];
  const old: LegacyPost[] = [];
  for (const raw of posts) {
    const r = typeof raw === 'object' && raw !== null ? upgradeSection({ ...raw }) : null;
    if (r && looksRight(r)) old.push(r as unknown as LegacyPost);
    else failed.push(r && typeof r.id === 'string' ? r.id : null);
  }
  // Examples never leave a space behind once they are removed.
  const spaces = spacesFromLegacy(
    lib,
    old.filter((p) => !p.sample),
  ).filter((s) => SpaceSchema.safeParse(s).success);
  const events = eventsFromLegacy(lib).filter((e) => EventSchema.safeParse(e).success);
  const memories: Memory[] = [];
  for (const p of old) {
    let m: unknown = null;
    try {
      m = memoryFromLegacy(p, lib, spaces, events);
    } catch {
      /* counted below */
    }
    const ok = MemorySchema.safeParse(m);
    if (ok.success) memories.push(ok.data);
    else failed.push(p.id);
  }
  return { memories, spaces, events, failed };
}
