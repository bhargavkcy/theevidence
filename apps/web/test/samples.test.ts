import { describe, expect, it } from 'vitest';
import { DEFAULT_SPACES } from '@evidence/core';
import { EventSchema, MemorySchema, SpaceSchema } from '@evidence/validation';
import {
  SAMPLE_EVENTS,
  SAMPLE_SPACES,
  SAMPLES,
  toNew,
  withSampleSpaces,
} from '@/features/evidence/lib/samples';

const PHOTO = {
  id: 'p',
  width: 1,
  height: 1,
  type: 'image/png',
  fileName: null,
  sizeBytes: null,
  hasPreview: true,
};

describe('example memories', () => {
  it('are 50 different ones from one month, each a valid schema-4 memory', () => {
    expect(SAMPLES).toHaveLength(50);
    expect(new Set(SAMPLES.map((s) => s.title ?? s.body)).size).toBe(50);
    const places = withSampleSpaces([...DEFAULT_SPACES]);
    for (const s of SAMPLES) {
      const m = {
        ...toNew(s, 'x'),
        photos: s.img ? [{ ...PHOTO }] : [],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      };
      expect(MemorySchema.safeParse(m).success, s.body).toBe(true);
      expect(new Date(s.date).toISOString().slice(0, 10)).toBe(s.date);
      expect(s.date >= '2026-11-19' && s.date <= '2026-12-18', s.body).toBe(true);
      expect(
        places.some((x) => x.id === m.spaceId),
        s.body,
      ).toBe(true);
      if (m.kind === 'quote') expect(m.saidBy, s.body).toBeTruthy();
    }
  });

  it('sit inside the dates of their event', () => {
    for (const e of SAMPLE_EVENTS) expect(EventSchema.safeParse(e).success).toBe(true);
    for (const s of SAMPLES.filter((s) => s.ev)) {
      const m = toNew(s, 'x');
      const e = SAMPLE_EVENTS.find((e) => e.id === m.eventId);
      expect(e && s.date >= e.startDate && s.date <= (e.endDate ?? s.date), s.body).toBe(true);
    }
  });

  it('give a first visit their five spaces, and keep spaces she made', () => {
    const first = withSampleSpaces([...DEFAULT_SPACES]);
    expect(first.map((x) => x.name)).toEqual([
      'Isha & Kabir',
      'From my kitchen',
      'Kind words',
      'Giving back',
      'I got through it',
    ]);
    for (const x of first) expect(SpaceSchema.safeParse(x).success).toBe(true);
    const mine = { id: 'mine', name: 'Garden', color: 'moss', order: 0 };
    const kept = withSampleSpaces([mine, ...SAMPLE_SPACES]);
    expect(kept.map((x) => x.id)).toEqual(['mine', ...SAMPLE_SPACES.map((x) => x.id)]);
  });
});
