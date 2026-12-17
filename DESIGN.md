---
# gstack: design-md-format=spec
name: The Evidence
description: A private place to keep meaningful memories and return to them by choice.
colors:
  paper: "#f8f5f1"
  surface: "#fffdfa"
  sunk: "#f2ede7"
  line: "#e7e0d8"
  line-strong: "#d5ccc3"
  ink: "#2a2324"
  ink-2: "#5b5152"
  ink-3: "#7a6f70"
  rose: "#b3364f"
  rose-hover: "#962a41"
  rose-wash: "#f9e5e8"
  on-rose: "#ffffff"
  space-rose: "#c0526e"
  space-amber: "#c96f3c"
  space-teal: "#3d8578"
  space-gold: "#a2761c"
  space-blue: "#4d6bb3"
  space-plum: "#8b5fae"
  space-green: "#5f8a3a"
  space-stone: "#8a7f76"
  hand: "#9a4b5f"
  ok: "#3f7f62"
  danger: "#a3283f"
  night-paper: "#14110f"
  night-surface: "#1d1916"
  night-sunk: "#27211c"
  night-line: "#2c2621"
  night-line-strong: "#3e362f"
  night-ink: "#f1e8dc"
  night-ink-2: "#cbbfae"
  night-ink-3: "#9b8f80"
  night-rose: "#f08ea1"
  night-rose-hover: "#f6a9b8"
  night-rose-wash: "#38222a"
  night-on-rose: "#2a0f16"
  night-space-rose: "#ec8ea4"
  night-space-amber: "#e7a274"
  night-space-teal: "#7cc0ae"
  night-space-gold: "#dcb35f"
  night-space-blue: "#8fa8e6"
  night-space-plum: "#c4a0e0"
  night-space-green: "#9cc47a"
  night-space-stone: "#b5aa9f"
typography:
  display:
    fontFamily: "Gambetta, Georgia, serif"
    fontSize: 40px
    fontWeight: "500"
    lineHeight: "1.1"
    letterSpacing: -0.02em
  title:
    fontFamily: "Gambetta, Georgia, serif"
    fontSize: 25px
    fontWeight: "500"
    lineHeight: "1.25"
    letterSpacing: -0.015em
  memory:
    fontFamily: "Gambetta, Georgia, serif"
    fontSize: 21px
    fontWeight: "400"
    lineHeight: "1.42"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: 16px
    fontWeight: "400"
    lineHeight: "1.55"
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: 13.5px
    fontWeight: "500"
    lineHeight: "1.4"
  eyebrow:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: 12px
    fontWeight: "600"
    lineHeight: "1.3"
    letterSpacing: 0.06em
  hand:
    fontFamily: "Caveat, cursive"
    fontSize: 22px
    fontWeight: "600"
    lineHeight: "1.1"
rounded:
  tag: 6px
  control: 10px
  card: 16px
  feature: 20px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 40px
  sidebar: 252px
  rail: 316px
  reading: 680px
components:
  button-primary:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.on-rose}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  composer:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  tag:
    rounded: "{rounded.tag}"
  nav-current:
    backgroundColor: "{colors.rose-wash}"
    textColor: "{colors.rose}"
    rounded: "{rounded.control}"
---

# The Evidence

The approved, clickable reference is [docs/design/preview.html](docs/design/preview.html). Open it in a browser. When this file and the preview disagree, the preview wins and this file gets fixed. The sample person behind the demo data is in [docs/design/persona.md](docs/design/persona.md). Earlier research and design history is in [docs/DESIGN-RESEARCH.md](docs/DESIGN-RESEARCH.md).

## Overview

**Mission:** we help people voluntarily return to meaningful memories.
**Promise:** keep something effortlessly, find it when it matters, retrieve it beautifully and privately.

The app should feel like belonging, self-efficacy, nostalgia, autonomy, saving and a personal journey. It feels like a warm paper notebook that only you can open. It is quiet: there are no streaks, no counts to keep up, no reminders and no social layer. Memories come back only when the person allows it, and hard memories can be kept out of anything that resurfaces on its own.

