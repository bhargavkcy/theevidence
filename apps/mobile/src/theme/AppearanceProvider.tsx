/**
 * Light/dark appearance for native screens, kept in step with the web view.
 *
 * The person's choice ('system' | 'light' | 'dark') is stored on their account (meta key
 * `appearance`) so it follows them across devices, and is pushed to the web view with
 * THEME_CHANGED so both halves of the app always match.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import { AppearanceSchema, type Appearance } from '@evidence/bridge';
import { COLORS, type ColorScheme, type Palette } from '@evidence/config';
import { api } from '@/lib/api';

const META_KEY = 'appearance';

interface AppearanceApi {
  appearance: Appearance;
  scheme: ColorScheme;
  palette: Palette;
  setAppearance: (next: Appearance) => void;
}

const AppearanceContext = createContext<AppearanceApi | null>(null);

export function AppearanceProvider({
  signedIn,
  children,
}: {
  signedIn: boolean;
  children: ReactNode;
}) {
  const system = useColorScheme();
  const [appearance, setLocal] = useState<Appearance>('system');

  // Load the saved choice once the person is signed in (the API needs a session).
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    void api.meta.get(META_KEY).then((result) => {
      if (!live || !result.ok) return;
      const saved = AppearanceSchema.safeParse(result.data);
      if (saved.success) setLocal(saved.data);
    });
    return () => {
      live = false;
    };
  }, [signedIn]);

  const setAppearance = useCallback((next: Appearance) => {
    setLocal(next);
    // Best effort: the choice still applies on this device if saving fails.
    void api.meta.put(META_KEY, next);
  }, []);

  const value = useMemo<AppearanceApi>(() => {
    const scheme: ColorScheme =
      appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
    return { appearance, scheme, palette: COLORS[scheme], setAppearance };
  }, [appearance, system, setAppearance]);

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance(): AppearanceApi {
  const ctx = useContext(AppearanceContext);
  if (!ctx) throw new Error('useAppearance must be used inside <AppearanceProvider>');
  return ctx;
}
