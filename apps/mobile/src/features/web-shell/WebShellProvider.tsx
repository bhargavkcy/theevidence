/**
 * The one channel from native screens to the web view. Native code calls `send(...)` at any
 * time; messages wait in a queue until the web app says READY (a fresh page would miss them),
 * then are delivered in order. If the page reloads, delivery pauses again until the next READY.
 */

import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from 'react';
import { encodeToWeb, type OutgoingToWeb } from '@evidence/bridge';

/** Delivers an encoded message into the page (WebView.postMessage). */
type Deliver = (encoded: string) => void;

interface WebShellApi {
  /** Send a message to the web app now, or as soon as it is ready. */
  send: (message: OutgoingToWeb) => void;
  /** Called by the WebView host: attach (or detach, with null) the delivery function. */
  attach: (deliver: Deliver | null) => void;
  /** Called by the WebView host when the page starts loading (it is not ready yet). */
  pageLoading: () => void;
  /** Called by the WebView host when the page reports READY. */
  pageReady: () => void;
}

const WebShellContext = createContext<WebShellApi | null>(null);

/** Never let an unloaded page pile up an unbounded backlog. */
const MAX_QUEUED = 20;

export function WebShellProvider({ children }: { children: ReactNode }) {
  const deliver = useRef<Deliver | null>(null);
  const ready = useRef(false);
  const queue = useRef<string[]>([]);

  const flush = useCallback(() => {
    const target = deliver.current;
    if (!target || !ready.current) return;
    const pending = queue.current;
    queue.current = [];
    pending.forEach((encoded) => target(encoded));
  }, []);

  const send = useCallback(
    (message: OutgoingToWeb) => {
      queue.current = [...queue.current, encodeToWeb(message)].slice(-MAX_QUEUED);
      flush();
    },
    [flush],
  );

  const attach = useCallback((next: Deliver | null) => {
    deliver.current = next;
    if (next) return;
    // The page is gone: anything still queued was for it, never for the next account's page.
    ready.current = false;
    queue.current = [];
  }, []);

  const pageLoading = useCallback(() => {
    ready.current = false;
  }, []);

  const pageReady = useCallback(() => {
    ready.current = true;
    flush();
  }, [flush]);

  const value = useMemo(
    () => ({ send, attach, pageLoading, pageReady }),
    [send, attach, pageLoading, pageReady],
  );
  return <WebShellContext.Provider value={value}>{children}</WebShellContext.Provider>;
}

export function useWebShell(): WebShellApi {
  const ctx = useContext(WebShellContext);
  if (!ctx) throw new Error('useWebShell must be used inside <WebShellProvider>');
  return ctx;
}
