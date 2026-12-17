/**
 * Spacing and sizing tokens. One responsibility: the spacing scale, radii, and the minimum
 * touch target (PRD Q3: primary actions >= 44x44 CSS px).
 */

export const SPACING = {
  /** 4px base scale. */
  scale: {
    none: 0,
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  radius: {
    sm: 6,
    md: 12,
    lg: 20,
    pill: 999,
  },
  /** Minimum touch target in CSS px (accessibility requirement). */
  minTouchTarget: 44,
} as const;

export type SpacingToken = keyof typeof SPACING.scale;
