/** Public surface of @evidence/core: the shared Post model and the privacy/replay rules. */

export type { Post, ImageRef, PostKind, SectionId, PersonStatus } from './model/post';
export { POST_SCHEMA_VERSION, SECTION_IDS, kindOf, flairsOf } from './model/post';
export { SECTION_META, SECTION_LIST } from './model/sections';
export type { SectionMeta } from './model/sections';
export { isSensitive, isEligibleForReplay, isVisibleInOrdinaryResults } from './model/visibility';
export type { EligibilityContext } from './model/visibility';

export { selectReplay, reconcileFrozenRun } from './replay/selection';
export type { Selection, SelectionInput, EligibilityResolver } from './replay/selection';
