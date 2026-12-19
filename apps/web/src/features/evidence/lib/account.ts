import type { Settings } from '@evidence/core';
import { api } from '@/lib/api';
import { sendToNative } from '@/features/native-bridge/bridge';
import { setSettings } from './settings';

/** A setting that follows her account: used here at once, then saved. False if it wasn't saved. */
export async function saveSetting(patch: Partial<Settings>): Promise<boolean> {
  setSettings(patch);
  // In the phone app, the status bar and the strip under the notch follow.
  if (patch.appearance)
    sendToNative({ type: 'APPEARANCE_CHANGED', payload: { appearance: patch.appearance } });
  return (await api.settings.put(patch)).ok;
}
