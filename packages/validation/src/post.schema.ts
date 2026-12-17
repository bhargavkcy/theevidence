/**
 * Runtime schema for a Post. Typed as z.ZodType<Post> so the schema and the core model can
 * never drift apart silently. Limits are generous for real use and stop abusive payloads.
 * Unknown keys (e.g. a forged `userId`) are stripped, never stored.
 */

import { z } from 'zod';
import { SECTION_IDS, type ImageRef, type Post } from '@evidence/core';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const ImageRefSchema: z.ZodType<ImageRef> = z.object({
  id: z.string().min(1).max(100),
  width: z.number().int().nonnegative().max(100_000),
  height: z.number().int().nonnegative().max(100_000),
  mime: z.string().max(100),
  name: z.string().max(500).optional(),
  size: z.number().int().nonnegative().optional(),
  undecoded: z.boolean().optional(),
});

export const PostSchema: z.ZodType<Post> = z.object({
  id: z.string().min(1).max(100),
  section: z.enum(SECTION_IDS),
  flair: z.string().max(100).nullable(),
  flairs: z.array(z.string().max(100)).max(20).optional(),
  title: z.string().max(500),
  body: z.string().max(20_000),
  images: z.array(ImageRefSchema).max(50),
  people: z.array(z.string().max(200)).max(50),
  metAt: z.string().max(500).optional(),
  status: z.enum(['present', 'memory', 'past']).optional(),
  occurredAt: z.string().regex(ISO_DATE, 'Use YYYY-MM-DD'),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  favorite: z.boolean(),
  resting: z.boolean(),
  sample: z.boolean().optional(),
  v: z.number().int().nonnegative().optional(),
});
