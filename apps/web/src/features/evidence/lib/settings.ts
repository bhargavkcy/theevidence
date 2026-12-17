import { useSyncExternalStore } from 'react';

export interface Settings {
  appearance: 'system' | 'light' | 'dark';
  pace: 5 | 7 | 9;
  breathe: boolean;
  /** Replay dims to night automatically after dark. */
  nightReplay: boolean;
  onboarded: boolean;
  name: string;
  heart: string;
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
  pace: 7,
  breathe: true,
  nightReplay: true,
  onboarded: false,
  name: '',
  heart: '#D9788A',
  lockHash: null,
  discreet: false,
  lastBackup: null,
};

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const o = JSON.parse(old);
      // v0.2 colours were loud; keep the person's choices, move them to the calm palette.
      return {
        ...DEFAULTS,
        name: o.name ?? '',
        onboarded: !!o.onboarded,
        pace: o.pace ?? 7,
        breathe: o.breathe ?? true,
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
