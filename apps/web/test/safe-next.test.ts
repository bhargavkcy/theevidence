import { describe, expect, it } from 'vitest';
import { safeNext } from '@/features/auth/lib/safe-next';

describe('safeNext', () => {
  it('keeps paths on this site', () => {
    expect(safeNext('/search?q=dog#top')).toBe('/search?q=dog#top');
    expect(safeNext('/settings')).toBe('/settings');
  });

  it('refuses anything that leaves the site', () => {
    for (const raw of [
      'https://evil.example',
      '//evil.example',
      '/\\evil.example',
      '/\t/evil.example', // browsers drop the tab and read //evil.example
      '/\n/evil.example',
      'javascript:alert(1)',
    ]) {
      expect(safeNext(raw)).toBe('/');
    }
  });

  it('never sends a signed-in person back to an auth page', () => {
    expect(safeNext('/login?next=/x')).toBe('/');
    expect(safeNext(null)).toBe('/');
  });
});
