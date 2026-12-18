/**
 * Native renderings of the shared design tokens. The web fonts (Gambetta, Figtree) are not
 * bundled into the app yet, so native uses the closest system faces: a serif for display
 * text, the system sans for everything else.
 */

import { Platform } from 'react-native';
import { SPACING, TYPOGRAPHY } from '@evidence/config';

export const FONT = {
  display: Platform.select({ ios: 'Georgia', default: 'serif' }),
  ui: Platform.select({ ios: 'System', default: 'sans-serif' }),
} as const;

export const SIZE = TYPOGRAPHY.sizes;
export const SPACE = SPACING.scale;
export const RADIUS = SPACING.radius;
export const TOUCH = SPACING.minTouchTarget;
