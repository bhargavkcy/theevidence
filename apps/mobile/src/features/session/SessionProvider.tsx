/**
 * Who is signed in. The session itself is an httpOnly cookie the app never reads; this
 * provider only asks the server "who am I?" and tracks the answer.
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
import type { User } from '@evidence/validation';
import { api, onSessionExpired } from '@/lib/api';

export type SessionState =
  | { status: 'checking' }
  | { status: 'signedOut' }
  | { status: 'signedIn'; user: User }
  /** The server could not be reached on launch; the person can retry. */
  | { status: 'offline'; message: string };

interface SessionApi {
  state: SessionState;
  signedIn: (user: User) => void;
  /**
   * Ends the session on the server. Returns false (and stays signed in) when the server could
   * not be reached: on a shared phone, looking signed out while the cookie survives is worse.
   * `beforeSignedOut` runs once the server confirmed, while the signed-in screens still exist.
   */
  signOut: (beforeSignedOut?: () => void) => Promise<boolean>;
  /** The session already ended elsewhere (expired, or the web app was told so): no API call. */
  sessionEnded: () => void;
  retry: () => void;
}

const SessionContext = createContext<SessionApi | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'checking' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    void api.auth.me().then((result) => {
      if (!live) return;
      if (result.ok) setState({ status: 'signedIn', user: result.data });
      else if (result.status === 0) setState({ status: 'offline', message: result.message });
      else setState({ status: 'signedOut' });
    });
    return () => {
      live = false;
    };
  }, [attempt]);

  useEffect(() => onSessionExpired(() => setState({ status: 'signedOut' })), []);

  const signedIn = useCallback((user: User) => setState({ status: 'signedIn', user }), []);

  const signOut = useCallback(async (beforeSignedOut?: () => void) => {
    const result = await api.auth.logout();
    if (!result.ok) return false;
    beforeSignedOut?.();
    setState({ status: 'signedOut' });
    return true;
  }, []);

  const sessionEnded = useCallback(() => setState({ status: 'signedOut' }), []);

  const retry = useCallback(() => {
    setState({ status: 'checking' });
    setAttempt((n) => n + 1);
  }, []);

  const value = useMemo(
    () => ({ state, signedIn, signOut, sessionEnded, retry }),
    [state, signedIn, signOut, sessionEnded, retry],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionApi {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
}

/**
 * The signed-in user, or null for the moment between signing out and the signed-in screens
 * unmounting (they must render nothing personal then, not crash).
 */
export function useUser(): User | null {
  const { state } = useSession();
  return state.status === 'signedIn' ? state.user : null;
}
