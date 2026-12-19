import { isInNativeApp } from '@/features/native-bridge/bridge';

/** The Android app, as published on GitHub Releases (see README.md, Build the Android app). */
export const ANDROID_APK_URL =
  'https://github.com/bhargavkcy/theevidence/releases/latest/download/myraa.apk';

/** iPhones can't install from a link, so they get Safari's Add to Home Screen instead. */
export const IPHONE_STEPS = 'In Safari, tap Share, then Add to Home Screen.';

/**
 * Which way to get Myraa on this phone: the Android app, the iPhone home screen, or nothing
 * (inside the app already, or opened from the home screen).
 */
export function phoneApp(): 'android' | 'iphone' | null {
  if (typeof navigator === 'undefined' || isInNativeApp()) return null;
  const ua = navigator.userAgent;
  // iPadOS says Macintosh, with touch.
  const apple =
    /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (!apple) return /Android/.test(ua) ? 'android' : null;
  const installed =
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true;
  return installed ? null : 'iphone';
}
