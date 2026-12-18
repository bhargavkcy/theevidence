/** Photo sizing shared by the web app and the native Post screen, so both upload the same way. */

/** Said when a photo is over the upload limit and can't be made smaller here. */
export const PHOTO_TOO_BIG = 'This photo is too big to add here. Try a JPG or a smaller photo.';

/** The grid thumbnail fits inside this box. */
export const THUMB_MAX = { width: 720, height: 2000 } as const;

/** Fit (w, h) inside (maxW, maxH), keeping the aspect ratio and never upscaling. */
export function fitWithin(
  w: number,
  h: number,
  maxW: number,
  maxH: number,
): { width: number; height: number } {
  if (!(w > 0) || !(h > 0)) return { width: 1, height: 1 };
  const scale = Math.min(1, maxW / w, maxH / h);
  return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) };
}

/**
 * The JPEG encodes to try, in order, until one fits: quality 0.9 down to 0.7 at full size, then
 * the long edge 15% smaller each step, at 0.7. Never larger than the photo; stops near 320px.
 */
export function* fitTries(width: number, height: number) {
  for (const quality of [0.9, 0.8, 0.7]) yield { quality, width, height };
  for (let s = 0.85; Math.max(width, height) * s >= 320; s *= 0.85)
    yield { quality: 0.7, width: Math.round(width * s), height: Math.round(height * s) };
}
