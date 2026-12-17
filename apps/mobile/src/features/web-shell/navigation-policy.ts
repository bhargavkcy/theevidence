/**
 * Which URLs the embedded web view may load. Pure and tested.
 *
 *  - The app's own origin loads in place.
 *  - Ordinary outside links (https, mailto, tel, sms) open in the system browser or app, so a
 *    page the user tapped can never inherit the app's chrome or its bridge.
 *  - Everything else (javascript:, file:, data:, blob:, intent:, plain http elsewhere) is
 *    refused.
 */

import { isTrustedOrigin } from '@evidence/bridge';

export type NavigationDecision = 'load' | 'openExternally' | 'refuse';

const EXTERNAL_SCHEMES = /^(https:|mailto:|tel:|sms:)/i;

export function decideNavigation(url: string, webOrigin: string): NavigationDecision {
  if (isTrustedOrigin(url, webOrigin)) return 'load';
  if (EXTERNAL_SCHEMES.test(url.trim())) return 'openExternally';
  return 'refuse';
}
