/** Public surface of @evidence/core: the shared data model, the reader for older saved data, and
 * the photo-sizing and local-date helpers both apps use. */

export type { Memory, Photo, VoiceNote, Space, MemoryEvent, Settings, Appearance } from './model/memory';
export {
  SCHEMA_VERSION,
  MEMORY_KINDS,
  PERSON_STATUSES,
  APPEARANCES,
  DEFAULT_SETTINGS,
  DEFAULT_SPACES,
  comesBack,
} from './model/memory';

export type { LegacyPost, LegacyLibrary, LegacySection } from './legacy/legacy';
export {
  LEGACY_SECTIONS,
  isLegacyPost,
  fromLegacy,
  memoryFromLegacy,
  spacesFromLegacy,
  eventsFromLegacy,
} from './legacy/legacy';

export { localDay, localTime } from './local-date';
export { PHOTO_TOO_BIG, THUMB_MAX, fitWithin, fitTries } from './photo-fit';
