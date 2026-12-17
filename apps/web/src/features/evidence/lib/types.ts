/**
 * The Post model is defined once, in @evidence/core, and shared with the backend and the
 * mobile app. This module re-exports it so the UI's existing imports keep working.
 */

export type { Post, ImageRef, PostKind, SectionId, PersonStatus } from '@evidence/core';
export { kindOf, flairsOf } from '@evidence/core';
