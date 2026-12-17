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
  ink-3: "#6e6364"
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
  night-paper: "#0f1218"
  night-surface: "#171b23"
  night-sunk: "#1f242e"
  night-line: "#252b36"
  night-line-strong: "#343b49"
  night-ink: "#eceae5"
  night-ink-2: "#b6bac4"
  night-ink-3: "#9197a5"
  night-rose: "#f28da0"
  night-rose-hover: "#f7a8b7"
  night-rose-wash: "#2c2130"
  night-on-rose: "#2a0f18"
  night-rose-strong: "#b9455f"
  night-tint-base: "#1b2233"
  night-space-rose: "#f093a8"
  night-space-amber: "#f0ad7e"
  night-space-teal: "#7dcbb8"
  night-space-gold: "#e6c06a"
  night-space-blue: "#93acf0"
  night-space-plum: "#c8a6ec"
  night-space-green: "#a3cf80"
  night-space-stone: "#b9b3ad"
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
  section:
    fontFamily: "Gambetta, Georgia, serif"
    fontSize: 22px
    fontWeight: "500"
    lineHeight: "1.25"
    letterSpacing: -0.01em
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

The approved, clickable reference is [docs/design/preview.html](docs/design/preview.html). Open it in a browser. The web app (`apps/web`) is built from it, and its stylesheet (`apps/web/src/styles/index.css`) is the preview's stylesheet, so change the two together. When this file and the preview disagree, the preview wins and this file gets fixed. The sample person behind the demo data is in [docs/design/persona.md](docs/design/persona.md). Earlier research and design history is in [docs/DESIGN-RESEARCH.md](docs/DESIGN-RESEARCH.md).

## Overview

**Mission:** we help people voluntarily return to meaningful memories.
**Promise:** keep something effortlessly, find it when it matters, retrieve it beautifully and privately.

The app should feel like belonging, self-efficacy, nostalgia, autonomy, saving and a personal journey. It feels like a warm paper notebook that only you can open. It is quiet: there are no streaks, no counts to keep up, no reminders and no social layer. Memories come back only when the person allows it, and hard memories can be kept out of anything that resurfaces on its own.

**The promise on a bad day.** Ananya's own words are "I need proof, on the bad days, that the good ones were real." *Ask for proof* (below) is that promise as a feature. It waits to be asked and is never offered as a nudge.

Three ideas carry the identity:
- **Warm paper and ink.** Cream paper, a dark warm ink, one rose accent. Behind the cards is a fine paper grain over a soft top-to-bottom paper tone. No pictures or doodles in the background.
- **The memory's own words.** Gambetta serif for what was said or seen. Figtree for everything the interface says.
- **Pip the panda**, slow and patient, who keeps things safe. Pip greets the person and teaches features, and never applies pressure. The current panda is a placeholder drawn in code; it should be replaced by a commissioned illustration.

## Colors

Light is the default. Night is a calm midnight blue (not grey, and no longer the warm brown, which was rejected): the `night-*` tokens replace their light counterparts one for one.

- **Rose** (`rose`) is the only accent. Use it for the Post button, the current page, links and favourites. Never use it for decoration.
- **Ink levels** set hierarchy: `ink` for content, `ink-2` for secondary text, `ink-3` for timestamps and hints.
- **Space colours.** Each space has one of 8 colours, used only as a dot and as a soft tint. Tints have fixed strengths: cards 9%, pins and text slides 17%, the top of a space's page 7%. In Night they are 4%, 7% and 4% over `night-tint-base`, so gold never turns brown.
- **Space defaults.** The defaults are Kind Words (rose), People (amber), Little Moments (teal) and My Wins (gold); blue, plum, green and stone are the extras. The user can change a space's colour.
- **Tag colours.** Tags are Notion-style labels with 6 soft background and text pairs, chosen from the tag's name. Each pair has a Night version.
- **Background.** A fine SVG noise grain over a gentle gradient (`#fbf8f4` to `#f4eee7` in light, `#121621` to `#0d1015` in Night). The Night grain is very faint so it never looks speckled.
- **Night mode** has no shadows and dims photos slightly (`brightness(.9)`). Filled rose buttons (Post, primary buttons, the phone + button) use `night-rose-strong` with white text so they don't look washed out. A disabled button uses `sunk` and `ink-3`, never a faded rose.

## Typography

