# The left sidebar: a two-person review

**What this is:** two principal product managers take the desktop sidebar apart, one piece at a time, then hand a junior engineer an exact list of changes. Part 1 is the argument. Part 2 is the list. Nothing has been changed yet.

**Date:** 18 Dec 2026 · **Scope:** the desktop sidebar only (brand, Post, the page list, Spaces, Your journey, Settings, the account row and its menu). The phone tab bar and the Spaces sheet are out of scope.

**⚑** = goes against [DESIGN.md](../DESIGN.md) as written, so it needs the owner's yes first.

> **Status, 18 Dec 2026:** the owner approved everything, including the four ⚑ items. **All of it is built** in the preview and the app, and written into DESIGN.md. One correction found while building: the app already drew the ⋯ dots with a 3px stroke, so they were never too thin. The fading (35% opacity) was the whole cause, and **SB-02 needed no change**. Two more things came up in testing and were fixed: the account menu is wider than the sidebar, so it now floats over the page instead of being cut off, and pressing Post no longer turns it grey.

---

## Who's arguing

| | Background | What they push for |
|---|---|---|
| **Elena** | Principal PM, 15+ years at Apple on Mac apps | Calm, restraint, the platform's habits, "it should feel like it was always there". |
| **Marcus** | Staff PM, 15+ years, most recently on the Stripe Dashboard | Speed, things you can find, density that respects the user's time, shortcuts, nothing hidden that people need. |

### What they looked at
Sidebars people rarely complain about: **Apple** Notes, Finder, Mail and Photos (source lists, collapsible sections, right-click menus, a sidebar toggle). **Notion** (⋯ and + on hover, drag to reorder, ⌘\ to collapse). **Linear** (compact rows, a workspace menu with a up/down chevron, two-key shortcuts). **Stripe Dashboard** (search with a visible shortcut, a clear active row, Settings pinned at the bottom). **Things 3** (generous and calm, the best example of a sidebar that feels like paper). **Day One** (journals as coloured rows, like our spaces).

And the installed skills: **navigation-patterns** (the active state must show more than colour; utility items stay apart from main ones; one structure everywhere), **fitts-law** (targets people use often should be big and easy to reach), **hicks-law** (fewer choices at once), **apple-design** (restraint, depth through subtle tone, motion that can be interrupted), **accessibility** (contrast of 3:1 for icons, 4.5:1 for text, visible focus).

---

## What's there today (measured, not guessed)

Measured on `localhost:3000` at 1440 × 900 and 1280 × 720, light and Night.

