// Expo detects the pnpm workspace and watches the shared packages automatically.
// The shared packages ship TypeScript source, which Metro compiles like app code.
const { getDefaultConfig } = require('expo/metro-config');

module.exports = getDefaultConfig(__dirname);
