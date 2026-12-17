import { describe, expect, it } from 'vitest';
import { parseWebOrigin } from '@/config/web-origin';

describe('parseWebOrigin', () => {
  it('explains a missing value', () => {
    const r = parseWebOrigin(undefined, true);
    expect(r.ok).toBe(false);
    expect(r.ok ? '' : r.problem).toMatch(/EXPO_PUBLIC_WEB_ORIGIN is not set/);
    expect(parseWebOrigin('   ', true).ok).toBe(false);
  });

  it('accepts an origin and drops a trailing slash', () => {
    expect(parseWebOrigin('https://app.example.com/', false)).toEqual({
      ok: true,
      origin: 'https://app.example.com',
    });
    expect(parseWebOrigin('http://192.168.1.20:3000', true)).toEqual({
      ok: true,
      origin: 'http://192.168.1.20:3000',
    });
  });

  it('refuses paths, other schemes and userinfo', () => {
    expect(parseWebOrigin('https://app.example.com/app', true).ok).toBe(false);
    expect(parseWebOrigin('ftp://app.example.com', true).ok).toBe(false);
    expect(parseWebOrigin('https://me@app.example.com', true).ok).toBe(false);
  });

  it('requires https outside development', () => {
    expect(parseWebOrigin('http://app.example.com', false).ok).toBe(false);
    expect(parseWebOrigin('http://app.example.com', true).ok).toBe(true);
  });
});
