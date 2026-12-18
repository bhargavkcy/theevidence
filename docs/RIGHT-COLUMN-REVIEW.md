# The right column on Home: review

**Date:** 18 Dec 2026
**In the room:**
- **Principal Product Designer, Google (PD).** Material and Google Photos background. Leads with layout, sizes and systems.
- **UX Researcher, Meta (UXR).** Facebook Memories and Instagram background. Leads with behaviour, emotion and what people do on a hard day.

**Status:** the owner approved everything up front. The decisions below are built in `apps/web` and `docs/design/preview.html`, and DESIGN.md is updated.

---

## 1. What is there today

Measured in the app at 1280×720, 1440×900 and 1920×1080, with the left sidebar open and thin.

| Part | Today |
|---|---|
| Column | 316px wide (280px from 900 to 1100px), sticky 36px from the top, 18px between its parts. Home only. |
| Remember this? | A 316×395 (4:5) slideshow of up to ten older memories. A photo fills the card edge to edge (`object-fit: cover`), with the words laid over its lower part on a dark gradient. |
| Pip | A speech bubble (note plus "Hard day? Ask me for proof") with an 86×92 panda standing to its right, below the bubble's tail. Tap Pip for another note. |
| Pip off | A bordered "Hard day? Ask for proof" row, with an extra 16px above it. |

**Problems found by measuring and looking:**

1. **A dead gutter.** The feed stops at 680px but its grid column keeps growing, so at 1440px and wider there is **104px of nothing** between the feed and the column. It reads as two unrelated pages.
2. **Screenshots are cropped and covered.** A chat screenshot, the most common photo in this app, is cut down the middle by `cover`. Then the memory's own words are printed over the screenshot's words. Neither can be read (seen on "A parent wrote to me…").
3. **Pip floats apart.** The bubble is a card and Pip is a small drawing outside it, lower and to the right. Their bottom edges don't line up. Pip looks like a sticker someone left behind, not part of the design.
4. **The hard-day door is a link inside a speech bubble.** The single most important action in the column has the weakest look.
5. **Pip off adds a stray 16px** on top of the column's own gap.
6. When the left sidebar goes thin, the column itself is fine: it moves with the page. The dead gutter (1) moves with it, so the gutter is the thing to fix, not the motion.

---

## 2. The debate

### Question 1: what should the column contain? Enhance it or start again?

**PD:** I'll argue for starting again, to test it. Here is a from-scratch version, *The keepsake box*: a stack of three memories you flip like cards, with Pip sitting on the box's lid.

```
 ┌──────────────────────────┐
 │   (Pip on the lid)       │
 │ ╭────────────────────╮   │
 │ │ ╭──────────────────╮╮  │   three memories stacked,
 │ │ │ "Calm, clear,    ││  │   flip with ← →
 │ │ │  kind."          ││  │
 │ │ │ 21 Nov 2026      ││  │
 │ │ ╰──────────────────╯│  │
 │ ╰─────────────────────╯  │
 │ [ Hard day? Ask for proof ]
 └──────────────────────────┘
```

**UXR:** It's charming, and I'd still say no. Our research at Meta on resurfacing (Memories, On This Day) points one way. What makes people come back is **one memory, large, with a reason** ("2 years ago this week"). It isn't a pile. A stack says "you have a backlog", which is close to guilt. Also, Remember this? is the one moving thing DESIGN.md allows, and people already know how to use it. Starting again throws away a working habit.

**PD:** Fair. Then the structure stays, two jobs in this order:
1. **Look back:** Remember this?
2. **A way in on a hard day:** Pip, and Ask for proof.

Each part gets rebuilt, though. The problems are all in how the parts are made, not in what they're for.

**UXR:** Agreed. I'd add no third block. People have suggested stats, streaks, "On this day" as a second widget, quote of the day and weather. Stats and streaks break the no-guilt rule. A second look-back widget competes with the first. The others are filler. Two blocks.

**Decision:** **enhance, don't revamp.** Two blocks, rebuilt (the change list below).

### Question 2: should the column be on every page?

**PD:** My instinct from Google Photos is consistency: same chrome everywhere. Then I measured. Favourites, spaces and Search are three-column walls. A 316px column drops them to two cramped columns at 1280px.

**UXR:** And repetition kills meaning. If Remember this? is on every page, it becomes wallpaper. On Home it's a gift. Page by page:

| Page | Column? | Why |
|---|---|---|
| **Home** | **Yes** | One 680px reading column leaves room. Home is where she arrives, so it's the right place for "here's one from before". |
| Favourites | No | It's a wall and needs the width. It's already a look back. |
| Moments | No | Moments *is* the look back. A slideshow beside it would repeat it. |
| A space | No | A wall. The space's own colour should own the page. |
| Search | No | She's looking for something specific. A moving slideshow pulls her eye away. |
| Your journey | No | It already has its own right column (chapters). |
| Post page | No | One job: writing. Nothing moves while she writes. |
| Settings | No | Utility. |

