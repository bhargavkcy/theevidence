import { describe, expect, it } from 'vitest';
import { EMPTY_LIBRARY } from '@/features/evidence/lib/library-schema';
import { SAMPLE_EVENTS, SAMPLES, withoutSamples } from '@/features/evidence/lib/samples';
import { flairOf } from '@/features/evidence/lib/sections';

describe('example memories', () => {
  it('are 100 different ones, each with a real day and a known flair', () => {
    expect(SAMPLES).toHaveLength(100);
    expect(new Set(SAMPLES.map((s) => s.title ?? s.body)).size).toBe(100);
    for (const s of SAMPLES) {
      expect(new Date(s.date).toISOString().slice(0, 10)).toBe(s.date);
      if (s.t) expect(s.t).toMatch(/^(night|([01]\d|2[0-3]):[0-5]\d)$/);
      if (s.flair) expect(flairOf(s.section, s.flair)).toBeDefined();
    }
  });

  it('sit inside the dates of their event', () => {
    for (const s of SAMPLES.filter((s) => s.ev)) {
      const e = SAMPLE_EVENTS.find((e) => e.id === `example-${s.ev}`);
      expect(e && s.date >= e.from && s.date <= (e.to ?? s.date), s.body).toBe(true);
    }
  });

  it('leave with their details, and keep hers', () => {
    const own = { id: 'own', name: 'Ooty', c: 'sky', from: '2026-01-01', to: null };
    const lib = {
      ...EMPTY_LIBRARY,
      events: [own, ...SAMPLE_EVENTS],
      extras: { ex: { t: '09:00' }, a: { e: 'own' }, b: { t: '10:00', e: 'example-goa' } },
    };
    expect(withoutSamples(lib, ['ex'])).toEqual({
      ...EMPTY_LIBRARY,
      events: [own],
      extras: { a: { e: 'own' }, b: { t: '10:00' } },
    });
  });
});
