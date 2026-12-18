import { isInNativeApp } from '@/features/native-bridge/bridge';

/** The Android app, as published on GitHub Releases (see README.md, Build the Android app). */
export const ANDROID_APK_URL =
  'https://github.com/bhargavkcy/theevidence/releases/latest/download/mira.apk';

/** Not inside the app itself, and not on iPhone or iPad (iPadOS says Macintosh, with touch). */
export const offerAndroidApp = (): boolean =>
  typeof navigator !== 'undefined' &&
  !isInNativeApp() &&
  !/iPhone|iPad|iPod/.test(navigator.userAgent) &&
  !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
