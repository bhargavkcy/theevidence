/**
 * The WebView ⇄ native message protocol. Single source of truth for event names, payloads and
 * validation, imported by both the Next.js app and the Expo app.
 *
 * Security rules (ARCHITECTURE D4/D5):
 *  - No credentials ever travel over the bridge. Sessions are httpOnly cookies.
 *  - Every inbound message is size-capped, JSON-parsed defensively and schema-validated.
 *  - Native additionally checks the sending page's origin (isTrustedOrigin).
 */

import { z } from 'zod';

export const BRIDGE_SOURCE = 'the-evidence';
export const BRIDGE_VERSION = 1;
/** Anything larger is not a legitimate control message. */
export const MAX_MESSAGE_BYTES = 16 * 1024;
/** The one exception: SHARE_IMAGE carries a JPEG share card, and nothing else may be this large. */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const envelope = <T extends string, P extends z.ZodType>(type: T, payload: P) =>
  z.object({
    source: z.literal(BRIDGE_SOURCE),
    version: z.literal(BRIDGE_VERSION),
    type: z.literal(type),
    payload,
  });

const empty = z.object({}).strict();

/** Web routes native may open inside the WebView. Auth pages are native-only in the app. */
export const BridgeRouteSchema = z.enum(['home', 'search', 'settings', 'help']);
export type BridgeRoute = z.infer<typeof BridgeRouteSchema>;

export const AppearanceSchema = z.enum(['system', 'light', 'dark']);
export type Appearance = z.infer<typeof AppearanceSchema>;

// ── Native → Web ─────────────────────────────────────────────────────────────
export const NativeToWebSchema = z.discriminatedUnion('type', [
  envelope('NAVIGATE', z.object({ route: BridgeRouteSchema })),
  envelope('USER_AUTHENTICATED', z.object({ displayName: z.string().max(80) })),
  envelope('THEME_CHANGED', z.object({ appearance: AppearanceSchema })),
  envelope('REFRESH_CONTENT', empty),
  envelope('LOGOUT', empty),
]);
export type NativeToWebMessage = z.infer<typeof NativeToWebSchema>;

// ── Web → Native ─────────────────────────────────────────────────────────────
export const NativeScreenSchema = z.enum(['keep', 'settings', 'profile']);
export type NativeScreen = z.infer<typeof NativeScreenSchema>;

export const TabSchema = z.enum(['home', 'search', 'keep', 'settings']);

export const WebToNativeSchema = z.discriminatedUnion('type', [
  envelope('READY', empty),
  envelope('OPEN_SETTINGS', empty),
  envelope('OPEN_PROFILE', empty),
  envelope('OPEN_NATIVE_SCREEN', z.object({ screen: NativeScreenSchema })),
  envelope('REQUEST_NOTIFICATION_PERMISSION', empty),
  envelope(
    'SHARE_CONTENT',
    z.object({ text: z.string().min(1).max(2000), url: z.url({ protocol: /^https$/ }).optional() }),
  ),
  envelope('NAVIGATE_TO_TAB', z.object({ tab: TabSchema })),
  envelope('AUTH_REQUIRED', empty),
  envelope(
    'SHARE_IMAGE',
    z.object({
      dataUrl: z
        .string()
        .max(MAX_IMAGE_BYTES)
        .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/),
      // Becomes a file name on the phone: no folders, no hidden files.
      name: z
        .string()
        .min(1)
        .max(80)
        .regex(/^[^./\\][^/\\]*$/),
      action: z.enum(['share', 'save']),
    }),
  ),
]);
export type WebToNativeMessage = z.infer<typeof WebToNativeSchema>;

export type BridgeMessage = NativeToWebMessage | WebToNativeMessage;

/** A message as callers write it: the envelope fields are added by the encoder. */
type Outgoing<M> = M extends unknown ? Omit<M, 'source' | 'version'> : never;
export type OutgoingToWeb = Outgoing<NativeToWebMessage>;
export type OutgoingToNative = Outgoing<WebToNativeMessage>;

export type ParseResult<M> = { ok: true; message: M } | { ok: false; reason: string };

function parseWith<M>(
  schema: z.ZodType<M>,
  raw: unknown,
  limit = MAX_MESSAGE_BYTES,
): ParseResult<M> {
  if (typeof raw !== 'string') return { ok: false, reason: 'not a string' };
  if (raw.length > limit) return { ok: false, reason: 'too large' };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, reason: 'not JSON' };
  }
  const parsed = schema.safeParse(data);
  return parsed.success
    ? { ok: true, message: parsed.data }
    : { ok: false, reason: 'schema mismatch' };
}

export const parseNativeToWeb = (raw: unknown): ParseResult<NativeToWebMessage> =>
  parseWith(NativeToWebSchema, raw);

export function parseWebToNative(raw: unknown): ParseResult<WebToNativeMessage> {
  const parsed = parseWith(WebToNativeSchema, raw, MAX_IMAGE_BYTES + 1024);
  // Only a share card may pass the normal cap.
  const big = typeof raw === 'string' && raw.length > MAX_MESSAGE_BYTES;
  if (big && !(parsed.ok && parsed.message.type === 'SHARE_IMAGE'))
    return { ok: false, reason: 'too large' };
  return parsed;
}

const wrap = (message: OutgoingToWeb | OutgoingToNative): string =>
  JSON.stringify({ source: BRIDGE_SOURCE, version: BRIDGE_VERSION, ...message });

/** Encode a native → web message. The union type checks each payload against its event. */
export const encodeToWeb = (message: OutgoingToWeb): string => wrap(message);

/** Encode a web → native message. */
export const encodeToNative = (message: OutgoingToNative): string => wrap(message);

const DEFAULT_PORT: Readonly<Record<string, string>> = { http: '80', https: '443' };

/**
 * The normalized origin (`scheme://host[:port]`) of an http(s) URL, or null. Parsed by hand
 * because React Native's URL polyfill does not implement `origin`. URLs carrying userinfo
 * (`https://a@b`) are rejected outright: they are a classic origin-confusion trick.
 */
export function originOf(url: string): string | null {
  const match = /^(https?):\/\/([^/?#\\]+)(?:[/?#]|$)/i.exec(url.trim());
  const scheme = match?.[1]?.toLowerCase();
  const authority = match?.[2]?.toLowerCase();
  if (!scheme || !authority || authority.includes('@')) return null;
  const hostPort = /^(\[[0-9a-f:.]+\]|[a-z0-9.-]+)(?::(\d{1,5}))?$/.exec(authority);
  const host = hostPort?.[1];
  if (!host) return null;
  const port = hostPort[2];
  const keepPort = port !== undefined && port !== DEFAULT_PORT[scheme];
  return `${scheme}://${host}${keepPort ? `:${port}` : ''}`;
}

/** True only when `url` is on exactly the trusted origin (scheme + host + port). */
export function isTrustedOrigin(url: string, trustedOrigin: string): boolean {
  const a = originOf(url);
  return a !== null && a === originOf(trustedOrigin);
}
