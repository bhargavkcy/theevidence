# The Evidence web app

A private place to keep words, images, and moments you want to remember. See the [product map](../docs/PRODUCT-MAP.md) and [design system](../DESIGN.md).

## Run locally

```sh
npm ci
npm run dev
npm run build
```

Vite serves development on port 5173 by default. The build type-checks the app and writes to `dist/`. To try example posts, open `/?samples=1` on the dev server or add them from Settings.

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| Ctrl/⌘+V | Paste an image |
| Ctrl/⌘+K or / | Search and commands |
| Space | Start replay |
| N | Focus the composer |
| C | Check in |
| G or 1–7 | Open Home or a space |
| 1–7 in the Keep sheet | File the saved item in a space |
| Space, ←/→, F, H, Esc in replay | Pause, navigate, toggle full screen, favorite, or exit |
| ←/→, E, F, M, Esc in the reader | Browse, edit, favorite, move, or close |

## Storage and backups

The app uses IndexedDB for posts, images, and undo data, and local storage for settings. Settings can export a ZIP of real posts and restore a backup by merging posts and skipping duplicate IDs. A PIN is a local app lock. It does not encrypt stored data or exports.

The service worker registers on HTTPS. Android share-target support depends on the browser and installation. The app does not guarantee offline loading.
