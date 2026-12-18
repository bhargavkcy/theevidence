/**
 * Backend environment. One responsibility: read, validate and type every setting once at
 * boot. Missing credentials fail fast with a message naming the variable — the founder adds
 * real values to backend/.env later (see backend/.env.example).
 */

import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  /** TODO(credentials): your MongoDB connection string, e.g. from MongoDB Atlas. */
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required — add it to backend/.env'),
  MONGODB_DB: z.string().min(1).default('the_evidence'),
  /** TODO(credentials): a long random string. Generate: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))" */
  SESSION_SECRET: z
    .string()
    .min(32, 'SESSION_SECRET must be at least 32 characters — add it to backend/.env'),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().max(365).default(30),
  /** Comma-separated origins allowed to send mutating requests (the Next.js web origin). */
  WEB_ORIGINS: z
    .string()
    .default('http://localhost:3000')
    .transform((s) =>
      s
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean),
    ),
  /** Vercel Cron sends it as a Bearer token; without it the daily cleanup route always says 401. */
  CRON_SECRET: z.string().min(16, 'CRON_SECRET must be at least 16 characters').optional(),
  /** Optional. Voice notes are written by OpenAI's speech-to-text; without it, on the device. */
  OPENAI_API_KEY: z.string().min(1).optional(),
  STT_MODEL: z.string().min(1).default('gpt-4o-mini-transcribe'),
  /** Optional. Claude tidies the words; without it they are kept as heard. */
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
});

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Invalid backend environment:\n${lines.join('\n')}`);
  }
  return parsed.data;
}