- **Gambetta:** page titles, memory text, names and quotes. Medium (500) for titles, regular (400) for longer memory text.
- **Figtree:** every interface label, button and timestamp. Body text is at least 16px.
- **Caveat:** only for the handwritten "who they are" line on a person, such as "my husband, six months now".
- **Dates:** every memory shows the date with day, month and year, such as `17 Dec 2026`, plus a 12-hour time such as `9:04 PM`. On one line they read `17 Dec 2026 · 9:04 PM`. Hovering the date shows the full day name. Never show a 24-hour time. Times use tabular numerals.
- **When she doesn't know the time,** the memory shows only the date, or "Night" if she chose Last night. Never fill in a time she didn't give: a made-up time would be false evidence.
- **Section headings** (Yesterday, November 2026, Chapters): Gambetta in sentence case. Never small tracked capitals.
- **Quote size follows length:** under 62 characters is set large (34px in the feed), over 130 is set at 21px regular. The opening quote mark hangs outside the text edge.
- **Months:** always three letters, `Sep` and never `Sept`, everywhere (posts, Moments, Journey, chapters). Month headings spell the month out, with the year in `ink-3`.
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
- **Home:** a 680px reading column (the post box, then memories with Filter on the same line as the first day heading, grouped Today / Yesterday / Earlier this week / Last week / by month). Beside it is a right column with the "Remember this?" slideshow and Pip.
- **Post page:** "What's worth keeping today?" with a large post box that already has the cursor in it, and one sentence of ways to start (something someone said, something you did, someone who matters). After posting, a confirmation takes the box's place: the memory, the spaces to choose from if it has none, then "See it on Home", "Post another" and "See one it sits beside". An older memory appears only when she taps that last one, and never one kept out of Moments.
- **Space page:** one compact header row (dot, name, List/Wall switch, Filter), then the post box, then a wall. The top of the page carries a little of the space's colour. No description line and no tag row.
- **Walls** (spaces, Favourites, Search, Journey): up to three columns, newest first reading left to right. One column on a phone, so a date is never cut off. Long memories show their first 8 lines.
- **Moments:** an album of weeks grouped under month headings. Pins in a row share one height (264px, or 340px in a month with three weeks or fewer) and stretch to fill the width, so no month leaves a hole. Two to a row on phone. A photo week shows its photo, a favourite first; a words-only week shows the words large on its space's tint, with who said it. The caption is the date only, never a count. Nothing plays until a week is tapped.
- **Your journey:**
  - **Totals:** one sentence in Gambetta, "Since 8 March 2025 you've kept 99 memories: 85 in words, 14 with photos." No stat boxes and no "Year N" line.
  - **Year grid:** a year dropdown and that year's weeks as small black-and-white dots, one row per quarter (the last row takes a 53rd week). A bigger dot means more was kept. Weeks with nothing kept are hollow rings, with no zero and no guilt message. A year from before she joined is listed if she has added a memory from it. No images or colours. Hover or focus shows "Week of 2 Nov 2026 · 4 kept", or "a quiet week".
  - **Below the grid:** this week's memories, so the page is never half empty. Choosing a week shows that week. Choosing a chapter shows what she loved most from it, with Edit and "Play this chapter" ("Play this day" for a one-day event).
  - **Chapters:** her named events (see *Events* below), a list down the right side, with "Name a chapter" last.
- **Search:** Filter at the top right. With nothing typed it suggests recent searches, your 8 most used tags (plain `#tag` chips, not coloured), people in your memories, a few things to try, and three favourites.
- **Favourites:** Filter at the top right, then the wall.
- **Settings:** privacy, what can come back (including every memory kept out of Moments, each with "Let it back"), spaces and tags, appearance (Light, Night, Auto), your data.

**Addresses:** every page has its own address, so Back, Forward and refresh work, and Back returns to the same scroll position.

**Filter (every page with memories):** one Filter button at the top right of Home, Moments, Favourites, every space, Search and Journey. It opens a searchable Notion-style panel: Clear all filters, Only favourites, With photos / Words only, spaces, people, events, and tags by how often they're used. Active filters show as removable chips under the header, and the button shows a rose count. Each page keeps its own filter, like a Notion view. Clicking a tag, a person or an event on a memory filters the page you are on.

**Phone (900px and below):**
- **Navigation:** a bottom tab bar with Home, Search, a centre + Post button, Moments and Journey. The avatar opens Settings.
- **Writing is full screen:** tapping the post box opens the Post page with × and Post at the top and the tools just above the keyboard. × goes back and keeps the draft; the box on Home then shows her words and a Continue button.
- **Home:** the post box comes first. "Remember this?" becomes a slim strip under it showing one real memory, which opens the ten full screen. "Hard day? Ask for proof" sits under that.
- **Touch:** every control is at least 44px, including the slideshow buttons.
- **Spaces:** the Spaces button in the header opens a sheet with Favourites, every space (with its ⋯ menu) and New space.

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

