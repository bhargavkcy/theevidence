import { describe, expect, it } from 'vitest';
import { EMPTY_LIBRARY } from '@/features/evidence/lib/library-schema';
import {
  SAMPLE_EVENTS,
  SAMPLE_SPACES,
  SAMPLES,
  withoutSamples,
} from '@/features/evidence/lib/samples';
import { flairOf } from '@/features/evidence/lib/sections';

describe('example memories', () => {
  it('are 50 different ones from one month, each with a real day and a known flair', () => {
    expect(SAMPLES).toHaveLength(50);
    expect(new Set(SAMPLES.map((s) => s.title ?? s.body)).size).toBe(50);
    for (const s of SAMPLES) {
      expect(new Date(s.date).toISOString().slice(0, 10)).toBe(s.date);
      expect(s.date >= '2026-11-19' && s.date <= '2026-12-18', s.body).toBe(true);
      if (s.t) expect(s.t).toMatch(/^(night|([01]\d|2[0-3]):[0-5]\d)$/);
      if (s.flair) expect(flairOf(s.section, s.flair)).toBeDefined();
      if (s.space) expect(SAMPLE_SPACES.some((x) => x.id === `example-${s.space}`)).toBe(true);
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
      extras: {
        ex: { t: '09:00' },
        a: { e: 'own' },
        b: { t: '10:00', e: 'example-release' },
        c: { s: 'example-kids' },
      },
    };
    expect(withoutSamples(lib, ['ex'])).toEqual({
      ...EMPTY_LIBRARY,
      events: [own],
      extras: { a: { e: 'own' }, b: { t: '10:00' }, c: {} },
    });
  });

  it('give a first visit back its usual spaces, and keep spaces she made', () => {
    const first = [
      ...SAMPLE_SPACES,
      { id: 'kind', name: 'Kind Words', c: 'kw' },
      { id: 'through', name: 'I Got Through It', c: 'stone' },
    ];
    expect(withoutSamples({ ...EMPTY_LIBRARY, spaces: first }, []).spaces).toEqual([]);
    const mine = { id: 'mine', name: 'Garden', c: 'moss' };
    expect(
      withoutSamples({ ...EMPTY_LIBRARY, spaces: [mine, ...SAMPLE_SPACES] }, []).spaces,
    ).toEqual([mine]);
  });
});
