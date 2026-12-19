import { describe, it, expect } from 'vitest';
import {
  MAX_IMAGE_BYTES,
  MAX_MESSAGE_BYTES,
  encodeToNative,
  encodeToWeb,
  isTrustedOrigin,
  originOf,
  parseNativeToWeb,
  parseWebToNative,
} from '../src/protocol';

describe('bridge protocol', () => {
  it('round-trips a native → web message', () => {
    const r = parseNativeToWeb(encodeToWeb({ type: 'NAVIGATE', payload: { route: 'search' } }));
    expect(r).toEqual({
      ok: true,
      message: {
        source: 'the-evidence',
        version: 1,
        type: 'NAVIGATE',
        payload: { route: 'search' },
      },
    });
  });

  it('round-trips a web → native message', () => {
    const r = parseWebToNative(
      encodeToNative({ type: 'APPEARANCE_CHANGED', payload: { appearance: 'dark' } }),
    );
    expect(r.ok && r.message.type).toBe('APPEARANCE_CHANGED');
  });

  it('rejects a message from another source', () => {
    const forged = JSON.stringify({ source: 'evil', version: 1, type: 'LOGOUT', payload: {} });
    expect(parseNativeToWeb(forged)).toEqual({ ok: false, reason: 'schema mismatch' });
  });

  it('rejects unknown event types and wrong-direction events', () => {
    expect(parseNativeToWeb(encodeToNative({ type: 'AUTH_REQUIRED', payload: {} })).ok).toBe(false);
    expect(parseWebToNative(encodeToWeb({ type: 'LOGOUT', payload: {} })).ok).toBe(false);
  });

  it('rejects extra payload keys (no smuggled tokens on empty events)', () => {
    const smuggled = JSON.stringify({
      source: 'the-evidence',
      version: 1,
      type: 'REFRESH_CONTENT',
      payload: { token: 'abc' },
    });
    expect(parseNativeToWeb(smuggled).ok).toBe(false);
  });

  it('rejects routes outside the allowed set (no auth pages, no arbitrary paths)', () => {
    const bad = JSON.stringify({
      source: 'the-evidence',
      version: 1,
      type: 'NAVIGATE',
      payload: { route: 'https://evil.example' },
    });
    expect(parseNativeToWeb(bad).ok).toBe(false);
  });

  it('rejects non-https share URLs', () => {
    const bad = JSON.stringify({
      source: 'the-evidence',
      version: 1,
      type: 'SHARE_CONTENT',
      payload: { text: 'hi', url: 'javascript:alert(1)' },
    });
    expect(parseWebToNative(bad).ok).toBe(false);
  });

  it('rejects non-strings, non-JSON and oversized input', () => {
    expect(parseWebToNative({ type: 'READY' })).toEqual({ ok: false, reason: 'not a string' });
    expect(parseWebToNative('{nope')).toEqual({ ok: false, reason: 'not JSON' });
    expect(parseWebToNative('x'.repeat(MAX_MESSAGE_BYTES + 1))).toEqual({
      ok: false,
      reason: 'too large',
    });
  });

  it('matches origins exactly', () => {
    const trusted = 'https://app.example.com';
    expect(isTrustedOrigin('https://app.example.com/search?q=1', trusted)).toBe(true);
    expect(isTrustedOrigin('http://app.example.com/', trusted)).toBe(false);
    expect(isTrustedOrigin('https://app.example.com.evil.io/', trusted)).toBe(false);
    expect(isTrustedOrigin('https://app.example.com:8443/', trusted)).toBe(false);
    expect(isTrustedOrigin('not a url', trusted)).toBe(false);
  });

  it('normalizes origins and rejects confusable URLs', () => {
    const trusted = 'https://app.example.com';
    expect(isTrustedOrigin('HTTPS://App.Example.com:443/x', trusted)).toBe(true);
    expect(isTrustedOrigin('https://app.example.com', trusted)).toBe(true);
    expect(isTrustedOrigin('https://app.example.com@evil.io/', trusted)).toBe(false);
    expect(isTrustedOrigin('https://evil.io\\@app.example.com/', trusted)).toBe(false);
    expect(isTrustedOrigin('javascript:alert(1)//https://app.example.com', trusted)).toBe(false);
    expect(originOf('http://localhost:3000/a')).toBe('http://localhost:3000');
    expect(originOf('http://192.168.1.20:80')).toBe('http://192.168.1.20');
    expect(originOf('ftp://x.io')).toBeNull();
  });

  describe('SHARE_IMAGE', () => {
    const msg = (payload: object) =>
      JSON.stringify({ source: 'the-evidence', version: 1, type: 'SHARE_IMAGE', payload });
    const jpeg = 'data:image/jpeg;base64,' + 'A'.repeat(100 * 1024);

    it('accepts a JPEG card larger than the normal cap', () => {
      const r = parseWebToNative(
        msg({ dataUrl: jpeg, name: 'Myraa 16 Dec 2026.jpg', action: 'share' }),
      );
      expect(r.ok).toBe(true);
    });

    it('rejects other image types, paths in the name and oversized cards', () => {
      const ok = { dataUrl: jpeg, name: 'Myraa.jpg', action: 'save' };
      expect(parseWebToNative(msg({ ...ok, dataUrl: 'data:text/html;base64,AAAA' })).ok).toBe(
        false,
      );
      expect(parseWebToNative(msg({ ...ok, name: '../x.jpg' })).ok).toBe(false);
      expect(parseWebToNative(msg({ ...ok, name: 'a/b.jpg' })).ok).toBe(false);
      const huge = 'data:image/jpeg;base64,' + 'A'.repeat(MAX_IMAGE_BYTES + 10);
      expect(parseWebToNative(msg({ ...ok, dataUrl: huge })).ok).toBe(false);
    });

    it('keeps the 16 KB cap for every other message', () => {
      const big = JSON.stringify({
        source: 'the-evidence',
        version: 1,
        type: 'SHARE_CONTENT',
        payload: { text: 'hi' },
        pad: 'x'.repeat(MAX_MESSAGE_BYTES),
      });
      expect(parseWebToNative(big)).toEqual({ ok: false, reason: 'too large' });
    });
  });
});
