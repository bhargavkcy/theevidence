import type { Env } from '../config/env';
import type { Database } from '../database/mongo';
import type { AttemptLimits } from '../middleware/attempt-limit';

/** Everything a module needs, injected once so tests can swap the database. */
export interface AppDeps {
  env: Env;
  db: Database;
  /** Sign-in and upload caps; defaults apply when omitted (tests pass their own). */
  attemptLimits?: AttemptLimits;
}
