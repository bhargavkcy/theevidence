# Myraa

A private place to keep meaningful moments and find them again when you need them.

One TypeScript monorepo:

| Path | What it is |
|---|---|
| `apps/web` | Next.js 16 web app (the full UI) |
| `apps/mobile` | Expo app: native tabs, sign-in, Post and Settings, with the web app in one WebView |
| `backend` | Express 5 + MongoDB API (accounts, memories, spaces, events, photos in GridFS) |
| `packages/core` | The shared data model (see [docs/SCHEMA.md](docs/SCHEMA.md)) and the reader for older data |
| `packages/config` | Routes, tabs, API endpoints, theme tokens, breakpoints |
| `packages/constants` | Error codes and other shared constants |
| `packages/validation` | zod schemas shared by client and server |
| `packages/api-client` | The typed client every app uses to call the API |
| `packages/bridge` | The validated WebView ⇄ native message protocol |

The design and decisions are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 1. Credentials

Nothing secret is committed. Copy each example file and fill it in:

| File | Variable | What to put |
|---|---|---|
| `backend/.env` | `MONGODB_URI` | Your MongoDB connection string (e.g. from MongoDB Atlas) |
| | `SESSION_SECRET` | At least 32 random characters: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| | `WEB_ORIGINS` | The web app's origin(s), comma-separated. Default `http://localhost:3000` |
| `apps/web/.env.local` | `BACKEND_URL` | Where the backend runs. Default `http://localhost:4000` |
| `apps/mobile/.env` | `EXPO_PUBLIC_WEB_ORIGIN` | The web app's origin. On a phone use your computer's LAN address, e.g. `http://192.168.1.20:3000` |

`EXPO_PUBLIC_*` values are bundled into the app, so they must never be secret.

## 2. Run it

Requires Node 20+ and pnpm 9.

```bash
pnpm install

pnpm --filter @evidence/backend dev    # API on http://localhost:4000
pnpm --filter @evidence/web dev        # web on http://localhost:3000
pnpm --filter @evidence/mobile dev     # Expo; press i / a, or scan with a dev build
```

To let a phone reach the web app, start Next.js on all interfaces:
`pnpm --filter @evidence/web dev -H 0.0.0.0`, and add that LAN origin to `WEB_ORIGINS`.

## 3. Check it

```bash
pnpm typecheck     # strict TypeScript in every package
pnpm test          # unit + API tests (the backend tests start their own in-memory MongoDB)
pnpm lint          # ESLint; `any` is an error
pnpm format:check  # Prettier
```

The first backend test run downloads a MongoDB binary (several hundred MB) once.

## 4. Build the Android app

The web app's "Get the Android app" link downloads
`https://github.com/bhargavkcy/theevidence/releases/latest/download/myraa.apk`, so each release
needs an asset named exactly `myraa.apk`.

The app id is `app.myraa.journal` (`apps/mobile/app.config.ts`). Never change it after the
first public install: phones would treat the new id as a different app.

GitHub builds it, with no Expo account (`.github/workflows/android.yml`):

- Every push to `main` that changes `apps/mobile` or `packages` builds a new `myraa.apk`
  and publishes it as the latest release. Actions → **Android app** → **Run workflow** builds
  one by hand. Web-only changes need no new APK: the app shows the live site.
- The app opens `https://theevidence.vercel.app` (`EXPO_PUBLIC_WEB_ORIGIN` in the workflow).
- It is signed with the repo secrets `ANDROID_KEYSTORE_BASE64` and `ANDROID_KEYSTORE_PASSWORD`
  (a PKCS12 keystore, alias `mira`). Keep a backup of that key: without it, a new APK can't
  install over the old one.

With an Expo account, `npx eas-cli build -p android --profile preview` in `apps/mobile` also
works. The `production` profile builds an app bundle (`.aab`) for the Play Store instead.
