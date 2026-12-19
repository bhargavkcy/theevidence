# Myraa (formerly The Evidence)

## Design System

Always read [DESIGN.md](DESIGN.md) before making any visual or UI decision.
The approved, clickable reference is [docs/design/preview.html](docs/design/preview.html). When code and preview disagree, match the preview.

Rules that are easy to get wrong:
- Every memory shows day, month and year plus a 12-hour time with AM/PM (short form `17 Dec 2026 · 9:04 PM`), never 24-hour. If she didn't give a time, show only the date; never make one up. Months are three letters (`Sep`, not `Sept`).
- No counts next to spaces or Moments weeks, no streaks, no guilt copy. Nothing moves by itself: the Remember this? slideshow stays still until she presses Play, and then pauses on hover, focus and its pause button.
- Tags sit under the memory text as Notion-style labels. Never put a row of tag chips above content.
- Fonts: Gambetta (display and memory text), Figtree (interface), Caveat (only the person note).
- Night mode is a deep slate (`night-*` tokens), not grey and not brown. Colours follow the Myraa palette in a 60 · 30 · 10 ratio (neutral paper · Dark Slate Gray and Raisin Black · Deep Saffron accents); see DESIGN.md.
- Every page with memories has Filter at the top right, and each page keeps its own filter.
- Memory card: date top left; space and ⋯ top right; tags bottom left; time and heart bottom right.
- The button says Post, never Keep. Text, then Post, always works with nothing else answered.
- People and events are added with `@` and are not tags. An event is one day or a stretch of time, and is the same thing as a chapter in Your story. Picking a stretch never guesses the day.

Do not deviate without the owner's explicit approval. In QA, flag any code that doesn't match DESIGN.md.

## Web app (`apps/web`)

The app follows the preview. A visual change goes into both `docs/design/preview.html` and `apps/web`, with DESIGN.md updated.

- `src/features/evidence/App.tsx`: pages, addresses, saving, drag and drop, overlays. Components get it all from `useEvidence()` in `lib/context.ts`.
- The stored data (memories, spaces, events, settings, users, photos) is described in [docs/SCHEMA.md](docs/SCHEMA.md); its types are in `packages/core`. Keep that page in step with any change to it.
- `lib/memory.ts`: turns a stored memory into what the pages show, and holds the rules for dates, spaces, events, search and filters. Tested in `test/memory.test.ts`.
- `lib/store.tsx`: memories, spaces and events, and saving them. Each change to a memory is one save, queued per memory so edits never overwrite each other.
- `src/lib/device-api.ts`: answers the API from the browser's IndexedDB when a Vercel build has no `BACKEND_URL`. To try it locally, build with `NEXT_PUBLIC_DEVICE_ONLY=1`. A new API endpoint needs an answer here too.
- `src/styles/index.css`: the preview's stylesheet, plus a short "Only in the app" section.
- Run `pnpm --filter @evidence/web typecheck`, `lint` and `test` after a change.
