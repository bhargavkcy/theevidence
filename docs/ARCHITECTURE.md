# Myraa — Architecture & Engineering Review

**17 December 2026 · Supersedes the local-first architecture in BLUEPRINT.md §10–11 and PRD §6.**
The founder chose a server-backed stack: Next.js web, an Expo hybrid app (native shell plus
WebView), and an Express + MongoDB backend with accounts. The product rules in the PRD still
apply: no guilt mechanics, no analytics on content, help always reachable, and hidden items never
resurface.

## 1. System at a glance

```
 Browser ──┐                                   ┌── MongoDB
           │  https://<web-origin>/            │     users · memories · spaces · events · …
 iOS/Android app                               │     GridFS: photos (originals + thumbs)
   native tabs, login, Post,                   │
   settings, profile ──fetch /api/*──┐         │
   ONE WebView (Home; Search in place) ┤       │
                                     ▼         │
                         Next.js (apps/web) ───┤ rewrite /api/* → BACKEND_URL/api/*
                                               ▼
                                   Express (backend) ── auth · memories · photos · spaces · events · settings · account
```

Every client talks to **one origin**, the web origin. Next.js proxies `/api/*` to the backend.
Session cookies are therefore first-party everywhere, CORS is unnecessary, and the backend URL
never appears in client code.

## 2. Decisions

| #   | Decision                                                                                                                                                                                    | Why                                                                                                                                                                                                                                                                | Rejected alternative                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| D1  | Swap the storage module, keep the UI                                                                                                                                                        | Only `store.tsx` and five other files touch `db.ts`. A new API-backed `db.ts` with the **same exports** leaves all 20 components unchanged.                                                                                                                        | Rewriting components against a new data layer: same UI, far more risk.                                  |
| D2  | The legacy UI renders client-only (`ssr: false`)                                                                                                                                            | The app shows private, per-user data, so SSR adds nothing, and the legacy code reads `localStorage` and `window` when modules load. Auth pages and layouts stay Server Components.                                                                                 | Making all legacy modules SSR-safe: no user benefit.                                                    |
| D3  | Routes `/`, `/search`, `/settings` and `/help` open the same shell with a different initial overlay                                                                                         | Preserves the single-page UI while giving the WebView and native tabs real deep links.                                                                                                                                                                             | Splitting into separate pages, which would change the UX.                                               |
| D4  | **Login is native in the app and web-only in the browser**                                                                                                                                  | On iOS, cookies set _inside_ a WKWebView do not reach native `fetch`, but cookies set by native `fetch` do reach a WebView with `sharedCookiesEnabled`. Logging in natively gives one session for both. Android shares cookies through `CookieManager` either way. | Login inside the WebView would break native screens on iOS.                                             |
| D5  | Session = signed JWT in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production)                                                                                                       | Script cannot read it, so no token ever crosses the bridge or `localStorage`.                                                                                                                                                                                      | Bearer tokens in storage or bridge messages, which the prompt forbids.                                  |
| D6  | CSRF: mutating requests must be JSON or multipart, and any `Origin` header must be allowlisted                                                                                              | Lax cookies plus an origin check close cross-site form posts. Native `fetch` sends no `Origin`.                                                                                                                                                                    | CSRF tokens would need extra state for no added protection here.                                        |
| D7  | `PUT /memories/:id` is an idempotent upsert keyed by `(userId, id)` with a unique index                                                                                                     | A double-tap on Post cannot duplicate a memory (PRD K1). Create and update follow one path.                                                                                                                                                                        | Separate POST and PATCH routes, which need dedupe logic.                                                |
| D8  | Photos go in MongoDB **GridFS**, one `original` and one `thumb` per photo id                                                                                                                | Needs only `MONGODB_URI`, with no S3 credentials.                                                                                                                                                                                                                  | S3/R2 means another credential and another failure mode. Easy to swap later behind `photos.repository`. |
| D9  | Delete keeps a copy in `deletedMemories` for 30 days. A daily job purges expired copies **and the GridFS files nothing points at**.                                                         | Undo keeps working, and a TTL index alone would leave photos orphaned.                                                                                                                                                                                             | A TTL index alone.                                                                                      |
| D10 | Passwords use `node:crypto` scrypt                                                                                                                                                          | Built in, memory-hard, and needs no native module to compile on Windows.                                                                                                                                                                                           | bcrypt/argon2 native builds.                                                                            |
| D11 | Shared packages hold only code that really is shared: `core` (the Memory model, the reader for older data, photo sizing), `config`, `constants`, `validation` (zod), `api-client`, `bridge` | Web, mobile and backend each use these. UI is never shared: DOM and React Native differ.                                                                                                                                                                           | One cross-platform UI package.                                                                          |
| D12 | Device settings (theme, PIN, discreet mode) stay in `localStorage` per device, and are **cleared on sign-out**                                                                              | A lock PIN is a property of the device, not the account; clearing on sign-out stops the next person on a shared device seeing the last one's name or lock.                                                                                                         | Syncing them.                                                                                           |
| D13 | **One** WebView, on the Home tab. The Search tab press is intercepted and sends `NAVIGATE search` into it                                                                                   | Home and Search are views of the same single-page app. Two WebViews would load the app twice, double memory, and drift apart.                                                                                                                                      | One WebView per web tab.                                                                                |
| D14 | Native→web messages queue until the page says `READY`, and pause again on every reload                                                                                                      | A message posted into a page that is still loading is silently lost. `READY` also triggers re-sending the theme and display name.                                                                                                                                  | Fire-and-forget `postMessage`.                                                                          |
| D15 | Native Post re-encodes every photo to JPEG (original ≤ 2048px, thumb ≤ 720×2000) before upload                                                                                              | Same server contract as the web app, and re-encoding strips EXIF, so GPS location never leaves the phone.                                                                                                                                                          | Uploading the camera-roll file as-is.                                                                   |