**Post box (composer).** She writes first; organising comes later, or never. Text, then Post, always works with nothing else answered.
- **At rest:** only the question, Photo and Post.
- **While writing:** the date and time above her words; people and tags under them; then Photo, @ Person, Space, ⋯ and Post. On desktop it returns to rest when she clicks away with nothing written.
- **When:** starts at now. The menu offers Now, Last night, Yesterday and Pick a day. An older day has no time until she taps "Add a time". Future days and times are refused.
- **Space:** optional. It is filled in only when she writes from inside a space.
- **Keyboard:** Ctrl/⌘ + Enter posts the memory.
- **Nothing is lost:** words, people, tags, date and space stay in the draft while she moves around, and on this device if the tab closes. Photos are not in that saved copy yet, so leaving with photos attached asks first. The saved copy belongs to the signed-in person and is cleared at sign-out.
- **If posting fails:** "Not posted yet. Your words are safe here. Try again." Nothing is cleared until the memory is safely posted.
- **The button always says Post,** never Keep.

**Long memories**
- **Writing:** the box grows to 12 lines, then offers "Open full page".
- **In the feed:** anything over 9 lines shows 6, then "Read more", which opens the memory. Her paragraphs are kept when it is open.
- **Character count:** none until 1,000 of the 20,000 characters are left. Then a quiet "1,000 characters left", in steps of 100, exact for the last 100.
- **Over the limit:** nothing is cut. Post waits and the box says "Shorten by 150 to post".
- **Full-screen weeks** show the opening of a long memory, because a timed slide can't be read in full. Ask for proof shows all of it.

**People.** A person is not a tag.
- **Adding:** type `@` and part of a name, or press @ Person. The name stays in the sentence without the @. A new name offers "Add". "Who said it?" links a person she already has.
- **Showing:** the first mention of a person is a quiet underlined link in her words. Someone who isn't named in the words gets a plain label with a small figure, before the tags.
- **Order:** the people she keeps most often come first.

