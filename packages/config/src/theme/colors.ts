/**
 * Paper & Ink colour tokens — the same values as the web stylesheet's :root variables
 * (apps/web/src/styles/base.css), so native screens and web pages match exactly.
 * Colour appears only at small sizes; surfaces are cream and warm white, text is warm ink.
 *
 * Contrast is a release requirement (PRD Q2). `ink3` is for labels only (~4.0:1 on bg).
 */

export const COLORS = {
  light: {
    canvas: '#f6f3ec',
    bg: '#fffdfa',
    bgSoft: '#faf7f1',
    bgSunk: '#f0ebe1',
    ink: '#211d18',
    ink2: '#5c564d',
    ink3: '#857e72',
    line: '#ebe5da',
    line2: '#dcd4c6',
    primary: '#211d18',
    onPrimary: '#fffdfa',
    heart: '#d9788a',
    danger: '#b4483c',
  },
  dark: {
    canvas: '#141311',
    bg: '#1b1a17',
    bgSoft: '#201f1b',
    bgSunk: '#262420',
    ink: '#f1ede6',
    ink2: '#aaa49a',
    ink3: '#747068',
    line: 'rgba(255, 250, 240, 0.07)',
    line2: 'rgba(255, 250, 240, 0.12)',
    primary: '#f1ede6',
    onPrimary: '#1c1b19',
    heart: '#d9788a',
    danger: '#d4685c',
  },
} as const;

export type ColorScheme = keyof typeof COLORS;
export type ColorToken = keyof typeof COLORS.light;
export type Palette = Record<ColorToken, string>;
