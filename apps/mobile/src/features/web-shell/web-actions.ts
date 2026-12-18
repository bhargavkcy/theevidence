/**
 * What the native app does in response to each message from the web app. Pure: it maps a
 * validated message to an action and never touches React Native, so every branch is tested.
 */

import type { Appearance, WebToNativeMessage } from '@evidence/bridge';

export type NativeAction =
  | { kind: 'webReady' }
  | { kind: 'appearance'; appearance: Appearance }
  | { kind: 'requestNotifications' }
  | { kind: 'share'; message: string }
  | { kind: 'shareImage'; dataUrl: string; name: string; save: boolean }
  | { kind: 'signedOut' };

export function actionFor(message: WebToNativeMessage): NativeAction {
  switch (message.type) {
    case 'READY':
      return { kind: 'webReady' };
    case 'APPEARANCE_CHANGED':
      return { kind: 'appearance', appearance: message.payload.appearance };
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