Three ideas carry the identity:
- **Warm paper and ink.** Cream paper, a dark warm ink, one rose accent, with a faint doodle wallpaper behind the cards, like a chat app's default background.
- **The memory's own words.** Gambetta serif for what was said or seen. Figtree for everything the interface says.
- **Pip the squirrel**, who keeps things and finds them later. Pip greets the person and teaches features, and never applies pressure.

## Colors

Light is the default. Night is a lamp-lit warm brown-black, not grey: the `night-*` tokens replace their light counterparts one for one.

- **Rose** (`rose`) is the only accent. Use it for the Post button, the current page, links and favourites. Never use it for decoration.
- **Ink levels** set hierarchy: `ink` for content, `ink-2` for secondary text, `ink-3` for timestamps and hints.
- **Space colours.** Each space has one of 8 colours, used only as a dot and as a soft tint. The defaults are Kind Words (rose), People (amber), Little Moments (teal) and My Wins (gold); blue, plum, green and stone are the extras. The user can change a space's colour.
- **Tag colours.** Tags are Notion-style labels with 6 soft background and text pairs, chosen from the tag's name. Each pair has a Night version.
- **Wallpaper.** Doodle strokes are drawn at about 8% opacity in light and 6% in Night, and sit only in the gaps between cards.
- **Night mode** has no shadows and dims photos slightly (`brightness(.88)`). A disabled button uses `sunk` and `ink-3`, never a faded rose.

## Typography

- **Gambetta:** page titles, memory text, names and quotes. Medium (500) for titles, regular (400) for longer memory text.
- **Figtree:** every interface label, button and timestamp. Body text is at least 16px.
- **Caveat:** only for the handwritten "who they are" line on a person, such as "my husband, six months now".
- **Dates:** every memory shows the full date and a 12-hour time, such as `Thu, 17 Dec 2026 · 9:04 PM`. Never use 24-hour time. Times use tabular numerals.
- **Quotes and ellipses:** curly quotes (“ ”) and the real ellipsis character (…).

## Layout

**Desktop: a sidebar plus content.**
- **Sidebar, top:** Post (solid rose, opens the Post page), Home, Moments, Search (Ctrl/⌘ K), Favourites, then Spaces.
  - Each space has a ⋯ menu to rename it and pick its colour.
  - Never show counts next to spaces.
  - "New space" sits last.
- **Sidebar, bottom:** after a divider, *Your journey* and *Settings* sit together as a pair, then the account row.
- **No top bar.** There is no search bar in a header and no separate "New memory" button.

**The main pages:**
- **Home:** a 680px reading column (the post box, the All / Photos / Words / Favourites filters, then memories grouped Today / Yesterday / Earlier this week / Last week / by month). Beside it is a right column with the "Remember this?" card and Pip.
- **Post page:** "What's worth keeping today?" with a large post box that already has the cursor in it. After posting, a confirmation shows with "See it on Home" and "Keep another".
- **Space page:** one compact header row (dot, name, List/Wall switch), then the post box, then a masonry wall. No description line and no tag row.
- **Moments:** a Pinterest-style board of small week pins, five columns on desktop and two on phone. A photo week shows its photo; a words-only week shows a quote card tinted with its space's colour. Nothing plays until pressed.
- **Your journey:**
  - **Totals:** memories kept, split into words and photos, plus "Year N with The Evidence".
  - **Year grid:** a year dropdown and that year's grid of 52 weeks (13 × 4, one row per quarter). Weeks with nothing kept are plain tiles, with no zero and no guilt message.
  - **Chapters:** a list down the right side.
- **Settings:** privacy, what can come back, spaces and tags, appearance, your data.

**Phone (900px and below):**
- **Navigation:** a bottom tab bar with Home, Search, a centre + Post button, Moments and Journey. The avatar opens Settings.
- **Home:** the "Remember this?" card moves above the feed.
- **Still to design:** reaching and editing spaces on the phone.

