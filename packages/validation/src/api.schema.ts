/**
 * Request and response shapes for every endpoint. Clients validate replies at runtime with these,
 * so a backend change can never reach the UI as an unchecked shape.
 */

import { z } from 'zod';
import { EventSchema, MemorySchema, SettingsSchema, SpaceSchema } from './memory.schema';
import { UserSchema } from './auth.schema';

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

export const OkResponseSchema = z.object({ ok: z.literal(true) });
export const UserResponseSchema = z.object({ user: UserSchema });
/** Words from a voice note: transcribed, then tidied. */
export const VoiceTextResponseSchema = z.object({ text: z.string().max(20_000) });

/** GET /memories. Items are checked one by one by the client, so one bad record can't hide the rest. */
export const MemoryPageResponseSchema = z.object({
  memories: z.array(z.unknown()),
  /** Pass back as `cursor` for the next page; null on the last page. */
  nextCursor: z.string().nullable(),
});
export const MemoryResponseSchema = z.object({ memory: MemorySchema });
export const RestoreResponseSchema = z.object({ memory: MemorySchema.nullable() });
export const DeletedMemorySchema = z.object({ memory: MemorySchema, deletedAt: z.iso.datetime() });
export type DeletedMemory = z.infer<typeof DeletedMemorySchema>;
export const DeletedListResponseSchema = z.object({ deleted: z.array(DeletedMemorySchema) });

export const SpaceListResponseSchema = z.object({ spaces: z.array(SpaceSchema) });
export const EventListResponseSchema = z.object({ events: z.array(EventSchema) });
export const SettingsResponseSchema = z.object({ settings: SettingsSchema });

/** A photo key is `<photoId>:<thumb|original>`. */
export const PhotoKeySchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{1,100}:(thumb|original)$/, 'Expected <photoId>:<thumb|original>');
export const PhotoUploadResponseSchema = z.object({ key: z.string() });

/** Query of GET /memories. Pages stay small to keep each reply under Vercel's 4.5 MB cap. */
export const MemoryPageQuerySchema = z.object({
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(100),
});
