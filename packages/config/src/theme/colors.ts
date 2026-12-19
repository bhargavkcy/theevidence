/**
 * Paper & Ink colour tokens — the same values as the web stylesheet's :root variables
 * (apps/web/src/styles/index.css), so native screens and web pages match exactly.
 * Myraa's palette: neutral paper (60%), Dark Slate Gray and Raisin Black (30%), Deep Saffron (10%).
 *
 * Contrast is a release requirement (PRD Q2). `ink3` is for labels only (~4.0:1 on bg).
 */

export const COLORS = {
  light: {
    canvas: '#f7f6f2',
    bg: '#fffefb',
    bgSoft: '#faf9f6',
    bgSunk: '#efeee9',
    ink: '#272626', // Raisin Black
    ink2: '#4c5150',
    ink3: '#5f6766',
    line: '#e4e3dd',
    line2: '#cfcec7',
    primary: '#2a4954', // Dark Slate Gray
    onPrimary: '#ffffff',
    heart: '#ff9933', // Deep Saffron
    danger: '#b3402a',
  },
  dark: {
    canvas: '#0e181c',
    bg: '#15232a',
    bgSoft: '#182a31',
    bgSunk: '#1c2d34',
    ink: '#eef0ee',
    ink2: '#b4c2c5',
    ink3: '#8da0a5',
    line: 'rgba(230, 245, 250, 0.08)',
    line2: 'rgba(230, 245, 250, 0.14)',
    primary: '#62a8cb', // Blue-Gray
    onPrimary: '#0c1a20',
    heart: '#ffa552',
    danger: '#f39a85',
  },
} as const;

export type ColorScheme = keyof typeof COLORS;
export type ColorToken = keyof typeof COLORS.light;
export type Palette = Record<ColorToken, string>;
