/**
 * Centralized navigation definitions. One responsibility: the canonical routes and the mobile
 * tab bar. The Next.js app, the WebView bridge and the native tabs all read from here, so the
 * hybrid boundary is defined in exactly one place.
 */

export const ROUTES = {
  home: '/',
  search: '/search',
  settings: '/settings',
  help: '/help',
  login: '/login',
  register: '/register',
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = (typeof ROUTES)[RouteKey];

/** Routes reachable without a session. Everything else requires sign-in. */
export const PUBLIC_ROUTES: readonly RoutePath[] = [ROUTES.login, ROUTES.register];

/** Which in-app screen each web route opens (the shell is one page with overlays). */
export const ROUTE_OVERLAY = {
  [ROUTES.home]: null,
  [ROUTES.search]: 'search',
  [ROUTES.settings]: 'settings',
  [ROUTES.help]: 'help',
} as const;
export type ShellOverlay = NonNullable<(typeof ROUTE_OVERLAY)[keyof typeof ROUTE_OVERLAY]>;

export type TabKey = 'home' | 'search' | 'keep' | 'settings';

export interface MobileTab {
  readonly key: TabKey;
  readonly label: string;
  /** Web route shown in a WebView, or null for a fully native screen. */
  readonly webRoute: RoutePath | null;
}

/** Bottom tab bar. Home and Search reuse the web app; Keep and Settings are native. */
export const MOBILE_TABS: readonly MobileTab[] = [
  { key: 'home', label: 'Home', webRoute: ROUTES.home },
  { key: 'search', label: 'Search', webRoute: ROUTES.search },
  { key: 'keep', label: 'Keep', webRoute: null },
  { key: 'settings', label: 'Settings', webRoute: null },
];
