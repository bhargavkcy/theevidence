import { useSyncExternalStore } from 'react';
import { useMedia } from './useMedia';

export interface Settings {
  appearance: 'system' | 'light' | 'dark';
  /** 'Remember this?' and 'Hard day? Ask for proof' on Home, once she has chosen. Use `useRemember`. */
  remember: boolean | null;
  /** Pip on Home. Some people would rather not have a panda. */
  pip: boolean;
  /** The Spaces list in the sidebar is folded away. */
  spacesFolded: boolean;
  /** The whole sidebar is hidden (⌘\ or Ctrl+\). */
  sideHidden: boolean;
  onboarded: boolean;
  /** The examples were put in once, so removing them is final. Used only with no backend. */
  examples: boolean;
  /** Which set of examples is in, so an older set can be swapped for a newer one. */
  examplesSet: number;
  name: string;
  /** Lock the app behind a PIN (hashed, never stored in the clear). */
  lockHash: string | null;
  /** Discreet mode: neutral name + icon, so a shared phone shows nothing tender. */
  discreet: boolean;
  /** Epoch ms of the last export, for the gentle backup nudge. */
  lastBackup: number | null;
}

const KEY = 'evidence.settings.v2';
const OLD_KEY = 'evidence.settings.v1';
const DEFAULTS: Settings = {
  appearance: 'light',
  remember: null,
  pip: true,
  spacesFolded: false,
  sideHidden: false,
  onboarded: false,
  examples: false,
  examplesSet: 0,
  name: '',
  lockHash: null,
  discreet: false,
  lastBackup: null,
};

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const { moments, ...saved } = JSON.parse(raw);
      // Older saves kept every default, so an old "on" was never really chosen; an old "off" was.
      return { ...DEFAULTS, remember: moments === false ? false : null, ...saved };
    }
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const o = JSON.parse(old);
      return {
        ...DEFAULTS,
        name: o.name ?? '',
        onboarded: !!o.onboarded,
      };
    }
  } catch {
    /* storage blocked — defaults are fine */
  }
  return DEFAULTS;
}

let state = load();
const subs = new Set<() => void>();

export function setSettings(patch: Partial<Settings>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  subs.forEach((f) => f());
}

/**
 * Forget this device's preferences (name, PIN lock, appearance…). Called on sign-out so the
 * next person to use this browser or phone starts fresh and sees nothing of the last one.
 */
export function resetSettings() {
  state = DEFAULTS;
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(OLD_KEY);
  } catch {
    /* ignore */
  }
  subs.forEach((f) => f());
}

export const getSettings = () => state;

/** "Remember this?" is on by default on a computer and off on a phone, until she chooses. */
export function useRemember(): boolean {
  const { remember } = useSettings();
  const phone = useMedia('(max-width:900px)');
  return remember ?? !phone;
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => state,
  );
}

/** Salted SHA-256 of a PIN. Not Fort Knox, but keeps a casual snooper out. */
export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`evidence:${pin}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
