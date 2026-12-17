/**
 * Responsive breakpoints. One responsibility: the device-width boundaries. These are the values
 * the existing stylesheet actually uses — changing them would move the layout, so they are the
 * source of truth, not a generic 768/1024 template.
 *
 * The CSS is desktop-first: base rules are the desktop layout, then each tier narrows it.
 *   desktop        > 1180px   (three columns: sidebar · feed · right rail)
 *   laptop         <= 1180px  (right rail folds away)
 *   tablet         <= 860px   (sidebar becomes a slide-over menu)
 *   mobile         <= 560px   (single column, touch sizing)
 */

export const BREAKPOINTS = {
  laptopMax: 1180,
  tabletMax: 860,
  mobileMax: 560,
} as const;