## 3. Findings from the review (things that would have gone wrong)

1. **Two replay algorithms existed.** The UI's slideshow and a separate "replay these results"
   contract (PRD R1) in `packages/core`. Only the UI's slideshow remains.
2. **The iOS cookie split (D4).** A naive "log in inside the WebView" design leaves native
   Settings and Profile permanently signed out on iOS.
3. **Orphaned photos when an undo copy expires (D9).**
4. **`exactOptionalPropertyTypes` and `noUncheckedIndexedAccess` surface latent legacy bugs**,
   such as an indexed `SECTIONS[n]` that can be `undefined`. Each is fixed with a real check,
   never with `!` or `as`.
5. **Mood check-ins were stored on the server.** Mood check-ins have since been removed.
6. **Local-first promises in the copy.** README.txt in the export and the onboarding text about
   "this browser" storage describe the old model. The Settings privacy text claimed "no servers,
   no accounts", which became false; it is corrected. **The rest of the copy needs a product pass.**
7. **Web had no way to sign out.** The legacy UI never had accounts. Settings now has an Account
   section in the browser (hidden in the app, where native Settings owns sign-out).
8. **React Native's `URL` polyfill does not implement `origin`.** An origin check written with
   `new URL(x).origin` throws on device and would have rejected every bridge message.
   `originOf()` in `@evidence/bridge` parses by hand, normalizes default ports, rejects userinfo
   (`https://app@evil`), and is shared by web and native.
9. **`react-native-webview` types collapse to `never`** when the ref is typed `WebView` (its
   props are `WebViewProps & P` with `P = undefined`). The ref is typed `WebView<object>`.
10. **`app.config.ts` runs in plain Node**, which cannot load the shared TypeScript packages, so
    it repeats the app name and two colours (with a note to keep them equal).
11. **Sensitive memories could slip into a slideshow.** It now always leaves out sensitive ones
    (ex-partners, people now only a memory). A sensitive or quiet memory you open on purpose plays
    alone.
12. **`?next=` could send people to another site** (for example `/\evil.example`). It now goes
    through the URL parser and only a same-site path is kept.
13. **A bad session cookie kept being sent.** A 401 now also clears the cookie.
14. **Sign-in had no brake.** Sign-in and sign-up are capped per email and per IP address
    (15-minute window), and only 4 password checks run at once.
15. **Sign-out could report success when the server did not sign out.** Web and native now wait
    for the server and show an error if it fails, and keep the local settings until it works.
16. **A failed delete removed the memory on screen only.** It now comes back with an error toast.
17. **Backup import trusted the file.** Every record is now checked against the shared schemas
    (an old backup is converted first). Damaged records are left out and counted.

## 4. Data model (MongoDB)

Every collection, key and index is described in [SCHEMA.md](SCHEMA.md).

## 5. Edge cases and failure modes

