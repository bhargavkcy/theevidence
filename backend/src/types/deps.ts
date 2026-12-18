import type { Env } from '../config/env';
import type { Database } from '../database/mongo';
import type { AttemptLimits } from '../middleware/attempt-limit';
import type { VoiceEngine } from '../modules/voice/voice.engine';

/** Everything a module needs, injected once so tests can swap the database. */
export interface AppDeps {
  env: Env;
  db: Database;
  /** Sign-in and upload caps; defaults apply when omitted (tests pass their own). */
  attemptLimits?: AttemptLimits;
  /** Voice notes to words; built from env when omitted, null when not set up (tests pass a fake). */
  voice?: VoiceEngine | null;
}
