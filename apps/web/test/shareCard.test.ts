import { describe, expect, it } from 'vitest';
import { fitWords, shareName, wrapLines } from '@/features/evidence/lib/shareCard';
import type { Mem } from '@/features/evidence/lib/memory';

// Every character is 10px wide at 20px, scaling with the size: easy to reason about.
const measure = (s: string, px = 20) => s.length * (px / 2);

describe('wrapLines', () => {
  it('breaks only at spaces and keeps each line within the width', () => {
    const lines = wrapLines((s) => measure(s), 'the one good candle and antakshari', 120);
    expect(lines.join(' ')).toBe('the one good candle and antakshari');
    for (const l of lines) expect(measure(l)).toBeLessThanOrEqual(120);
  });
  it('keeps a word longer than the width whole, on its own line', () => {
    expect(wrapLines((s) => measure(s), 'a supercalifragilistic day', 100)).toEqual([
      'a',
      'supercalifragilistic',
      'day',
    ]);
  });
});

describe('fitWords', () => {
  const sizes = [40, 30, 20];
  it('picks the largest size whose lines fit', () => {
    const r = fitWords(measure, 'one two three four', 180, () => 2, sizes);
    expect(r.px).toBe(30);
    expect(r.lines.join(' ')).toBe('one two three four');
  });
  it('cuts with an ellipsis only past the smallest size', () => {
    const r = fitWords(measure, 'one two three four five six seven eight', 100, () => 2, sizes);
    expect(r.px).toBe(20);
    expect(r.lines).toHaveLength(2);
    expect(r.lines[1]?.endsWith('…')).toBe(true);
    expect(measure(r.lines[1] ?? '', 20)).toBeLessThanOrEqual(100);
  });
});

describe('shareName', () => {
  it('names the file after the day', () => {
    expect(shareName({ when: new Date(2026, 11, 16, 18, 12) } as Mem)).toBe(
      'Myraa 16 Dec 2026.jpg',
    );
  });
});