**Events.** A day or a stretch of time she has named: "Our wedding", "Between jobs". An event is not a tag and not a space. The same events are the chapters in Your journey, so she names a thing once.
- **Adding one to a memory:** type `@` and part of its name; people and events share that list. Or use `/` then Event, or Event in the reader. The name stays in the sentence without the @. A memory has one event at most.
- **A one-day event** knows its day, so it fills the day in, with no time. Taking the event off takes that day off too. A day she picked herself always stays.
- **A stretch of time** opens the calendar on those weeks and asks "Which day?". If today is inside the stretch, the memory stays at now. Never guess the day.
- **Naming one:** "Name an event" in the list opens a small form: Name, One day or A stretch of time, the day, or From and Until (empty if it's still going). Days in the future are refused, and so are two events with one name.
- **Showing:** a quiet link if it is named in her words; otherwise a plain label with a small flag, before people and tags. Dates read `1 May 2026`, `1 – 9 May 2026`, `May 2026 – Jul 2026` or `May 2026 – now`.
- **What belongs to it:** memories tagged with it, and memories from its days. Search, Filter and Journey all use that rule, except that search matches the name only on tagged ones.
- **Removing the name** never touches a memory, and has Undo.

**`/` command menu**
- **Opening it:** typing `/` at the start of a word, or pressing ⋯, opens a Notion-style list: Photo, Person, Event, Tag, Space, Kind words, A win, Someone who matters, Just words, Keep out of Moments.
- **Using it:** arrow keys, Enter and Esc work. Typing after the `/` filters the list. The `/`, `@` and `#` lists open beside the word being typed.
- **Effect of a kind:** choosing a kind adds its fields (such as "Who said it?") and picks the matching space if none is set.

**Tags** say what a memory is about. There are eight starters, and each space suggests only the ones that fit:
- **Kind Words:** Work, Courage
- **People:** none, because the person is the label
- **Little Moments:** Home, Food, Travel, Firsts
- **My Wins:** Work, Courage, Learning, Health

**Tag picker:** a searchable popover. Pick existing tags (a check mark shows the selected ones), or type a new word to "Create" it; typing searches the tags of every space. Typing `#` in the words opens the same list and moves the tag under them. Backspace in the empty search removes the last tag. New tags join the current space's list. Never remove a tag from a saved memory without asking her.
**Ask for proof** (Pip's bubble on desktop, under the strip on phone)
- **The question:** "What do you need to hear?" with four answers in her voice: that I'm good at what I do, that I'm loved, that I've been brave before, something small and good.
- **The answer:** five of her own memories, one at a time on warm paper. No timer; she turns the pages. The strongest comes last, then a closing line: "They meant every word."
- **Care:** memories kept out of Moments never appear. "More than a hard day? Talk to someone" is always on the question screen and opens the same help lines as the app's Help.

**Memory card:**
- **Paper:** kind words and wins sit on their space's tint with no shadow. Notes, people and photos sit on white.
- **Top left:** the date.
- **Top right:** the space (dot and name) and the ⋯ menu beside it. Inside a space's own page the space name is left out. The ⋯ opens Open, Add to favourites, Add a tag, Move to a space, Keep out of Moments, Delete.
- **Bottom left:** the event and people not named in the words, then tags. Three at most, then "+2", which opens the memory.
- **Bottom right:** the time and the heart. With no known time, only the heart.
- **Body:** depends on the kind:
  - quote: large serif text plus "— who said it"
  - person: name plus a Caveat note plus text
  - win: "A win" label with a star plus a headline plus text
  - photo: the image plus a caption
  - note: serif text
- **Tags:** under the body, in the bottom row. Clicking a tag filters the current page by it.
- **Kept out of Moments:** memories marked this way show a quiet line saying so.

**Reader:** the memory large, then Favourite, Edit and one ⋯ menu. Edit changes the words, who said it, the day, and the time if she knows it. Tag, Person and Event add any of them from here. Esc or a stray click never throws away an unsaved edit; only Cancel does.

**Full-screen weeks:** play on a timer with pause, and finish on a closing line ("That was 7 – 13 Dec.") rather than stopping dead.

**Drag and drop:**
- **A memory onto a sidebar space:** moves it, with Undo in the toast.
- **A tag onto a memory:** adds the tag.
- **Tags inside the post box:** drag to reorder.
- **Photos dropped anywhere:** go into the post box.

**Remember this?** A slideshow of up to ten older memories (over 30 days old), one per day. Days from this calendar week in past years come first; the rest are random. The ten stay the same for the visit; "Not this one" removes only that one, with Undo. A text slide uses its space's tint with ink text; a photo slide fills the card.
- **Timing:** each slide stays 8 to 14 seconds depending on its length, then crossfades. It holds while hovered, while focused, while its menu is open, or when paused, and doesn't move at all with reduced motion.
- **Controls:** Open, back, pause and next on the card; "Not this one", "Pick ten others" and "Watch full screen" in its ⋯ menu.
- **Why line:** each slide says why it's there ("One year ago this week", "One of your favourites") before the date.
- Memories kept out of Moments never appear here.

**Pip** is an inline SVG panda holding bamboo, with a speech bubble.
- **Motion:** Pip blinks.
- **Click:** Pip hops and the bubble moves to the next line (a greeting, a gentle count, a feature tip). "Hard day? Ask me for proof" stays under every line.
- **Reduced motion:** all of this stops when the person has asked for reduced motion.

**Toast:** a dark pill at the bottom centre. It confirms in plain words and offers Undo for moves and deletes. After posting a memory with no space from Home, it offers the spaces sorted by how well their name and tags match the words.

**Sidebar ⋯ on spaces:** faint until the row is hovered or focused, then full strength.

**First visit:** one question, "What's one thing worth keeping?", and nothing explained. "Skip for now" keeps what she typed in the post box. It shows once, and never to someone who already has memories.

**Lock:** with a passcode set, opening the app shows only the passcode screen and the tab says Notes.

**Brand:** "The Evidence" at the top left (and on the phone header) is a button that goes to Home.

## In the app

- **Where things are saved:** everything is in her account, so it follows her to another device. The post itself holds the words, photos, day, people and tags. Her spaces, her events, and each memory's time, kind, space and event are in one account record called `library`. Only the unfinished draft and this device's settings (theme, passcode, name) stay on the device.
- **With no backend:** a Vercel build without `BACKEND_URL` opens straight into the app. There is no sign-in or Sign out, everything is saved in that browser only, and the welcome page and Settings say so. "Your account" becomes "this browser". The first visit fills itself with the 100 example memories; once removed in Settings they stay removed.
- **In the preview but not in the app yet:** "Hidden memories" behind the passcode, and "Delete account". The app has "Erase everything" instead.
- **In the app but not in the preview:** the passcode form, Restore from a copy, example memories, and the sign-in pages. They use the same tokens and controls.
- **Older spaces** (I Got Through It, My People, My Ideas) show only while they still hold a memory.
- **The phone app's own native screens** (sign-in, its tab bar, quick keep) still use the earlier look. The pages inside it are the web app.

## Do's and Don'ts

**Do**
- Show the full date on every memory, and a 12-hour AM/PM time whenever she gave one.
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
- Don't use 24-hour time, and don't make up a time she didn't give.
- Don't show a running character count.
- Don't bring up an older memory after posting unless she asks.
- Don't use cold grey, pure black or the old warm brown for Night.
- Don't auto-play anything except the Remember this? slideshow, and that one must pause on hover, focus and its pause button, and stop with reduced motion. Full-screen players start only when tapped.
- Don't put pictures or doodles in the page background.
- Don't use Fraunces, Inter or other default-looking display faces.
- Don't send analytics on memory content.
