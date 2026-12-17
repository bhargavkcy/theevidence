import { describe, expect, it } from 'vitest';
import { encodeToNative, parseWebToNative, type OutgoingToNative } from '@evidence/bridge';
import { decideNavigation } from '@/features/web-shell/navigation-policy';
import { actionFor } from '@/features/web-shell/web-actions';

/** Round-trip through the real codec, exactly as a message from the page would arrive. */
function fromPage(message: OutgoingToNative) {
  const parsed = parseWebToNative(encodeToNative(message));
  if (!parsed.ok) throw new Error(parsed.reason);
  return parsed.message;
}

describe('actionFor', () => {
  it('maps every web request to a native action', () => {
    expect(actionFor(fromPage({ type: 'READY', payload: {} }))).toEqual({ kind: 'webReady' });
    expect(actionFor(fromPage({ type: 'OPEN_SETTINGS', payload: {} }))).toEqual({
      kind: 'openTab',
      tab: 'settings',
    });
    expect(actionFor(fromPage({ type: 'OPEN_PROFILE', payload: {} }))).toEqual({
      kind: 'openTab',
      tab: 'settings',
    });
    expect(
      actionFor(fromPage({ type: 'OPEN_NATIVE_SCREEN', payload: { screen: 'keep' } })),
    ).toEqual({
      kind: 'openTab',
      tab: 'keep',
    });
    expect(actionFor(fromPage({ type: 'NAVIGATE_TO_TAB', payload: { tab: 'search' } }))).toEqual({
      kind: 'openTab',
      tab: 'search',
    });
    expect(actionFor(fromPage({ type: 'REQUEST_NOTIFICATION_PERMISSION', payload: {} }))).toEqual({
      kind: 'requestNotifications',
    });
    expect(actionFor(fromPage({ type: 'AUTH_REQUIRED', payload: {} }))).toEqual({
      kind: 'signedOut',
    });
  });

  it('builds the share text from text and an optional https link', () => {
    expect(actionFor(fromPage({ type: 'SHARE_CONTENT', payload: { text: 'hi' } }))).toEqual({
      kind: 'share',
      message: 'hi',
    });
    expect(
      actionFor(
        fromPage({ type: 'SHARE_CONTENT', payload: { text: 'hi', url: 'https://example.com/x' } }),
      ),
    ).toEqual({ kind: 'share', message: 'hi\nhttps://example.com/x' });
  });
});

describe('decideNavigation', () => {
  const origin = 'https://app.example.com';

  it('loads only the app origin in place', () => {
    expect(decideNavigation('https://app.example.com/search', origin)).toBe('load');
    expect(decideNavigation('https://app.example.com.evil.io/', origin)).toBe('openExternally');
    expect(decideNavigation('https://app.example.com@evil.io/', origin)).toBe('openExternally');
  });

  it('sends ordinary outside links to the system', () => {
    expect(decideNavigation('https://www.samaritans.org/', origin)).toBe('openExternally');
    expect(decideNavigation('tel:116123', origin)).toBe('openExternally');
    expect(decideNavigation('mailto:a@b.c', origin)).toBe('openExternally');
  });

  it('refuses dangerous or local schemes', () => {
    for (const url of [
      'javascript:alert(1)',
      'file:///etc/passwd',
      'data:text/html,x',
      'blob:https://x/1',
      'intent://x',
      'http://evil.io',
    ]) {
      expect(decideNavigation(url, origin)).toBe('refuse');
    }
  });
});
