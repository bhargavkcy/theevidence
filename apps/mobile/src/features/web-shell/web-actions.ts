/**
 * What the native app does in response to each message from the web app. Pure: it maps a
 * validated message to an action and never touches React Native, so every branch is tested.
 */

import type { WebToNativeMessage } from '@evidence/bridge';
import type { TabKey } from '@evidence/config';

export type NativeAction =
  | { kind: 'webReady' }
  | { kind: 'openTab'; tab: TabKey }
  | { kind: 'requestNotifications' }
  | { kind: 'share'; message: string }
  | { kind: 'shareImage'; dataUrl: string; name: string; save: boolean }
  | { kind: 'signedOut' };

export function actionFor(message: WebToNativeMessage): NativeAction {
  switch (message.type) {
    case 'READY':
      return { kind: 'webReady' };
    case 'OPEN_SETTINGS':
    case 'OPEN_PROFILE':
      // Profile lives at the top of the native Settings screen.
      return { kind: 'openTab', tab: 'settings' };
    case 'OPEN_NATIVE_SCREEN':
      return { kind: 'openTab', tab: message.payload.screen === 'keep' ? 'keep' : 'settings' };
    case 'NAVIGATE_TO_TAB':
      return { kind: 'openTab', tab: message.payload.tab };
    case 'REQUEST_NOTIFICATION_PERMISSION':
      return { kind: 'requestNotifications' };
    case 'SHARE_CONTENT': {
      const { text, url } = message.payload;
      return { kind: 'share', message: url ? `${text}\n${url}` : text };
    }
    case 'SHARE_IMAGE': {
      const { dataUrl, name, action } = message.payload;
      return { kind: 'shareImage', dataUrl, name, save: action === 'save' };
    }
    case 'AUTH_REQUIRED':
      return { kind: 'signedOut' };
  }
}
