# Share card Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Any memory can be shared as a keepsake-postcard picture, downloaded or sent through the device's share menu, in the browser, on a laptop and in the Myraa app.

**Architecture:** The postcard is drawn on a canvas in the page (`lib/shareCard.ts`) and handed to one of three routes (`lib/sharing.ts`): the Web Share API, a download link, or a new `SHARE_IMAGE` bridge message that the Expo app turns into the native share sheet or a save to Photos. One `ShareSheet` component is opened by `share(id)` from three entry points.

**Tech Stack:** Next.js / React 19, Canvas 2D, Web Share API, zod (bridge), Expo SDK 58 (`expo-file-system`, `expo-sharing`, `expo-media-library`), vitest.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-12-18-share-card-design.md` (approved 18 Dec 2026).
- Look A, "Keepsake postcard". Story 1080×1920 (default), Square 1080×1080. JPEG quality 0.92.
- Date line uses `stamp(m)` (`16 Dec 2026 · 6:12 PM`, date only without a time, never 24-hour).
- Nothing on the card but photo, words, who said it (switchable, on by default), date and time, the Myraa mark.
- File name `Myraa 16 Dec 2026.jpg`.
- Bridge: every existing message stays capped at 16 KB; only `SHARE_IMAGE` may reach 4 MB, JPEG data URL only, name ≤ 80 chars without `/` or `\`.
- Phone controls 44px, laptop 40px. Every change goes into `apps/web` and `docs/design/preview.html`; DESIGN.md updated.
- Run `pnpm --filter @evidence/web typecheck`, `lint`, `test` after each task.

---

### Task 1: Drawing the postcard

**Files:**
- Create: `apps/web/src/features/evidence/lib/shareCard.ts`
- Test: `apps/web/test/shareCard.test.ts`

**Interfaces:**
- Produces: `type CardShape = 'story' | 'square'`; `wrapLines(measure: (s: string) => number, text: string, width: number): string[]`; `fitWords(measure: (s: string, px: number) => number, text: string, width: number, maxLines: (px: number) => number, sizes: number[]): { px: number; lines: string[] }`; `shareName(m: Mem): string`; `drawCard(m: Mem, o: { shape: CardShape; showWho: boolean }): Promise<Blob>`.

- [ ] Step 1: tests: `wrapLines` breaks only at spaces and no line exceeds the width (a single over-long word stays whole on its own line); `fitWords` returns the largest size whose lines fit, and only at the smallest size cuts the last line with "…"; `shareName` gives `Myraa 16 Dec 2026.jpg`.
- [ ] Step 2: run `pnpm --filter @evidence/web test` → fails (module missing).
- [ ] Step 3: implement the helpers and `drawCard` (canvas; `document.fonts.load` for Gambetta 500 and Figtree 400/600 first; photo from `loadUrl(id, 'original')`, cover-cropped 4:3; missing photo is drawn without; `canvas.toBlob('image/jpeg', 0.92)`).
- [ ] Step 4: tests pass; typecheck, lint.

### Task 2: Getting the picture out

**Files:**
- Create: `apps/web/src/features/evidence/lib/sharing.ts`
- Modify: `packages/bridge/src/protocol.ts` (new `SHARE_IMAGE`, size rule), its tests, `apps/web/src/features/native-bridge/bridge.ts` (send helper)
- Modify: `apps/mobile` web-action handler, `apps/mobile/package.json` (three Expo packages)
- Modify: `docs/ARCHITECTURE.md` threat table

**Interfaces:**
- Consumes: `Blob` from Task 1.
- Produces: `canShareFiles(): boolean`; `shareImage(blob: Blob, name: string): Promise<'shared' | 'cancelled'>`; `downloadImage(blob: Blob, name: string): Promise<void>`.

- [ ] Step 1: bridge tests: `SHARE_IMAGE` accepted at ~3 MB with `data:image/jpeg;base64,`; rejected over 4 MB, with a PNG data URL, with `a/b.jpg` as name; any other message still rejected over 16 KB.
- [ ] Step 2: run them → fail.
- [ ] Step 3: implement protocol, web helpers (native app → bridge; else `navigator.share({ files })`; else `<a download>`), native handler (cache file + `Sharing.shareAsync`, or `MediaLibrary.saveToLibraryAsync` with add-only permission).
- [ ] Step 4: tests pass; typecheck both apps.

### Task 3: The sheet and the three ways in

**Files:**
- Create: `apps/web/src/features/evidence/components/ShareSheet.tsx`
- Modify: `lib/context.ts` (`share: (id: string) => void`), `App.tsx` (state + render), `Reader.tsx` (icon after the heart), `lists.tsx` (`openMemoryMenu` row "Share"), `Cinema.tsx` (Player button; pause while open), `Icons.tsx` (`share` icon), `styles/index.css`.

**Interfaces:**
- Consumes: Tasks 1 and 2.
- Produces: `ShareSheet({ m, close }: { m: Mem; close: () => void })`.

- [ ] Step 1: build the sheet (Story · Square switch, Show who said it when `m.from`, preview `<img>`, Download and Share; phone bottom sheet with Share filled, laptop dialog with Download filled and Share only when `canShareFiles()`); errors per spec.
- [ ] Step 2: wire the entry points.
- [ ] Step 3: check in emulated iPhone 16 Pro and a 1440px laptop: open from all three, switch options, download, check the file is 1080×1920 / 1080×1080 and shows words, date and time, photo.

### Task 4: Preview and docs

**Files:** `docs/design/preview.html`, `DESIGN.md`.

- [ ] Step 1: mirror the sheet, entry points and drawing in the preview's own JS.
- [ ] Step 2: DESIGN.md "Share" section; confirm the preview script parses and the sheet opens.
