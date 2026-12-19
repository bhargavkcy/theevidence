import type { ExpoConfig } from 'expo/config';

/**
 * Expo app configuration. This file runs in plain Node (not Metro), which cannot load the
 * shared TypeScript packages, so the few values it needs are repeated here. Keep them equal to
 * APP_CONFIG.name and COLORS.light in @evidence/config.
 */
const APP_NAME = 'Myraa';
const CANVAS = '#f7f6f2';
const HEART = '#ff9933';
// Never change this after the first public install: phones treat a new id as a different app.
const APP_ID = 'app.myraa.journal';
const MIC = 'Record a voice note to keep in Myraa. It is only heard when you press the mic.';
const config: ExpoConfig = {
  name: APP_NAME,
  slug: 'myraa',
  scheme: 'myraa',
  version: '0.1.0',
  orientation: 'default',
  userInterfaceStyle: 'automatic',
  backgroundColor: CANVAS,
  ios: {
    bundleIdentifier: APP_ID,
    supportsTablet: true,
    infoPlist: {
      NSMicrophoneUsageDescription: MIC,
      NSSpeechRecognitionUsageDescription: 'Turn your voice notes into words.',
    },
  },
  android: {
    package: APP_ID,
    // Each GitHub build gets a higher number, so phones accept it as an update.
    versionCode: Number(process.env.ANDROID_VERSION_CODE) || 1,
    // Screenshots and the app switcher must not show private moments.
    allowBackup: false,
    permissions: ['android.permission.RECORD_AUDIO', 'android.permission.MODIFY_AUDIO_SETTINGS'],
  },
  plugins: [
    'expo-router',
    ['expo-notifications', { color: HEART }],
    'expo-sharing',
    [
      'expo-media-library',
      {
        // The page's Photo button opens the photo library too.
        photosPermission: 'Choose photos to keep in Myraa. They stay private to your account.',
        savePhotosPermission: 'Save the cards you make in Myraa to your Photos.',
      },
    ],
  ],
  experiments: { typedRoutes: true },
};

export default config;
