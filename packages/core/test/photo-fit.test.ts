import { describe, expect, it } from 'vitest';
import { fitTries, fitWithin, localDay, localTime } from '../src';

describe('fitWithin', () => {
  it('never upscales', () => {
    expect(fitWithin(400, 300, 720, 2000)).toEqual({ width: 400, height: 300 });
  });
  it('keeps the aspect ratio when shrinking', () => {
    expect(fitWithin(4000, 3000, 2048, 2048)).toEqual({ width: 2048, height: 1536 });
    expect(fitWithin(1000, 5000, 720, 2000)).toEqual({ width: 400, height: 2000 });
  });
  it('survives a photo that reports no size', () => {
    expect(fitWithin(0, 0, 720, 2000)).toEqual({ width: 1, height: 1 });
  });
});

describe('making a big photo fit', () => {
  it('lowers quality first, then shrinks the long edge 15% a step, at 0.7', () => {
    const tries = [...fitTries(4000, 3000)];
    expect(tries.slice(0, 4)).toEqual([
      { quality: 0.9, width: 4000, height: 3000 },
      { quality: 0.8, width: 4000, height: 3000 },
      { quality: 0.7, width: 4000, height: 3000 },
      { quality: 0.7, width: 3400, height: 2550 },
    ]);
    expect(tries[4]).toEqual({ quality: 0.7, width: 2890, height: 2167 });
    expect([...fitTries(2048, 1536)][3]).toEqual({ quality: 0.7, width: 1741, height: 1306 });
  });
  it('never makes a photo larger, and stops before it gets tiny', () => {
    for (const [w, h] of [
      [4000, 3000],
      [2048, 1536],
    ] as const) {
      const tries = [...fitTries(w, h)];
      for (const [i, t] of tries.entries()) {
        expect(t.width).toBeLessThanOrEqual(w);
        if (i > 0) expect(t.width).toBeLessThanOrEqual(tries[i - 1]?.width ?? Infinity);
      }
      expect(Math.max(tries.at(-1)?.width ?? 0, tries.at(-1)?.height ?? 0)).toBeGreaterThanOrEqual(
        320,
      );
    }
    expect([...fitTries(300, 200)]).toHaveLength(3); // already small: quality only
  });
});

describe('local day and time', () => {
  it('formats local dates and times with padding', () => {
    expect(localDay(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(localTime(new Date(2026, 0, 5, 9, 3))).toBe('09:03');
  });
});
