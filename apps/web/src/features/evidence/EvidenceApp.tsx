'use client';

/**
 * Client root of the Evidence experience (formerly web/src/main.tsx). Loaded only in the
 * browser — see ShellLoader — because its modules read localStorage and window on import.
 */

import { useEffect } from 'react';
import type { ShellOverlay } from '@evidence/config';
import App from './App';
import { StoreProvider } from './lib/store';

export default function EvidenceApp({ overlay }: { overlay: ShellOverlay | null }) {
  // Service worker: "Add to Home Screen" + the Android share target. HTTPS only.
  useEffect(() => {
    if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
  }, []);

  return (
    <StoreProvider>
      <App initialOverlay={overlay} />
    </StoreProvider>
  );
}
