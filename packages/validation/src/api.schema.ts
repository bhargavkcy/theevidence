/**
 * Response envelopes for every endpoint. Clients validate responses at runtime with these,
 * so a backend change can never flow into the UI as an unchecked shape.
 */

import { z } from 'zod';
import { PostSchema } from './post.schema';
import { UserSchema } from './auth.schema';

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});
export type ApiErrorBody = z.infer<typeof ApiErrorSchema>;

export const UserResponseSchema = z.object({ user: UserSchema });
export const PostListResponseSchema = z.object({ posts: z.array(PostSchema) });
export const PostResponseSchema = z.object({ post: PostSchema });
export const RestoreResponseSchema = z.object({ post: PostSchema.nullable() });
export const OkResponseSchema = z.object({ ok: z.literal(true) });
export const MetaResponseSchema = z.object({ value: z.unknown() });
export const MediaUploadResponseSchema = z.object({ key: z.string() });
/** Words from a voice note: transcribed, then tidied. */
export const VoiceTextResponseSchema = z.object({ text: z.string().max(20_000) });

/** Body of PUT /meta/:key. The server caps its serialized size. */
export const MetaPutSchema = z.object({ value: z.unknown() });

/** A media key is `<imageId>:<variant>`, the scheme the client has always used. */
export const MediaKeySchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{1,100}:(thumb|original)$/, 'Expected <imageId>:<thumb|original>');
