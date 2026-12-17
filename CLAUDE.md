# The Evidence

## Design System

Always read [DESIGN.md](DESIGN.md) before making any visual or UI decision.
The approved, clickable reference is [docs/design/preview.html](docs/design/preview.html). When code and preview disagree, match the preview.

Rules that are easy to get wrong:
- Every memory shows day, month and year plus a 12-hour time with AM/PM (short form `17 Dec 2026 · 9:04 PM`), never 24-hour. Months are three letters (`Sep`, not `Sept`).
- No counts next to spaces or Moments weeks, no streaks, no guilt copy. Only the Remember this? slideshow moves by itself, and it pauses on hover, focus and its pause button.
- Tags sit under the memory text as Notion-style labels. Never put a row of tag chips above content.
- Fonts: Gambetta (display and memory text), Figtree (interface), Caveat (only the person note).
- Night mode is midnight blue (`night-*` tokens), not grey and not brown.
- Every page with memories has Filter at the top right, and each page keeps its own filter.
- Memory card: space and ⋯ top right; tags bottom left; date and heart bottom right.

Do not deviate without the owner's explicit approval. In QA, flag any code that doesn't match DESIGN.md.
