import type { ExpoConfig } from 'expo/config';

/**
 * Expo app configuration. This file runs in plain Node (not Metro), which cannot load the
 * shared TypeScript packages, so the few values it needs are repeated here. Keep them equal to
 * APP_CONFIG.name and COLORS.light in @evidence/config.
 *
 * Store identifiers are placeholders: set your own before the first EAS build (they cannot
 * change after release).
 */
const APP_NAME = 'The Evidence';
const CANVAS = '#f6f3ec';
const HEART = '#d9788a';
const config: ExpoConfig = {
  name: APP_NAME,
  slug: 'the-evidence',
  scheme: 'evidence',
  version: '0.1.0',
  orientation: 'default',
  userInterfaceStyle: 'automatic',
  backgroundColor: CANVAS,
  ios: {
    // TODO(credentials): your Apple bundle identifier.
    bundleIdentifier: 'com.example.theevidence',
    supportsTablet: true,
  },
  android: {
    // TODO(credentials): your Android application id.
    package: 'com.example.theevidence',
    // Screenshots and the app switcher must not show private moments.
    allowBackup: false,
  },
  plugins: [
    'expo-router',
    [
      'expo-image-picker',
      {
        photosPermission:
          'Choose photos to keep in The Evidence. They stay private to your account.',
        cameraPermission: false,
        microphonePermission: false,
      },
    ],
    ['expo-notifications', { color: HEART }],
  ],
  experiments: { typedRoutes: true },
};

export default config;
