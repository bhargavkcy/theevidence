/** Public surface of @evidence/config. Import from here, never from deep paths. */

export { APP_CONFIG } from './app/app-config';
export type { AppConfig } from './app/app-config';

export { API_CONFIG } from './api/api-config';
export type { ApiConfig } from './api/api-config';
export { API_ENDPOINTS } from './api/api-endpoints';
export type { MediaVariant } from './api/api-endpoints';

export { ROUTES, PUBLIC_ROUTES, ROUTE_OVERLAY, MOBILE_TABS } from './navigation/navigation-config';
export type {
  RouteKey,
  RoutePath,
  ShellOverlay,
  TabKey,
  MobileTab,
} from './navigation/navigation-config';

export { COLORS } from './theme/colors';
export type { ColorScheme, ColorToken, Palette } from './theme/colors';
export { TYPOGRAPHY } from './theme/typography';
export type { TypographySize } from './theme/typography';
export { SPACING } from './theme/spacing';
export type { SpacingToken } from './theme/spacing';
export { BREAKPOINTS } from './theme/breakpoints';
