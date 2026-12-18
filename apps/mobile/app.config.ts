import type { ExpoConfig } from 'expo/config';

/**
 * Expo app configuration. This file runs in plain Node (not Metro), which cannot load the
 * shared TypeScript packages, so the few values it needs are repeated here. Keep them equal to
 * APP_CONFIG.name and COLORS.light in @evidence/config.
 */
const APP_NAME = 'Mira';
const CANVAS = '#f7f6f2';
const HEART = '#ff9933';
// Never change this after the first public install: phones treat a new id as a different app.
const APP_ID = 'app.mira.journal';
const config: ExpoConfig = {
  name: APP_NAME,
  slug: 'mira',
  scheme: 'mira',
  version: '0.1.0',
  orientation: 'default',
  userInterfaceStyle: 'automatic',
  backgroundColor: CANVAS,
  ios: {
    bundleIdentifier: APP_ID,
    supportsTablet: true,
  },
  android: {
    package: APP_ID,
    // Screenshots and the app switcher must not show private moments.
    allowBackup: false,
  },
  plugins: [
    'expo-router',
    [
      'expo-image-picker',
      {
        photosPermission:
          'Choose photos to keep in Mira. They stay private to your account.',
        cameraPermission: false,
        microphonePermission: false,
      },
    ],
    ['expo-notifications', { color: HEART }],
  ],
  experiments: { typedRoutes: true },
};

export default config;
