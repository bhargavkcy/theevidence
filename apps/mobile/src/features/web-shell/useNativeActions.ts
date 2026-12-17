/**
 * Carries out the NativeActions the web app asks for. Every action is something the person
 * started in the page (a tap), and none of them hands data to a third party on its own:
 * sharing opens the system sheet and the person picks the destination.
 */

import { useCallback } from 'react';
import { Share } from 'react-native';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import type { TabKey } from '@evidence/config';
import { useSession } from '@/features/session/SessionProvider';
import { useAppearance } from '@/theme/AppearanceProvider';
import type { NativeAction } from './web-actions';
import { useWebShell } from './WebShellProvider';

export const TAB_HREF = {
  home: '/',
  search: '/',
  keep: '/keep',
  settings: '/settings',
} as const satisfies Record<TabKey, string>;

export function useNativeActions(): (action: NativeAction) => void {
  const shell = useWebShell();
  const { state, sessionEnded } = useSession();
  const { appearance } = useAppearance();

  const openTab = useCallback(
    (tab: TabKey) => {
      // Search is a view of the web app, not a separate screen: show it in place.
      if (tab === 'search') shell.send({ type: 'NAVIGATE', payload: { route: 'search' } });
      router.navigate(TAB_HREF[tab]);
    },
    [shell],
  );

  return useCallback(
    (action: NativeAction) => {
      switch (action.kind) {
        case 'webReady':
          shell.pageReady();
          // A freshly loaded page knows nothing yet: tell it who is here and how it should look.
          shell.send({ type: 'THEME_CHANGED', payload: { appearance } });
          if (state.status === 'signedIn') {
            shell.send({
              type: 'USER_AUTHENTICATED',
              payload: { displayName: state.user.displayName },
            });
          }
          return;
        case 'openTab':
          openTab(action.tab);
          return;
        case 'requestNotifications':
          void Notifications.requestPermissionsAsync();
          return;
        case 'share':
          void Share.share({ message: action.message });
          return;
        case 'signedOut':
          sessionEnded();
          return;
      }
    },
    [shell, appearance, state, openTab, sessionEnded],
  );
}
