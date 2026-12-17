# The Evidence

## Design System

Always read [DESIGN.md](DESIGN.md) before making any visual or UI decision.
The approved, clickable reference is [docs/design/preview.html](docs/design/preview.html). When code and preview disagree, match the preview.

Rules that are easy to get wrong:
- Every memory shows the full date and a 12-hour time with AM/PM, never 24-hour.
- No counts next to spaces, no streaks, no guilt copy, nothing auto-plays.
- Tags sit under the memory text as Notion-style labels. Never put a row of tag chips above content.
- Fonts: Gambetta (display and memory text), Figtree (interface), Caveat (only the person note).
- Night mode is warm brown-black (`night-*` tokens), not grey.

Do not deviate without the owner's explicit approval. In QA, flag any code that doesn't match DESIGN.md.