| Piece | Today |
|---|---|
| Sidebar | 252px wide, background `--side` (#fffdfa), 1px line on the right |
| Brand | 30px black square with a pink heart, "The Evidence" in Gambetta 22px; 20px space under it |
| Post | Solid rose, 44px tall, 10px corners, 10px gap under it |
| Page rows | Home, Moments, Search (with a `Ctrl K` key), Favourites. Each 40px tall, Figtree 15px/500, `ink-2` text, 18px icons with a 1.7 stroke |
| Current page | `rose-wash` background, rose text, weight 600, rose icon |
| "Spaces" heading | Figtree 13.5px/600, `ink-3`, 22px above it |
| Space rows | 8px colour dot, name, then a ⋯ button: 32 × 32px at **35% opacity**. The ⋯ dots are drawn as 1.7px strokes, so **each dot is about 1.7px wide**. That's why you can barely see it |
| New space | `+` and "New space" in `ink-3` |
| Bottom | A line, then Your journey (a 3 × 3 grid icon) and Settings |
| Account row | 65px tall: heart avatar, "You", "Only you can see this", a ⋯ |
| Account menu | One item, "Need to talk to someone?". **Its text is centred and wraps onto two lines**, and the menu covers Your journey |
| 1280 × 720 laptop | The sidebar is 870px tall in a 720px window. **Your journey, Settings and the account row are off the bottom.** You have to scroll the sidebar to reach Settings |

---

# Part 1: The debate

## 1. What is this sidebar for?

**Marcus:** "In the Stripe Dashboard the sidebar is a map. You glance at it, you know where everything is, you go. It's a tool."

**Elena:** "This isn't a dashboard. Ananya opens it at 11 PM after a bad day. The sidebar is the first thing she sees, and it should feel like the inside cover of a notebook, not a control panel."

**Marcus:** "Calm and findable aren't opposites. Things 3 is the proof: generous spacing and you can still find everything in a second."

**Elena:** "Agreed, Things is our north star here. Then one rule for the whole review: **every change has to make it either calmer or quicker, and never at the cost of the other.**"

**Agreed:** calm *and* quick. Things 3 for the feel; Linear and Stripe for the mechanics.

---

## 2. The ⋯ on each space (the bug the owner spotted)

**Marcus:** "First, a fact. It's not only the 35% opacity. The icon draws each dot as a stroke of 1.7px. At 35%, on cream, the dot is about 1.7px of grey at roughly 1.6:1 contrast. That fails WCAG's 3:1 for graphics. You can't see it, and that's not a matter of taste. It's broken."

**Elena:** "I'd still hide it until hover. Finder, Notes and Notion all keep row tools quiet. Seven rows of dots is noise."

**Marcus:** "Notion hides it, sure, but Notion users are power users who know to hover. Ananya isn't. And it's the only way to rename or recolour a space. A hidden door is a missing door."

**Elena:** "Then show it, but quietly. Full-strength `ink-3`, not opacity. Thicker dots. On hover it goes to `ink` with a soft round background, like a Mac toolbar button."

**Marcus:** "And the Mac habit too: right-click on a space opens the same menu. Every Mac user tries that first."

**Agreed:**
- The ⋯ is always visible in `ink-3` (about 5.7:1 on `--side`), no opacity trick.
- The dots get a stroke of 2.6 so each is about 2.6px wide.
- On row hover or focus: `ink` colour. On hover of the ⋯ itself: a 28px round `sunk` background.
- Right-click on a space row opens the same Rename and colour menu.
- **⚑** DESIGN.md says "faint until the row is hovered". This changes it to "quiet but always visible".

---

## 3. Row height and density

**Marcus:** "Rows are 40px. Linear runs around 30, Notion around 30, Finder around 28. With seven spaces we spill off a 720px laptop. Density is respect for the screen."

**Elena:** "40 is why it feels calm. At 28 we're a file manager."

**Marcus:** "Fitts's law says 32 is plenty for a mouse."

**Elena:** "And the reading level of our user says don't cram. Meet me at 36. It's still roomier than any of those apps, and it buys back 4 × 11 rows = 44px."

**Marcus:** "36 for a mouse, and keep 44 for touch screens."

**Agreed:** rows 40 → **36px** when the pointer is a mouse (`pointer: fine`); 44px stays for touch. Padding 8/10 → 7/10. The text stays 15px. The 2px gap stays.

---

## 4. The 720px laptop: Settings falls off the bottom

**Elena:** "This is the worst thing we found. On a 13-inch laptop, Settings and the account row aren't there. A Mac sidebar never hides its bottom."

**Marcus:** "Stripe pins Settings and the account at the bottom, always visible. Only the long middle part scrolls."

**Elena:** "Same in Mail: the mailboxes list scrolls; the bottom stays put. And put a soft fade at the edge where it scrolls, so she can tell there's more."

**Agreed:**
- Three zones. **Top, pinned:** brand, Post, the page rows. **Middle, scrolls:** the Spaces heading and the spaces. **Bottom, pinned:** the line, Settings, the account row.
- A 16px fade at the top and bottom of the middle zone, shown only when there's something to scroll to.
- Check: at 1280 × 720 the account row is fully visible without scrolling.

---

## 5. Where Your journey lives

**Marcus:** "On the phone, Journey is one of the five tabs. On desktop it's at the bottom next to Settings, like a preference. Same product, two different answers about how important it is. navigation-patterns calls that out directly: one structure everywhere."

**Elena:** "I put it at the bottom on purpose in the original review: it's reflective, it's for Sunday evenings, not every visit."

**Marcus:** "Then why is it a phone tab? Either it's a main place or it isn't. Settings is utility. Journey is a destination."

**Elena:** "Fine. I'll concede on consistency. Move it up under Moments, they're siblings: Moments is your weeks, Journey is your years. Settings gets the bottom to itself."

**Agreed:** **⚑** Your journey moves into the top group: Home, Moments, Your journey, Search, Favourites. The bottom keeps Settings alone above the account row.

---

## 6. Icons

**Elena:** "The Journey icon is a 3 × 3 grid. That's the universal 'apps' or 'grid view' icon. It has no scent of a journey. And Moments is a play button in a rectangle. That's a video player."

**Marcus:** "Icons don't need to be clever. They need to say the same thing as the label."

**Elena:** "Moments: two stacked photos, like an album, since the page is an album of weeks. Journey: a winding path with a dot at the end. Same 18px box, same 1.7 stroke, round caps and joins, like the rest."

**Marcus:** "And make inactive icons a step lighter than their labels. Stripe does it: the icon is `ink-3`, the word is `ink-2`. The eye reads the word first."

**Elena:** "Yes. The current page turns both rose, so the active state shows in the colour, the weight *and* the background. That's the more-than-colour rule."

**Agreed:**
- Moments icon → two stacked photos (album).
- Your journey icon → a winding path ending in a dot.
- Inactive icons `ink-2` → `ink-3`; on hover and when current, they follow the text.
- Home, Search, Favourites (heart), Settings (gear), Post (+): no change.

---

## 7. The current page

**Elena:** "Rose wash, rose text, weight 600. Good. Keep it. It's the one place the accent earns its keep."

**Marcus:** "Except on a space. You click Little Moments, the page goes teal at the top, and the sidebar row goes rose. Two colours fighting for the same idea."

**Elena:** "Finder colours the tag dot, not the row. Notion colours nothing."

**Marcus:** "Day One colours the current journal in the journal's own colour. That's what a coloured space *is*."

**Elena:** "Do it softly then: the space's own colour at 14% behind the row, `ink` text at weight 600, and the dot stays. No rose."

**Agreed:** **⚑** a current space row uses its own colour (`color-mix(var(--c) 14%, var(--surface))`) with `ink` text at 600 instead of rose. Every other page keeps rose. DESIGN.md says rose is for "the current page", so this needs the owner's yes.

---

## 8. The Spaces heading, and the "toggle"

**Marcus:** "Every sidebar we looked at lets you fold a section: Finder, Mail, Notion, Linear. Someone with ten spaces wants to fold them away."

**Elena:** "A chevron, but only when you hover the heading, like Notes. At rest, the heading just says Spaces."

**Marcus:** "Should the heading also get a + for a new space, like Notion?"

**Elena:** "No. We already have New space as the last row, and DESIGN.md wants it there. Two ways to do the same thing on one screen is Hick's law working against us."

**Marcus:** "Fine, one way. But the heading has to be a real button, so the keyboard can fold it too."

**Agreed:**
- "Spaces" becomes a button. A 12px chevron appears to the right of the word on hover or focus; it points down when open and right when folded, turning over 150ms (none with reduced motion).
- Folded or open is remembered on this device.
- When folded and she's on a space's page, that one space still shows, so she never loses where she is.
- The heading keeps its look: Figtree 13.5px/600, `ink-3`, sentence case. The space above it goes 22px → 18px.
- New space stays as the last row. No + on the heading.

---

## 9. Space rows: the small things

**Marcus:** "Long names get cut with an ellipsis but there's no way to read the whole name."

**Elena:** "A plain tooltip with the full name, only when it's actually cut off."

**Marcus:** "And let her drag spaces into her own order. Notion, Things, Finder all do it. Today the order is fixed."

**Elena:** "Yes, but careful. Dragging a *memory* onto a space already means 'move it here'. Dragging a *space* must look different: the row lifts with a soft shadow and a 2px rose line shows where it'll land."

**Marcus:** "Keyboard too: ⌥↑ / Alt↑ and ⌥↓ / Alt↓ on a focused space row."

**Elena:** "The dot is fine at 8px and sits centred under the icons above it. Leave it."

**Agreed:**
- A tooltip with the full name when a space name is cut off.
- Drag to reorder spaces, with a lift and a 2px rose drop line; ⌥↑/⌥↓ for the keyboard; the order is saved in the `library` record so it follows her.
- When a memory is dragged over a space, the row shows the space's own tint instead of a dashed outline, so "move here" reads at a glance.
- The dot: no change.

---

## 10. Search and its shortcut

**Elena:** "The `Ctrl K` box is the only bordered thing in the whole sidebar. It's chrome."

**Marcus:** "And it's the reason people find out ⌘K exists. Stripe shows its search shortcut all the time, and people use it because they see it."

**Elena:** "Keep it, then, but make it paper, not a box. No border, a `sunk` background, 11.5px, tabular figures."

**Agreed:** the key hint stays visible: border removed, `sunk` background, 11.5px/500 `ink-3`, 4px corners, 2px × 6px padding. Mac keeps showing `⌘K`.

---

## 11. Post

**Marcus:** "It's the main thing we want people to do and it's the boldest thing on the screen. Correct."

**Elena:** "One conflict: DESIGN.md says 'pills and buttons are fully round', and this one has 10px corners."

**Marcus:** "In a sidebar it reads as the first row, so the row shape is right. Stripe and Linear both square off their sidebar buttons."

**Elena:** "Agreed. Write the exception into DESIGN.md so nobody 'fixes' it later. And give it 4px more air under it, Home is pressed against it."

**Marcus:** "And a shortcut. N for a new post when she isn't typing, shown in a tooltip, the way Linear does C."

**Elena:** "Tooltip only. No second key box in the sidebar."

**Agreed:**
- Post keeps 10px corners; DESIGN.md gets a line saying the sidebar's Post is a row, not a pill.
- Space under Post: 10 → 14px.
- New shortcut **N** (only when no text field is focused) opens the Post page; the tooltip on Post says "Post · N".

---

## 12. The brand

**Elena:** "The brand is right: the mark, Gambetta, quiet. It takes 20px under it that we now need."

**Marcus:** "It's a button that goes Home, but it never shows that on hover."

**Agreed:** space under the brand 20 → 16px; on hover the brand row gets the same `sunk` background as the other rows. Mark and type: no change.

---

## 13. The account row and its menu (the "toggle down")

**Marcus:** "The ⋯ at the end of the account row says 'more actions'. Linear, Vercel and Slack all use an up/down chevron there, because it opens a menu *about you*. It's the most recognised pattern in this spot."

**Elena:** "And the menu itself is broken: the text is centred and wraps onto two lines, and it covers Your journey. That's a bug, not a debate."

**Marcus:** "And it holds one thing. A menu with one item is a button pretending to be a menu."

**Elena:** "Give it what a person would reach for there: how the app looks, Settings, help, and Sign out. Mac apps put appearance one click away."

**Marcus:** "Order by use: Appearance first, Settings, then help, then Sign out last and separated, because it's the one you don't want to hit by accident."

**Elena:** "The row is 65px. Bring it to 56. And keep 'Only you can see this', it's the nicest sentence in the sidebar."

**Agreed:**
- The ⋯ on the account row → an up/down chevron (16px, `ink-3`).
- Row height 65 → 56px (padding 10 → 8px).
- Menu fix: text left-aligned, never wraps, menu at least 240px wide, opening 8px above the row instead of over the items.
- Menu contents, in order: **Appearance** (Light · Night · Auto, as a small segmented control) · **Settings** · a line · **Need to talk to someone?** · a line · **Sign out** (only with an account).
- "You" and "Only you can see this": no change. A missing name keeps the heart avatar.

---

## 14. Folding the whole sidebar away

**Elena:** "Every Mac app with a sidebar can hide it. Reading a long memory on a small laptop, she might want the room."

**Marcus:** "Honestly, I doubt many people will use it. But it costs little: ⌘\ like Notion, and a small button that appears beside the brand on hover."

**Elena:** "Hidden completely, not an icon strip. An icon strip makes spaces into anonymous dots."

**Agreed (later):** ⌘\ / Ctrl+\ hides the whole sidebar; a sidebar button appears beside the brand on hover and at the top left of the page when it's hidden. Remembered on this device. Lowest priority.

---

## 15. Keyboard and focus

**Marcus:** "Linear's G-then-H style shortcuts are why its power users love it."

**Elena:** "Our users aren't power users. Shortcuts nobody can see are clutter in a help page."

**Marcus:** "Then only the two that matter: ⌘K for Search already exists, and N for Post. Done."

**Elena:** "And check the focus ring shows clearly on the rose-wash current row and on the rose Post button. It has to."

**Agreed:** no G-shortcuts. N for Post (see 11). The focus ring is checked on every row type, including the current row, Post, the ⋯ and the chevron.

---

## 16. Night

**Elena:** "Night is good. The midnight blue holds up."

**Marcus:** "Everything above has to be checked in Night too: the ⋯ in `night-ink-3`, the space tint on a current row, the fade at the scroll edges using the Night sidebar colour, the shortcut key on `night-sunk`."

**Agreed:** no Night-only changes; every change above gets a Night check.

---

## 17. Things they agreed to leave alone

- The width (252px), the line on the right, the sidebar's background.
- The order: Post, Home, Moments, then (with Journey moved up) Search, Favourites, Spaces, then Settings and the account row.
- The labels: "Favourites", "Spaces", "New space", "Settings", "Only you can see this".
- No counts next to spaces, ever.
- Older spaces (My Ideas, My People, I Got Through It) still show only while they hold something.
- The hover background (`sunk`) and its 0.15s change.

---

# Part 2: The change list for the engineer

Change the preview ([docs/design/preview.html](design/preview.html)) and the app (`apps/web`) together, and update [DESIGN.md](../DESIGN.md), as the project rules say. Light and Night both. Desktop only (above 900px) unless noted.

### A. Fix first (bugs)
| # | Change | From → to | Where |
|---|---|---|---|
| SB-01 | Space ⋯ visibility | `opacity: .35` → `opacity: 1`, colour `ink-2` → `ink-3` | `.nav .sdots` |
| SB-02 | ⋯ dot size | icon stroke 1.7 → **2.6** on the `more` icon wherever it marks a menu | `Icons.tsx` `more`, preview `I('more')` |
| SB-03 | ⋯ hover | row hover/focus: colour → `ink`; ⋯ hover: 28px round `sunk` background | `.sitem:hover .sdots`, `.sdots:hover` |
| SB-04 | Account menu text | centred and wrapping → left-aligned, `white-space: nowrap`, menu `min-width: 240px`, `width: max-content` | `.menu`, `.menu button` |
| SB-05 | Account menu position | covers Your journey → opens 8px above the account row | `.menu` |
| SB-06 | 720px laptop | sidebar scrolls as a whole → top and bottom pinned, only Spaces scrolls | `.side`, `Shell.tsx` structure |
| SB-07 | Scroll hint | none → 16px fade at the top/bottom of the Spaces zone, only when it can scroll | new `.side .scroll` mask |

### B. Layout and sizes
| # | Change | From → to | Where |
|---|---|---|---|
| SB-08 | Row height (mouse) | 40px → **36px**, padding 8/10 → 7/10, inside `@media (pointer: fine)` | `.nav button` |
| SB-09 | Row height (touch) | stays 44px | `@media (pointer: coarse)` |
| SB-10 | Space under the brand | 20px → 16px | `.brand` |
| SB-11 | Space under Post | 10px → 14px | `.nav .postnav` |
| SB-12 | Space above "Spaces" | 22px → 18px | `.nav .label` |
| SB-13 | Account row height | 65px → 56px, padding 10 → 8px | `.me` |
| SB-14 | Your journey ⚑ | bottom group → top group, after Moments | `Shell.tsx`, preview `navHtml()` |
| SB-15 | Bottom group | Journey + Settings → Settings alone, line above it stays | same |

### C. Colour and icons
| # | Change | From → to | Where |
|---|---|---|---|
| SB-16 | Inactive icons | `ink-2` → `ink-3`; hover and current follow the text | `.nav button svg` |
| SB-17 | Moments icon | play-in-rectangle → two stacked photos, 18px, stroke 1.7, round caps | `Icons.tsx`, preview icon set |
| SB-18 | Journey icon | 3 × 3 grid → winding path ending in a dot, same rules | same |
| SB-19 | Current space row ⚑ | rose wash + rose text → its own colour at 14% + `ink` text at 600; dot stays | `.sitem [aria-current]` |
| SB-20 | Search key | 1px border → no border, `sunk` background, 11.5px/500 `ink-3`, 4px corners, padding 2px 6px, tabular figures | `.nav kbd` |
| SB-21 | Brand hover | none → `sunk` background, like other rows | `button.brand:hover` |
| SB-22 | Memory dragged over a space | dashed outline → the space's own 14% tint | `.nav [data-space-drop].dropok` |

### D. Behaviour
| # | Change | Detail | Where |
|---|---|---|---|
| SB-23 | Right-click a space | opens the same Rename and colour menu | `Spaces()` `onContextMenu` |
| SB-24 | Fold Spaces | "Spaces" becomes a button; 12px chevron on hover/focus; down = open, right = folded; 150ms turn, none with reduced motion; remembered on this device; the current space still shows when folded | `Shell.tsx`, settings |
| SB-25 | Full name tooltip | `title` with the full name, only when the name is cut off | `.sname` |
| SB-26 | Reorder spaces | drag a space: lifts with a soft shadow, 2px rose line where it lands; ⌥↑/⌥↓ with the keyboard; order saved in `library` via `changeLibrary` | `Shell.tsx`, `library.ts` |
| SB-27 | Account row icon | ⋯ → up/down chevron, 16px, `ink-3` | `Sidebar()` |
| SB-28 | Account menu items | Appearance (Light · Night · Auto) · Settings · line · Need to talk to someone? · line · Sign out (only with an account) | `Sidebar()` menu |
| SB-29 | Post shortcut | **N** opens the Post page when no text field has focus; Post's tooltip says "Post · N" | `App.tsx` keys, `NavItem` title |
| SB-30 | Hide the sidebar | ⌘\ / Ctrl+\; a button by the brand on hover, and top left when hidden; remembered on this device | later |

### E. Checks before it's done
| # | Check |
|---|---|
| SB-31 | ⋯, chevrons and the key hint are at least 3:1 against the sidebar in light and Night; all text at least 4.5:1 |
| SB-32 | The focus ring is clearly visible on a normal row, the current row, Post, the ⋯, the Spaces chevron and the account row |
| SB-33 | At 1280 × 720 and 1440 × 900, the account row is fully visible without scrolling |
| SB-34 | A 24-character space name is cut with an ellipsis and its tooltip shows all of it |
| SB-35 | Reduced motion: no chevron turn, no lift animation |
| SB-36 | DESIGN.md updated: the ⋯ rule, Journey's place, the current-space colour, the Post corner exception, the account menu, folding Spaces |

### Order of work
1. **Today, small and safe:** SB-01 to SB-05, SB-10 to SB-13, SB-16, SB-20, SB-21, SB-25, SB-27. These are mostly CSS and fix what's visibly broken.
2. **Next:** SB-06/07 (pinned zones), SB-08/09 (row height), SB-17/18 (icons), SB-23 (right-click), SB-28 (account menu), SB-24 (fold Spaces).
3. **After the owner says yes:** SB-14/15 (Journey moves up), SB-19 (current space colour), SB-01 note in DESIGN.md.
4. **Later:** SB-22, SB-26 (reorder), SB-29 (N shortcut), SB-30 (hide sidebar).

### What the owner needs to decide
1. **The ⋯ always visible, but quiet** (SB-01) instead of "faint until hovered".
2. **Your journey moves up** into the top group (SB-14).
3. **A current space shows its own colour** instead of rose (SB-19).
4. **Rows 36px** on a mouse instead of 40px (SB-08).
