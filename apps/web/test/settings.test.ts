import { afterEach, describe, expect, it, vi } from 'vitest';

/** settings.ts reads storage once when it loads, so each case loads a fresh copy. */
async function loadWith(saved: object | null) {
  const store = new Map<string, string>();
  if (saved) store.set('evidence.settings.v2', JSON.stringify(saved));
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
  vi.resetModules();
  return (await import('@/features/evidence/lib/settings')).getSettings();
}

afterEach(() => vi.unstubAllGlobals());

describe('"Remember this?" setting', () => {
  it('is unchosen at first, so each device uses its own default', async () => {
    expect((await loadWith(null)).remember).toBeNull();
  });
  it('treats an old saved "on" as never chosen, since every default used to be saved', async () => {
    expect((await loadWith({ moments: true, name: 'A' })).remember).toBeNull();
  });
  it('keeps an old saved "off", which she must have chosen', async () => {
    expect((await loadWith({ moments: false })).remember).toBe(false);
  });
  it('keeps a new choice either way', async () => {
    expect((await loadWith({ remember: true })).remember).toBe(true);
    expect((await loadWith({ remember: false })).remember).toBe(false);
  });
});

describe('settings pages in the address', () => {
  it('reads the page after #settings/, and nothing else', async () => {
    await loadWith(null);
    const { settingsSubOf } = await import('@/features/evidence/lib/settings');
    expect(settingsSubOf('#settings/profile')).toBe('profile');
    expect(settingsSubOf('#settings/bin')).toBe('bin');
    expect(settingsSubOf('#settings')).toBeNull();
    expect(settingsSubOf('#settings/toString')).toBeNull();
    expect(settingsSubOf('#settings/nope')).toBeNull();
  });
});
