'use client';

/**
 * Loads the Evidence app in the browser only (ARCHITECTURE D2): it shows private, per-user
 * data, so server-rendering it adds nothing, and its modules touch browser APIs on import.
 */

import dynamic from 'next/dynamic';
import type { ShellOverlay } from '@evidence/config';

const EvidenceApp = dynamic(() => import('./EvidenceApp'), { ssr: false, loading: () => null });

export function ShellLoader({ overlay }: { overlay: ShellOverlay | null }) {
  return <EvidenceApp overlay={overlay} />;
}
