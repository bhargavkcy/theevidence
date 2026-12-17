/**
 * Typography tokens (DESIGN.md): Fraunces for display only (>= 22px), Figtree for body/UI/
 * labels, Caveat as a rare handwritten accent — never for UI.
 */

export const TYPOGRAPHY = {
  families: {
    display: "'Fraunces Variable', 'Fraunces', 'Iowan Old Style', Georgia, serif",
    ui: "'Figtree Variable', 'Figtree', -apple-system, 'Segoe UI', system-ui, sans-serif",
    hand: "'Caveat Variable', 'Caveat', 'Segoe Script', cursive",
  },
  /** px sizes; native screens use them as-is, web via rem. */
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    display: 36,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
  },
} as const;

export type TypographySize = keyof typeof TYPOGRAPHY.sizes;
