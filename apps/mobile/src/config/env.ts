/**
 * The app's runtime configuration, read once at startup. Expo inlines EXPO_PUBLIC_* values at
 * build time; they are public by definition, so nothing secret may ever be read here.
 */

import { parseWebOrigin } from './web-origin';

export const WEB_ORIGIN = parseWebOrigin(process.env.EXPO_PUBLIC_WEB_ORIGIN, __DEV__);
