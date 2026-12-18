import type { ExpoConfig } from 'expo/config';

/**
 * Expo app configuration. This file runs in plain Node (not Metro), which cannot load the
 * shared TypeScript packages, so the few values it needs are repeated here. Keep them equal to
 * APP_CONFIG.name and COLORS.light in @evidence/config.
 *
 * Store identifiers are placeholders: set your own before the first EAS build (they cannot
 * change after release).
 */
const APP_NAME = 'Mira';
const CANVAS = '#f7f6f2';
const HEART = '#ff9933';
const MIC = 'Record a voice note to keep in Mira. It is only heard when you press the mic.';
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
    infoPlist: {
      NSMicrophoneUsageDescription: MIC,
      NSSpeechRecognitionUsageDescription: 'Turn your voice notes into words.',
    },
  },
  android: {
    // TODO(credentials): your Android application id.
    package: 'com.example.theevidence',
    // Screenshots and the app switcher must not show private moments.
    allowBackup: false,
    permissions: ['android.permission.RECORD_AUDIO', 'android.permission.MODIFY_AUDIO_SETTINGS'],
  },
  plugins: [
    'expo-router',
    [
      'expo-image-picker',
      {
        photosPermission:
          'Choose photos to keep in Mira. They stay private to your account.',
        cameraPermission: false,
        microphonePermission: MIC,
      },
    ],
    ['expo-notifications', { color: HEART }],
    'expo-sharing',
    [
      'expo-media-library',
      {
        savePhotosPermission: 'Save the cards you make in Mira to your Photos.',
      },
    ],
  ],
  experiments: { typedRoutes: true },
};

export default config;
