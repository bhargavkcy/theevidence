/**
 * The web side of the WebView bridge. Inside the Expo app, `window.ReactNativeWebView` exists
 * and messages go to native; in a normal browser every send is a no-op. Inbound messages are
 * validated by @evidence/bridge before any listener sees them.
 */

import {
  encodeToNative,
  parseNativeToWeb,
  type NativeToWebMessage,
  type OutgoingToNative,
} from '@evidence/bridge';

interface NativeWebView {
  postMessage(message: string): void;
}

function nativeView(): NativeWebView | null {
  if (typeof window === 'undefined' || !('ReactNativeWebView' in window)) return null;
  const candidate: unknown = Reflect.get(window, 'ReactNativeWebView');
  if (typeof candidate !== 'object' || candidate === null || !('postMessage' in candidate))
    return null;
  const post: unknown = candidate.postMessage;
  return typeof post === 'function'
    ? { postMessage: (m) => Reflect.apply(post, candidate, [m]) }
    : null;
}

/** True when this page is running inside the Expo app's WebView. */
export const isInNativeApp = (): boolean => nativeView() !== null;

export function sendToNative(message: OutgoingToNative): void {
  nativeView()?.postMessage(encodeToNative(message));
}

type Listener = (message: NativeToWebMessage) => void;
const listeners = new Set<Listener>();
let attached = false;

function onRawMessage(event: Event): void {
  if (!(event instanceof MessageEvent)) return;
  const parsed = parseNativeToWeb(event.data);
  if (!parsed.ok) return; // not ours, or malformed — ignore silently
  listeners.forEach((l) => l(parsed.message));
}

/** Subscribe to validated native → web messages. Returns an unsubscribe function. */
export function onNativeMessage(listener: Listener): () => void {
  if (!attached && typeof window !== 'undefined') {
    // react-native-webview delivers on `window` (iOS) and `document` (Android).
    window.addEventListener('message', onRawMessage);
    document.addEventListener('message', onRawMessage);
    attached = true;
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
