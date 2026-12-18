/** Public surface of @evidence/core: the shared data model, and the reader for older saved data. */

export type {
  Memory,
  MemoryKind,
  Photo,
  PersonStatus,
  Space,
  MemoryEvent,
  Settings,
  Appearance,
} from './model/memory';
export {
  SCHEMA_VERSION,
  MEMORY_KINDS,
  PERSON_STATUSES,
  APPEARANCES,
  DEFAULT_SETTINGS,
  DEFAULT_SPACES,
  isSensitive,
  comesBack,
} from './model/memory';

export type { LegacyPost, LegacyLibrary, LegacyImage, LegacySection } from './legacy/legacy';
export {
  LEGACY_SECTIONS,
  isLegacyPost,
  fromLegacy,
  memoryFromLegacy,
  spacesFromLegacy,
  eventsFromLegacy,
} from './legacy/legacy';