**Spacing** follows a 4px base: 4, 8, 12, 16, 24, 32, 40.

## Elevation & Depth

The app is mostly flat:
- **Cards:** one soft shadow (`0 1px 2px` plus `0 6px 20px -10px`, warm brown at low opacity).
- **Floating layers:** popovers, menus, the memory view and toasts use a stronger drop shadow.
- **Night:** no shadows at all; surfaces separate by lightness alone.

## Shapes

- **Tags:** 6px corners.
- **Controls and nav rows:** 10px.
- **Cards and post box:** 16px.
- **Remember card and the Post page's post box:** 20px.
- **Pills and buttons:** fully round.

Photos are cropped with `object-fit: cover` inside the card's corners.

## Components

**Post box (composer)**
- **Text and tags:** the text comes first. Tags sit *directly under the text* as coloured labels, followed by "Add a tag".
- **Tools row:** Photo, Space and More (`/`), plus the hint "Type / for more" and a Keep button.
- **Keyboard:** Ctrl/⌘ + Enter keeps the memory.

**`/` command menu**
- **Opening it:** typing `/` at the start of a word, or pressing More, opens a Notion-style list: Photo, Tag, Space, Kind words, A win, A person, Just words.
- **Using it:** arrow keys, Enter and Esc work. Typing after the `/` filters the list.
- **Effect of a kind:** choosing a kind adds its fields (such as "Who said it?") and picks the matching space if none is set.

**Tag picker:** a searchable popover. Pick existing tags (a check mark shows the selected ones), or type a new word to "Create" it. Backspace in the empty search removes the last tag. New tags join the current space's tag list. Each space starts with default tags and the user adds their own.

**Memory card:**
- **Header line:** full 12-hour date and the space (dot and name), with favourite and ⋯ at the right.
- **Body:** depends on the kind:
  - quote: large serif text plus "— who said it"
  - person: name plus a Caveat note plus text
  - win: "A WIN" label plus a headline plus text
  - photo: the image plus a caption
  - note: serif text
- **Tags:** under the body. Clicking a tag filters Home (or the current space) by it.
- **Kept out of Moments:** memories marked this way show a quiet line saying so.

**Drag and drop:**
- **A memory onto a sidebar space:** moves it, with Undo in the toast.
- **A tag onto a memory:** adds the tag.
- **Tags inside the post box:** drag to reorder.
- **Photos dropped anywhere:** go into the post box.

**Remember this?** One older memory at a time, never auto-playing, with Open, Another and "Not this one". It prefers the memory from one year ago this week. Memories kept out of Moments never appear here.

**Pip** is an inline SVG squirrel with a speech bubble.
- **Motion:** the tail sways and Pip blinks.
- **Click:** Pip hops and the bubble moves to the next line (a greeting, a gentle count, a feature tip, "No streaks here").
- **Reduced motion:** all of this stops when the person has asked for reduced motion.

**Toast:** a dark pill at the bottom centre. It confirms in plain words and offers Undo for moves and deletes.

## Do's and Don'ts

**Do**
- Show the full date and a 12-hour AM/PM time on every memory.
- Let every resurfacing surface be turned off, and let any single memory be kept out of Moments.
- Offer Undo for moves and deletes.
- Keep space pages and headers compact.
- Give every action a keyboard path, a visible focus ring and a touch target of at least 44px on phone.
- Respect reduced motion.
- Treat the preview as the source of truth for spacing and behaviour.

**Don't**
- Don't show counts next to spaces, streaks, or "you haven't posted in…" messages.
- Don't put tag chip rows above content or a "Tags" dropdown on Home. Tags belong under the text.
- Don't add a top search bar or a second "New memory" button.
- Don't use 24-hour time.
- Don't use cold grey or pure black and white for Night.
- Don't auto-play anything.
- Don't use Fraunces, Inter or other default-looking display faces.
- Don't send analytics on memory content.
