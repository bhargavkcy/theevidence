/**
 * What the post record has no field for: her spaces, her named events, and a few details per
 * memory. Saved to her account as one `library` record (the server's per-user meta store).
 * shortcut: one record holds it all, about 8,000 memories before the server's 512 KB limit;
 * give Post its own fields before then.
 */

import { z } from 'zod';

const IsoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const SpaceSchema = z.object({ id: z.string(), name: z.string(), c: z.string() });
const EventSchema = z.object({
  id: z.string(),
  name: z.string(),
  c: z.string(),
  from: IsoDay,
  /** The same day as `from` for a one-day event; null while it is still going. */
  to: IsoDay.nullable(),
});
const ExtraSchema = z.object({
  /** Space: one of her own, or null for none. Absent when the post's own section is its space. */
  s: z.string().nullable().optional(),
  k: z.enum(['quote', 'note', 'photo', 'win', 'person']).optional(),
  /** "HH:MM", "night", or "" when she gave no time. */
  t: z
    .string()
    .regex(/^(|night|\d{2}:\d{2})$/)
    .optional(),
  /** Event id. */
  e: z.string().optional(),
  /** Voice note: its stored recording and how long it is. */
  v: z
    .object({
      id: z.string().regex(/^[A-Za-z0-9_-]{1,100}$/),
      ms: z.number().int().min(0).max(600_000),
    })
    .optional(),
});

export const LibrarySchema = z.object({
  spaces: z.array(SpaceSchema).default([]),
  events: z.array(EventSchema).default([]),
  extras: z.record(z.string(), ExtraSchema).default({}),
});

export type SpaceRecord = z.infer<typeof SpaceSchema>;
export type EventRecord = z.infer<typeof EventSchema>;
export type Extra = z.infer<typeof ExtraSchema>;
export type Library = z.infer<typeof LibrarySchema>;

export const EMPTY_LIBRARY: Library = { spaces: [], events: [], extras: {} };

/** Set some details of one memory; an undefined value removes that detail. */
export function withExtra(
  lib: Library,
  id: string,
  patch: { [K in keyof Extra]?: Extra[K] | undefined },
): Library {
  const next = Object.fromEntries(
    Object.entries({ ...lib.extras[id], ...patch }).filter(([, v]) => v !== undefined),
  );
  return { ...lib, extras: { ...lib.extras, [id]: ExtraSchema.parse(next) } };
}

/** Bring a backup's spaces, events and details in beside what is here; what is here wins. */
export function mergeLibrary(here: Library, incoming: Library): Library {
  const add = <T extends { id: string }>(a: T[], b: T[]) => [
    ...a,
    ...b.filter((x) => !a.some((y) => y.id === x.id)),
  ];
  return {
    spaces: add(here.spaces, incoming.spaces),
    events: add(here.events, incoming.events),
    extras: { ...incoming.extras, ...here.extras },
  };
}
