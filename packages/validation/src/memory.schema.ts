/**
 * Runtime checks for the shared model. Each is typed against @evidence/core, so the two can't
 * drift apart. Limits are generous for real use and stop abusive payloads. Unknown keys
 * (e.g. a forged `userId`) are stripped, never stored.
 */

import { z } from 'zod';
import {
  APPEARANCES,
  MEMORY_KINDS,
  PERSON_STATUSES,
  type Memory,
  type MemoryEvent,
  type Photo,
  type Settings,
  type Space,
} from '@evidence/core';

const id = z.string().regex(/^[A-Za-z0-9_-]{1,100}$/, 'Use letters, digits, - or _');
export const IsoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const short = (max: number) => z.string().trim().max(max);

export const PhotoSchema: z.ZodType<Photo> = z.object({
  id,
  width: z.number().int().nonnegative().max(100_000),
  height: z.number().int().nonnegative().max(100_000),
  type: z.string().max(100),
  fileName: z.string().max(500).nullable(),
  sizeBytes: z.number().int().nonnegative().nullable(),
  hasPreview: z.boolean(),
});

export const MemorySchema: z.ZodType<Memory> = z.object({
  id,
  kind: z.enum(MEMORY_KINDS),
  title: z.string().max(500),
  text: z.string().max(20_000),
  photos: z.array(PhotoSchema).max(50),
  voice: z
    .object({
      id,
      ms: z
        .number()
        .int()
        .nonnegative()
        .max(60 * 60 * 1000),
    })
    .optional(),
  tags: z.array(short(100)).max(20),
  people: z.array(short(200)).max(50),
  spaceId: id.nullable(),
  eventId: id.nullable(),
  date: IsoDay,
  time: z
    .string()
    .regex(/^(night|\d{2}:\d{2})$/, 'Use HH:MM or night')
    .nullable(),
  saidBy: short(500).nullable(),
  howWeMet: short(500).nullable(),
  personStatus: z.enum(PERSON_STATUSES).nullable(),
  isFavorite: z.boolean(),
  isQuiet: z.boolean(),
  isExample: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const SpaceSchema: z.ZodType<Space> = z.object({
  id,
  name: short(80).min(1),
  color: z.string().max(30),
  order: z.number().int().nonnegative().max(10_000),
});

export const EventSchema: z.ZodType<MemoryEvent> = z.object({
  id,
  name: short(120).min(1),
  color: z.string().max(30),
  startDate: IsoDay,
  endDate: IsoDay.nullable(),
});

export const SettingsSchema: z.ZodType<Settings> = z.object({
  appearance: z.enum(APPEARANCES),
  silencedPeople: z.array(short(80)).max(500).default([]),
  silencedEvents: z.array(id).max(500).default([]),
});
/** PUT /settings: the keys that change; the others stay as they were. */
export const SettingsPatchSchema = z
  .object({
    appearance: z.enum(APPEARANCES),
    silencedPeople: z.array(short(80)).max(500),
    silencedEvents: z.array(id).max(500),
  })
  .partial();
export type SettingsPatch = z.infer<typeof SettingsPatchSchema>;