| Case                                                                 | Behavior                                                                                                                                                                                           |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Double submit on Post                                                | Idempotent upsert, so one record                                                                                                                                                                   |
| Save fails partway (photos uploaded, memory write fails)             | The client rolls back the optimistic memory and shows the error. The purge job deletes photos that no memory or undo copy points at, once they are a day old (it checks the last week of uploads). |
| Session expires mid-use                                              | API returns 401. The browser redirects to `/login`. In the app, the web sends `AUTH_REQUIRED` (or a native call gets the 401), the signed-in screens unmount and native shows Login.               |
| App opened before configuration                                      | `EXPO_PUBLIC_WEB_ORIGIN` missing or invalid: a setup screen says exactly what to fill in. Release builds refuse a non-https origin.                                                                |
| Server unreachable on launch                                         | A calm "can't connect" screen with Try again, never a sign-in screen (that would suggest the account is gone).                                                                                     |
| WebView content process killed (iOS) / render process gone (Android) | The page reloads itself; messages wait for the next `READY`.                                                                                                                                       |
| WebView navigates off-origin                                         | Blocked. The link opens in the system browser.                                                                                                                                                     |
| Forged or malformed bridge message                                   | Dropped: it must come from a page on the app origin, fit in 16 KB, and match the zod schema                                                                                                        |
| Voice notes                                                          | Words are made on the device by default (Whisper in a Web Worker; the audio never leaves it; only the model is downloaded, from Hugging Face). With `OPENAI_API_KEY` set, `POST /voice/text` transcribes and, with `ANTHROPIC_API_KEY`, Claude tidies; the audio is held in memory for that request only, capped at 15 MB and 60 a user per hour. Kept recordings are stored with the photos (checked by their first bytes, owner-scoped, served with the sandbox CSP) and the memory keeps `voice: { id, ms }`. |
| Oversized message posing as a share card                             | Only `SHARE_IMAGE` may pass 16 KB, up to 4 MB, and only as a `data:image/jpeg;base64,` URL with a file name of at most 80 characters and no folders. Native writes it to its cache and hands it to the system share sheet or Photos (add-only permission). |
| Backend down                                                         | API calls return a typed `network` error, and the existing load-error screen renders (no fake empty library)                                                                                       |
| A photo file is missing                                              | The 404 is surfaced as "preview unavailable", never as a blank slide                                                                                                                               |
| Duplicate import                                                     | The existing client logic skips duplicate ids. The server upsert is idempotent as well.                                                                                                            |
| Damaged or hand-edited backup                                        | Each record is validated; bad ones are skipped and the toast says how many. A file that is not a zip gets a plain message.                                                                         |
| Password guessing or a sign-in flood                                 | 429 with a calm "wait a few minutes" message. Counts live in MongoDB (`rateLimits`), shared by every instance.                                                                                     |

## 6. Test plan

| Layer        | Tool                                                                   | What it proves                                                                                                                                                                   |
| ------------ | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core`       | Vitest                                                                 | The reader for older data, photo sizing and local dates                                                                                                                          |
| `bridge`     | Vitest                                                                 | Accepts valid messages, rejects forged or malformed ones and wrong sources                                                                                                       |
| `api-client` | Vitest + fake fetch                                                    | URL building, 401 path, response validation, network errors                                                                                                                      |
| `backend`    | Vitest + supertest + **mongodb-memory-server** (no credentials needed) | Auth flow, cookie flags, cleared bad cookie, sign-in limits, idempotent upsert, cross-user isolation, 30-day undo, orphaned-photo sweep, photo ownership, origin guard           |
| `web`        | `tsc` strict + Vitest + `next build`                                   | Safe `?next=` redirects, the slideshow rules, backup import validation; the migrated UI compiles under strict TypeScript                                                         |
| `mobile`     | `tsc` strict + Vitest + `expo export`                                  | Config validation, every bridge action, the navigation allow-list and post building; and the whole app bundles for Android under Metro. A device run needs a dev build (manual). |
| all          | ESLint (`no-explicit-any` is an error) + Prettier                      | No `any` anywhere; consistent formatting                                                                                                                                         |

## 7. Deferred, deliberately

The Expo share-sheet extension (needs a dev build), push _sending_ (the product forbids nagging;
only the permission plumbing exists), S3 photo storage, and the copy pass in finding 6. Also:
the brand fonts in native screens (system serif/sans for now), file _download_
of the export ZIP inside the app's WebView (works in the browser), and moving to TypeScript 6 (Expo's advisory; the repo is on 5.9).
