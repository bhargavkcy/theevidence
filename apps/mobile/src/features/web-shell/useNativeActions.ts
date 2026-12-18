/**
 * Carries out the NativeActions the web app asks for. Every action is something the person
 * started in the page (a tap), and none of them hands data to a third party on its own:
 * sharing opens the system sheet and the person picks the destination.
 */

import { useCallback } from 'react';
import { Alert, Share } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import * as Notifications from 'expo-notifications';
import { useSession } from '@/features/session/SessionProvider';
import { useAppearance } from '@/theme/AppearanceProvider';
import type { NativeAction } from './web-actions';
import { useWebShell } from './WebShellProvider';

/** Writes the share card to the cache, then opens the share sheet or saves it to Photos. */
async function shareImage(dataUrl: string, name: string, save: boolean): Promise<void> {
  const file = new File(Paths.cache, name);
  try {
    file.create({ overwrite: true });
    await file.write(dataUrl.slice(dataUrl.indexOf(',') + 1), { encoding: 'base64' });
    if (save) {
      const { granted } = await MediaLibrary.requestPermissionsAsync(true);
      if (!granted) {
        Alert.alert('Mira can’t save to Photos. You can allow it in Settings.');
        return;
      }
      await MediaLibrary.Asset.create(file.uri);
      Alert.alert('Saved to Photos.');
    } else {
      await Sharing.shareAsync(file.uri, { mimeType: 'image/jpeg', UTI: 'public.jpeg' });
    }
  } catch {
    Alert.alert(
      save ? 'Couldn’t save just now. Try again.' : 'Couldn’t share just now. Try again.',
    );
  }
}

export function useNativeActions(): (action: NativeAction) => void {
  const shell = useWebShell();
  const { state, sessionEnded } = useSession();
  const { appearance, setAppearance } = useAppearance();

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
        case 'appearance':
          // Chosen in the page's Settings; only a real change is saved.
          if (action.appearance !== appearance) setAppearance(action.appearance);
          return;
        case 'requestNotifications':
          void Notifications.requestPermissionsAsync();
          return;
        case 'share':
          void Share.share({ message: action.message });
          return;
        case 'shareImage':
          void shareImage(action.dataUrl, action.name, action.save);
          return;
        case 'signedOut':
          sessionEnded();
          return;
      }
    },
    [shell, appearance, setAppearance, state, sessionEnded],
  );
}
