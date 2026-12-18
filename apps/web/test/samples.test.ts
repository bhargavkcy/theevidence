import { describe, expect, it } from 'vitest';
import { DEFAULT_SPACES } from '@evidence/core';
import { EventSchema, MemorySchema } from '@evidence/validation';
import { SAMPLE_EVENTS, SAMPLES } from '@/features/evidence/lib/samples';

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
  it('are 100 different ones, each a valid schema-4 memory with a real day', () => {
    expect(SAMPLES).toHaveLength(100);
    expect(new Set(SAMPLES.map((s) => s.title || s.text)).size).toBe(100);
    for (const { img, ...s } of SAMPLES) {
      const m = {
        title: '',
        text: '',
        photos: img ? [{ ...PHOTO }] : [],
        tags: [],
        people: [],
        spaceId: null,
        eventId: null,
        time: null,
        saidBy: null,
        howWeMet: null,
        personStatus: null,
        isFavorite: false,
        isQuiet: false,
        isExample: true,
        ...s,
        id: 'x',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      };
      expect(MemorySchema.safeParse(m).success, s.text).toBe(true);
      expect(new Date(s.date).toISOString().slice(0, 10)).toBe(s.date);
      if (s.kind === 'photo') expect(img).toBeDefined();
      if (s.spaceId) expect(DEFAULT_SPACES.some((x) => x.id === s.spaceId)).toBe(true);
    }
  });

  it('sit inside the dates of their event', () => {
    for (const e of SAMPLE_EVENTS) expect(EventSchema.safeParse(e).success).toBe(true);
    for (const s of SAMPLES.filter((s) => s.eventId)) {
      const e = SAMPLE_EVENTS.find((e) => e.id === s.eventId);
      expect(e && s.date >= e.startDate && s.date <= (e.endDate ?? s.date), s.text).toBe(true);
    }
  });
});