**PD:** One thing has to survive: **Ask for proof must stay reachable** when the column isn't there. It is, through Home and the phone's door row, and the reader is one tap from Home. I'd keep it that way rather than repeat the column.

**Decision:** **Home only.**

### Question 3: which animal?

**PD:** The panda reads "calm" and is well loved, but it has nothing to do with *keeping*. It also comes with strong existing associations: a wildlife charity's logo and a famous film franchise. A mascot should explain the product without words.

**UXR:** Candidates we tested in the room, scored on warmth, meaning and drawability at 88px:

| Animal | Warmth | Meaning for a memory keeper | At 88px | Notes |
|---|---|---|---|---|
| Panda (now) | High | Weak: slow, calm | Good | Strong outside associations |
| Elephant | Medium | "Never forgets" | Poor: big shape, small size | Heavy, a little cold |
| Squirrel | Medium | Stores things for later | Good | Reads as hoarding, anxious |
| Owl | Medium | Wisdom | Good | Teacherly, judges you |
| **Sea otter** | **High** | **Keeps a favourite stone in a pocket under its arm all its life; holds hands while sleeping so it doesn't drift away** | **Good** | **The product's promise as a true animal fact** |

**PD:** The otter wins on meaning, and it gives Pip a prop that *is* the product: a small stone with a heart on it, held to the chest. The name **Pip** still fits (a pip is a small seed you keep).

**Decision:** **Pip becomes a sea otter holding a heart-marked stone.**

---

## 3. Detail check (size, spacing, motion)

**PD and UXR together, measured:**

- **Width:** keep 316px. It matches a three-column wall's single column (so a memory is the same width here as on a wall), and leaves the feed its full 680px from 1440px up. Keep 280px from 900 to 1100px.
- **The pair:** the feed (up to 680px) and the column sit **40px apart as one block, centred in the page**. That removes the 104px dead gutter. At 1280px with the sidebar open, the feed gives way first (584px) and the column never shrinks.
- **Height:** the slideshow goes from 4:5 to **3:4 (316×421)**, so a photo has room above its words. The column is then about 36 + 421 + 18 + 168 = 643px, which fits a 720px laptop screen. Below 700px of window height it goes back to 4:5.
- **Top:** sticks 36px from the top, level with the post box. It doesn't scroll with the feed.
- **Thin left sidebar:** the feed and column move together as one centred block, over the same 0.22s as the sidebar. Nothing inside the column reflows. The column's width doesn't change; only its position does.
- **Night:** both blocks use `surface`. The otter's browns read on midnight blue (checked).
- **Motion:** only the slideshow moves by itself. Pip blinks, and hops once when tapped. Reduced motion turns these off, as now.

---

## 4. The change list (all approved, all built)

| # | Change | Why |
|---|---|---|
| RC-01 | The feed and the column sit 40px apart. *Changed 18 Dec 2026:* instead of a centred block, the feed now fills up to the column inside the same page frame as every other page (`minmax(0,1fr) 316px`), because the centred block started 32px right of every other page. | Removes the 104px dead gutter and the sideways jump between pages. |
| RC-02 | A photo slide shows the **whole** photo, framed on a blurred, dimmed copy of itself, with the words **beneath** it, never on top. | Screenshots stay readable, and so do the words. |
| RC-03 | The slideshow card is 3:4 (4:5 under 700px of height). The words on a photo slide show at most 3 lines. | Room for the photo; still fits a 720px screen. |
| RC-04 | Pip is one card: Pip on the left, the note on the right, and "Hard day? Ask for proof" as a full-width row along the card's bottom. | One object, aligned, with the hard-day door looking like a door. |
| RC-05 | Pip is a sea otter holding a stone marked with a heart. Tapping Pip still gives the next note, with a hop; the stone lifts a little. The panda's line becomes an otter fact. | Meaning: Pip keeps things, like her memories. |
| RC-06 | With Pip off, the proof row sits at the column's own 18px gap. | Removes the stray 16px. |
| RC-07 | The column stays on Home only (see the table). | Walls need the width, and repetition kills meaning. |
| RC-08 | DESIGN.md: *Pip* and the *Home* layout updated. | Keeps the spec true. |

**Turned down:** a stack of memories (feels like a backlog), stats or streaks (guilt), a second look-back widget (competes), a column on every page (wallpaper, and the walls get squeezed), Pip reacting to what she wrote (that is analysis of her content, which the product never does).
