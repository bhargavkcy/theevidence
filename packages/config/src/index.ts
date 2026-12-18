/** Public surface of @evidence/config. Import from here, never from deep paths. */

export { APP_CONFIG } from './app/app-config';

export { API_CONFIG } from './api/api-config';
export { API_ENDPOINTS } from './api/api-endpoints';
export type { PhotoVariant } from './api/api-endpoints';

export { ROUTES, PUBLIC_ROUTES, MOBILE_TABS } from './navigation/navigation-config';
export type { RoutePath, ShellOverlay, TabKey } from './navigation/navigation-config';

export { COLORS } from './theme/colors';
export type { ColorScheme, Palette } from './theme/colors';
export { TYPOGRAPHY } from './theme/typography';
export { SPACING } from './theme/spacing';
export { BREAKPOINTS } from './theme/breakpoints';
