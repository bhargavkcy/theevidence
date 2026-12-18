import { describe, it, expect } from 'vitest';
import {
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
      encodeToNative({ type: 'OPEN_NATIVE_SCREEN', payload: { screen: 'post' } }),
    );
    expect(r.ok && r.message.type).toBe('OPEN_NATIVE_SCREEN');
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
});
