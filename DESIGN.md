---
# gstack: design-md-format=spec
name: Myraa
description: A private place to keep meaningful memories and return to them by choice.
colors:
  # The Myraa palette, approved 18 Dec 2026
  iguana-green: "#73b682"
  blue-gray: "#62a8cb"
  deep-saffron: "#ff9933"
  dark-slate-gray: "#2a4954"
  raisin-black: "#272626"
  paper: "#f7f6f2"
  surface: "#fffefb"
  sunk: "#efeee9"
  line: "#e4e3dd"
  line-strong: "#cfcec7"
  ink: "#272626"
  ink-2: "#4c5150"
  ink-3: "#5f6766"
  brand: "#2a4954"
  brand-hover: "#1f3840"
  brand-wash: "#e3edf0"
  on-brand: "#ffffff"
  accent: "#ff9933"
  accent-ink: "#9a5208"
  accent-wash: "#fff0e0"
  space-saffron: "#f08a2c"
  space-blue-gray: "#4f97bd"
  space-iguana: "#5fa872"
  space-gold: "#c99a24"
  space-slate: "#2a4954"
  space-lilac: "#8c79b3"
  space-olive: "#8fa84a"
  space-stone: "#857f7a"
  hand: "#3d6f80"
  ok: "#3f7f55"
  danger: "#b3402a"
  night-paper: "#0e181c"
  night-surface: "#15232a"
  night-sunk: "#1c2d34"
  night-line: "#23363e"
  night-line-strong: "#31484f"
  night-ink: "#eef0ee"
  night-ink-2: "#b4c2c5"
  night-ink-3: "#8da0a5"
  night-brand: "#62a8cb"
  night-brand-hover: "#86bdd8"
  night-brand-wash: "#17303b"
  night-on-brand: "#0c1a20"
  night-accent: "#ffa552"
  night-tint-base: "#182a31"
  night-space-saffron: "#ffa552"
  night-space-blue-gray: "#86bdd8"
  night-space-iguana: "#8fcc9f"
  night-space-gold: "#e8c060"
  night-space-slate: "#7fa3b3"
  night-space-lilac: "#b9a7dd"
  night-space-olive: "#b5cc78"
  night-space-stone: "#b5b0ab"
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
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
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
    backgroundColor: "{colors.brand-wash}"
    textColor: "{colors.brand}"
    rounded: "{rounded.control}"
---

# Myraa

The approved, clickable reference is [docs/design/preview.html](docs/design/preview.html). Open it in a browser. The web app (`apps/web`) is built from it, and its stylesheet (`apps/web/src/styles/index.css`) is the preview's stylesheet, so change the two together. When this file and the preview disagree, the preview wins and this file gets fixed. The sample person behind the demo data is in [docs/design/persona.md](docs/design/persona.md). Earlier research and design history is in [docs/DESIGN-RESEARCH.md](docs/DESIGN-RESEARCH.md).

## Overview

**Mission:** we help people voluntarily return to meaningful memories.
**Promise:** keep something effortlessly, find it when it matters, retrieve it beautifully and privately.

The app should feel like belonging, self-efficacy, nostalgia, autonomy, saving and a personal journey. It feels like a warm paper notebook that only you can open. It is quiet: there are no streaks, no counts to keep up, no reminders and no social layer. Memories come back only when the person allows it, and hard memories can be kept out of anything that resurfaces on its own.

**The promise on a bad day.** Ananya's own words are "I need proof, on the bad days, that the good ones were real." *Ask for proof* (below) is that promise as a feature. It waits to be asked and is never offered as a nudge.

Three ideas carry the identity:
- **Paper, slate and saffron.** Soft paper, Raisin Black ink, Dark Slate Gray for the product's own voice, and Deep Saffron for what she loves. Behind the cards is a fine paper grain over a soft top-to-bottom paper tone. No pictures or doodles in the background.
- **The memory's own words.** Gambetta serif for what was said or seen. Figtree for everything the interface says.
- **Pip the duck**, a soft white duck in a knitted Deep Saffron scarf with slate stripes, who keeps things safe. Pip greets the person and teaches features, and never applies pressure. Pip is drawn in code; it should be replaced by a commissioned illustration. (The owner chose the duck on 18 Dec 2026, after the panda and the otter.)

## Colors

The palette is Iguana Green `#73b682`, Blue-Gray `#62a8cb`, Deep Saffron `#ff9933`, Dark Slate Gray `#2a4954` and Raisin Black `#272626`. Light is the default. Night is a deep slate (not grey, not brown, not the old midnight blue): the `night-*` tokens replace their light counterparts one for one.

**The ratio, 60 · 30 · 10:**
- **60% neutral.** Paper, surfaces, lines. Soft and slightly cool so the slate and saffron read clearly.
- **30% Dark Slate Gray and Raisin Black.** Raisin Black is all text (`ink`). Dark Slate Gray (`brand`) is the product's voice: the Post button, the current page, links, switches, selected states, the filter count, focus rings and the logo's square. In Night, `brand` becomes Blue-Gray with dark text, so it stays visible on deep slate.
- **10% accents.** Deep Saffron (`accent`) only for what she loves and needs: favourite hearts, the logo's heart, the avatar, and the "Hard day? Ask for proof" row (`accent-wash` with `accent-ink`, which passes contrast as text). Iguana Green and Blue-Gray appear as space colours, tags and success, never as large surfaces.
- Saffron is never used for text on white (2:1); use `accent-ink`. Blue-Gray is never text on paper; it's a fill.
- The one exception to these roles: when she is on a space's page, that space's sidebar row wears the space's own colour (see *Sidebar*).
- **Ink levels** set hierarchy: `ink` for content, `ink-2` for secondary text, `ink-3` for timestamps and hints.
- **Space colours.** Each space has one of 8 colours, used only as a dot and as a soft tint. Tints have fixed strengths: cards 9%, pins and text slides 17%, the top of a space's page 7%. In Night they are 4%, 7% and 4% over `night-tint-base`, so gold never turns brown.
- **Space defaults.** The defaults are Kind Words (Saffron), People (Blue-gray), Little Moments (Iguana) and My Wins (Gold); Slate, Lilac, Olive and Stone are the extras. The user can change a space's colour.
- **Tag colours.** Tags are Notion-style labels with 6 soft background and text pairs, chosen from the tag's name. Each pair has a Night version.
- **Background.** A fine SVG noise grain over a gentle gradient (`#faf9f6` to `#f2f1ec` in light, `#102026` to `#0b1417` in Night). The Night grain is very faint so it never looks speckled.
- **Night mode** has no shadows and dims photos slightly (`brightness(.9)`). Filled buttons (Post, primary buttons, the phone + button) are Blue-Gray with `night-on-brand` text. A disabled button uses `sunk` and `ink-3`, never a faded brand colour.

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
- **Sidebar, top:** the brand with the ☰ button at its right, then Post (solid slate, opens the Post page), Home, Favourites, Search (Ctrl/⌘ K), Moments.
- **Sidebar, middle:** after a thin line, the Spaces heading (the space tile icon, "Spaces", and + to add a space), then the spaces.
  - Each space has a ⋯ menu to rename it, pick its colour, or delete it. Right-clicking the row opens the same menu. Deleting a space that holds memories asks first ("Its memories stay. They just won't be in a space."), and the toast offers Undo. The last space can't be deleted.
  - Never show counts next to spaces.
- **Sidebar, bottom:** after a divider, the account row. Your story, Chapters and Settings live in its menu, not in the sidebar.
- **Scrollbars are thin and quiet:** `--line-strong` on a clear track, in light and night alike. Never the system's thick grey bar with arrows.
- **Nothing in the sidebar scrolls.** The page changes beside it with a short cross-fade while the sidebar stays still. (Only a window under 640px tall lets it scroll.)
- **Thin sidebar:** ☰ (or Ctrl/⌘ + \) folds it to a 68px rail of icons: ☰, Post, Home, Favourites, Search, Moments, the Spaces icon, and the avatar at the bottom. Each icon names itself as a tooltip. The Spaces icon opens the full sidebar with every space showing. Remembered on this device.
- **One page frame:** every page's content starts at the same left edge and ends at the same right edge (40px in from the page, 1100px at most, centred), and its title sits 36px from the top. Home's feed starts where a wall starts and its right column ends where a wall ends, so nothing jumps sideways between pages. Under a page's header, content starts 24px down.
- **No top bar.** There is no search bar in a header and no separate "New memory" button.

**The main pages:**
- **Home:** a reading column (the post box, pinned at the top while the feed scrolls under it, with a `line-strong` rule beneath it, like a timeline's header; then memories with Filter on the same line as the first day heading, grouped Today / Yesterday / Earlier this week / Last week / by month). Beside it, 40px away, is a 316px right column with the "Remember this?" slideshow and Pip. The feed fills the space up to the column (744px at most), so there is never a gap between them. The column sticks 36px from the top, level with the post box. **It is on Home only:** Favourites, spaces and Search are walls that need the width, Moments already is the look back, Journey has its own column, and Post and Settings have one job each.
- **Post page:** "What's worth keeping today?" with a large post box that already has the cursor in it, and one sentence of ways to start (something someone said, something you did, someone who matters). After posting, a confirmation takes the box's place: the memory, the spaces to choose from if it has none, then "See it on Home", "Post another" and "See one it sits beside". An older memory appears only when she taps that last one, and never one kept out of Moments.
- **Space page:** one header row (the space's tile at title size (34px, the same tile as the sidebar), the name at full title size, List/Wall switch, Filter), then 24px, then the post box as wide as the wall (680px in List), then the wall 24px below. The top of the page carries a little of the space's colour. No description line and no tag row.
- **Walls** (spaces, Favourites, Search, Journey): up to three columns, newest first reading left to right. One column on a phone, so a date is never cut off. Long memories show their first 8 lines.
- **Moments:** an album of weeks grouped under month headings. Pins in a row share one height (264px, or 340px in a month with three weeks or fewer) and stretch to fill the width, so no month leaves a hole. Two to a row on phone. A photo week shows its photo, a favourite first; a words-only week shows the words large on its space's tint, with who said it. The caption is the date only, never a count. Nothing plays until a week is tapped. Each month heading has "Play this month" on its right, which plays that month's weeks oldest first and ends on "That was November." (or "That's your month so far.").
- **Your story:**
  - **Totals:** one sentence in Gambetta, "Since 8 March 2025 you've kept 99 memories: 85 in words, 14 with photos." No stat boxes and no "Year N" line.
  - **Year grid:** a year dropdown and that year's weeks as small black-and-white dots, one row per quarter (the last row takes a 53rd week). A bigger dot means more was kept. Weeks with nothing kept are hollow rings, with no zero and no guilt message. A year from before she joined is listed if she has added a memory from it. No images or colours. Hover or focus shows "Week of 2 Nov 2026 · 4 kept", or "a quiet week".
  - **Below the grid:** this week's memories, so the page is never half empty. Choosing a week shows that week. Choosing a chapter shows what she loved most from it, with Edit and "Play this chapter" ("Play this day" for a one-day event).
  - **Chapters:** her named events (see *Events* below), a list down the right side, with "Name a chapter" last.
- **Chapters:** its own page, opened from the account menu under Your story. Title "Chapters", "The days and stretches of time you’ve named." beneath it, Filter at the top right. On the left, the chosen chapter (the latest one until she picks another) with Edit, "Play this chapter" ("Play this day" for a one-day event) and every memory from it as a wall, newest first. The same chapter list as Journey sits on the right.
- **Search:** no Filter button; the search box is the filter. With nothing typed it shows recent searches, then "Your most used tags" (top 5, plain `#tag` chips, not coloured) and "People in your memories" (top 5) side by side, then "From your favourites". Max width 820px.
- **Favourites:** Filter at the top right, then the wall.
- **Settings:** privacy, what can come back (including every memory kept out of Moments, each with "Let it back"), spaces and tags, appearance (Day, Night, Auto, and Pip on Home), your data, Recently deleted, Your account, On your phone, and Help ("Need to talk to someone?").
  - **Recently deleted:** one closed row at the very end, a bin icon and "Bin", with "Deleted memories wait here for 30 days, then they’re gone for good." beneath it and an Open button. Only when opened does it show the same list as Kept out of Moments: each memory's gist, "Deleted 16 Dec 2026" under it, and a Restore link. Restoring says "It’s back where it was." With nothing there: "Nothing deleted in the last 30 days."
  - **Your account:** Your name ("What Pip calls you."), Username ("Letters, numbers, dots or underscores."), Email (shown, not edited), Password ("Changing it signs you out on your other devices." and a "Change…" link that opens the current and new password fields in the row), and Sign out. Name and username are 180px inputs on the right of their row and save when she leaves the field. A problem shows in danger red under the row's text, in plain words: "That username is taken. Try another one." With no backend the group is called "You" and holds only the name.
  - **On your phone:** one row, "Get the Android app", with "Android may ask you to allow installs from this browser." beneath it and a ghost Download button that fetches `myraa.apk` from the latest GitHub release. On iPhone or iPad the row is "Get Myraa on your iPhone" with "In Safari, tap Share, then Add to Home Screen." and no button (iPhones can't install from a link). Hidden inside the phone app and once Myraa is opened from the home screen.

**Addresses:** every page has its own address, so Back, Forward and refresh work, and Back returns to the same scroll position.

**Filter (every page with memories):** one Filter button at the top right of Home, Moments, Favourites, every space, Journey and Chapters. The panel is 272px wide and lines its right edge up with the button, so it never leaves the page. It opens a searchable Notion-style panel headed with the page's name ("In Kind Words"), offering **only what that page's own memories hold**, worked out fresh each time it opens, most used first, in labelled groups: Show (Only favourites, With photos, Words only), Spaces, Chapters, People, Tags. A space page has no Spaces group, and Favourites has no Only favourites. A switch that would change nothing isn't offered (no With photos when every memory has photos). A choice already picked always stays so it can be taken off. Active filters show as removable chips under the header, and the button shows a brand-coloured count. Each page keeps its own filter, like a Notion view. Clicking a tag, a person or an event on a memory filters the page you are on.

**Phone (900px and below):**
- **Navigation:** a bottom tab bar with Home, Spaces, a centre + Post button, Moments and Journey. The header has Myraa on the left, then Search and the avatar on the right. Tapping Myraa while on Home reloads it. The avatar opens Settings; tapping it again closes Settings and returns to the page she was on.
- **Feels like an app:** no scrollbar and no whole-page bounce. The header grows by the status bar's height (`env(safe-area-inset-top)`), so nothing shows above it.
- **Writing is full screen:** tapping the post box opens the Post page with × and Post at the top and the tools just above the keyboard. × goes back and keeps the draft; the box on Home then shows her words and a Continue button.
- **Home:** the post box comes first, and stays pinned under the top bar while the feed scrolls under it. "Remember this?" becomes a slim strip under it showing one real memory: tapping the strip opens the ten full screen from that one, and its arrow (its own 44px button) shows the next memory instead. "Hard day? Ask for proof" sits under that. Both follow the "Remember this?" switch in Settings: off hides both. The switch is off by default on a phone and on by default on a computer, until she flips it; her choice then holds on that device.
- **Touch:** every control is at least 44px, including the slideshow buttons. Tags, people names and switches keep their look and get a larger invisible tap area. Journey shows a quarter as two rows of seven weeks, so each week is about 50px wide. The Post prompts sit on 44px lines. A text box is at least 44px tall with 16px text, so the iPhone never zooms in.
- **Settings** has no Spaces and tags section on a phone; spaces are edited from the Spaces sheet.
- **Spaces:** the Spaces tab opens a sheet with Favourites, every space (with its ⋯ menu) and New space.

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
- **A photo's own date:** when the first photo says when it was taken (its EXIF date) and she hasn't set a day, that day fills in, with the photo's time. A photo that doesn't say leaves it at now. A photo from today changes nothing.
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

**Events (called chapters everywhere she can see).** A day or a stretch of time she has named: "Our wedding", "Between jobs". The interface always says *chapter*: "Name a chapter", Chapter in the `/` menu and the reader, "People and chapters" in the `@` list. A chapter is not a tag and not a space. The same ones are the chapters in Your story, so she names a thing once. (The code and this file still call them events.)
- **Adding one to a memory:** type `@` and part of its name; people and events share that list. Or use `/` then Event, or Event in the reader. The name stays in the sentence without the @. A memory has one event at most.
- **A one-day event** knows its day, so it fills the day in, with no time. Taking the event off takes that day off too. A day she picked herself always stays.
- **A stretch of time** opens the calendar on those weeks and asks "Which day?". If today is inside the stretch, the memory stays at now. Never guess the day.
- **Naming one:** "Name an event" in the list opens a small form: Name, One day or A stretch of time, the day, or From and Until (empty if it's still going). Days in the future are refused, and so are two events with one name.
- **Showing:** a quiet link if it is named in her words; otherwise a plain label with a small calendar, before people and tags. Dates read `1 May 2026`, `1 – 9 May 2026`, `May 2026 – Jul 2026` or `May 2026 – now`.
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
**Ask for proof** (the row along the bottom of Pip's card on desktop, under the strip on phone)
- **The question:** "What do you need to hear?" with four answers in her voice: that I'm good at what I do, that I'm loved, that I've been brave before, something small and good.
- **The answer:** five of her own memories, one at a time on warm paper. No timer; she turns the pages. The strongest comes last, then a closing line: "They meant every word."
- **Fewer than five:** she gets the ones she has, and the closing line adds "Every time someone says it, keep it here. It'll be waiting next time." With none at all, the question screen says so and asks her to try another. Never an empty screen, never "you haven't kept enough".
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

**Reader:** the date in short form ("Thu 17 Dec 2026 · 10:40 PM"; no time if she gave none), the memory large, then one row of icons only between two lines, 12px apart (8px on a phone): Favourite (heart), Edit (pencil), Move to a space (a folder with an arrow), Keep out of Moments (an eye crossed out; an open eye to let it back), and Delete (red bin) alone at the far right. The words are kept for screen readers and as tooltips. Tag, Person and Chapter after the tags are icons only too. Desktop: 40px buttons with 20px icons, 36px add buttons, 24px corners. Phone: 44px with 22px icons, 44px add buttons, 28px corners. The window is rounded on every side and draws no scrollbar. Its top row (date and time, the space, and × on the same line) stays pinned while a long memory scrolls under it. In "Around this time" each memory shows its date and time on a small line above at most two lines of its words. No ⋯ menu. At the very end, "Around this time", folded until she clicks its heading (a chevron turns), lists up to three memories from the same week (nearest first, never ones kept out of Moments) with "Play this week". It sits after everything else, so it's there when she looks and never pushed at her. It isn't shown on a memory kept out of Moments. Edit changes the words, who said it, the day, and the time if she knows it. Tag, Person and Event add any of them from here. Esc or a stray click never throws away an unsaved edit; only Cancel does.

**Full-screen weeks:** play on a timer with pause, and finish on a closing line ("That was 7 – 13 Dec.") rather than stopping dead.

**Drag and drop:**
- **A memory onto a sidebar space:** moves it, with Undo in the toast.
- **A tag onto a memory:** adds the tag.
- **Tags inside the post box:** drag to reorder.
- **Photos dropped anywhere:** go into the post box.

**Remember this?** A slideshow of up to ten older memories (over 30 days old), one per day. Days from this calendar week in past years come first; the rest are random. The ten stay the same for the visit; "Not this one" removes only that one, with Undo. The card is 3:4 (4:5 in windows under 700px tall). A text slide uses its space's tint with ink text. A photo slide shows the whole photo, never cropped, framed on a dark blur of itself, with the words beneath it (at most 3 lines), so a screenshot and her words are both readable.
- **Timing:** each slide stays 3 seconds, then slides left as the next one comes in from the right (0.7s). It holds while hovered, while focused, while its menu is open, or when paused, and doesn't move at all with reduced motion.
- **Controls:** Open, back, pause and next on the card; "Not this one", "Pick ten others" and "Play them all" in its ⋯ menu. When the slide has a person or a chapter, the menu also offers "Not memories with Priya" and "Not from Between jobs": every memory with them is kept out of Moments at once, with one Undo, and each can be let back in Settings.
- **Hard weeks stay away:** a week that holds a memory kept out of Moments never comes back here, so a good memory never brings the hard one with it ("one year ago this week").
- **Why line:** each slide says why it's there ("One year ago this week", "One of your favourites") before the date.
- Memories kept out of Moments never appear here.

**Pip** is one card: the duck (88px) on the left, the note on the right, and "Hard day? Ask for proof" as a full-width saffron-wash row along the bottom.
- **Motion:** Pip blinks and the scarf's end sways.
- **Click:** Pip hops, a wing lifts, and the note moves to the next line (a greeting, a gentle count, a feature tip). The proof row never changes.
- **Reduced motion:** all of this stops when the person has asked for reduced motion.
- **Pip on Home** can be turned off in Settings, under Appearance. Ask for proof never goes with Pip: on desktop the right column then shows the same quiet "Hard day? Ask for proof" row the phone has. It follows the "Remember this?" switch instead: turning that off hides Ask for proof everywhere on Home.

**Toast:** a dark pill at the bottom centre. It confirms in plain words and offers Undo for moves and deletes. After a delete it leaves after one second; it stays while a mouse rests on it or a key has focus in it (a tap never holds it). After posting a memory with no space from Home, it offers the spaces sorted by how well their name and tags match the words.
- **Two calm notes, app only:** after this browser's store is upgraded, once: "N older memories couldn't be opened. They're kept safely on this device." A restore that stops partway: "Restored N memories so far. It didn't all come through this time. Run Restore again in a few minutes to finish; what's already here won't be added twice." No blame, no error styling: the same toast.

**Sidebar.** Taken from the sidebar review (docs/SIDEBAR-REVIEW.md, approved 18 Dec 2026).
- **Rows:** 36px with a mouse, 44px on a touch screen. Text 15px/500 in `ink-2`; its icon one step quieter in `ink-3`, level with the text on hover and on the current page. Pressing a row darkens it to `line`.
- **Icons:** Moments is two stacked photos (an album); a chapter is a calendar with a range marked on it (a day or a stretch of time), never a flag; Your story is a winding path ending in a dot; Spaces is a rounded square with a circle in it, the same shape as each space's tile. 18px, stroke 1.7, round caps. Icons come from React Icons (the Lucide set, `react-icons/lu`); the preview inlines the same paths. Every icon, space tile and the avatar share one centre line.
- **Current page:** brand wash, brand text, weight 600. A space's own row instead takes its colour at 14% (12% in Night) with `ink` text at 600.
- **Space ⋯:** always visible in `ink-3` (about 5.7:1, never faded with opacity), `ink` when the row is hovered or focused, and a 28px round `sunk` background on its own hover.
- **Spaces heading:** a 36px row like the others, with the tile icon, in `ink-3` at 13.5px/600, and + at its right. A small chevron appears on hover or focus (and stays while folded) and folds the list away. Folded, only the space she is on still shows. Remembered on this device.
- **Reordering spaces:** drag a space up or down (it fades while lifted, and a 2px brand line shows where it will land), or Alt/⌥ + ↑/↓ on a focused space. The order is saved in her account. A memory dragged over a space tints that row in the space's colour.
- **Long names:** cut with an ellipsis, with the full name as a tooltip only when cut.
- **Search key:** `⌘K` or `Ctrl K` on a `sunk` chip, no border, 11.5px.
- **Post:** keeps 10px corners in the sidebar because it is the first row, not a free-standing pill. 10px under it. The tooltip says "Post · N".
- **Brand:** goes Home; on hover it gets the row background.
- **Account row:** 56px, avatar, name (or "You"), "Only you can see this", and a single up chevron. It wears a brand ring on the avatar while Your story, Chapters or Settings is open. Its menu opens 8px above it, exactly as wide as the row: Appearance with Day · Night · Auto beneath it (Day is the default), Your story, Chapters, Settings, and Sign out when there is an account. "Need to talk to someone?" lives in Settings → Help.
- **Shortcuts:** N opens the Post page (when no field has focus). Ctrl/⌘ + \ makes the sidebar thin or opens it again.

**Share.** One memory becomes a picture she can post or send: a keepsake postcard. It is drawn on her device; nothing is uploaded.
- **Where:** the share icon after the heart in the memory window, "Share" after the favourite row in each card's ⋯ menu, and a share button in the slideshow's top bar (it pauses the slideshow; Play carries on).
- **The picture:** a `paper` background with a dashed gold postage stamp holding a saffron heart in the top right. On it, a `card` tilted −1.5° with 28px corners and a soft shadow holds, in order: the photo, if there is one (rounded 16px, cropped to fill); the words in Gambetta 500, stepping down in size before ever cutting with "…" (quotes get curly quotes); "— who said it" in Figtree; a dashed rule; then the date and time (`16 Dec 2026 · 6:12 PM`, no time if she gave none) on the left and the Myraa mark (slate square + "Myraa") on the right. No space, tags or people.
- **Shapes:** Story 1080 × 1920 (the default, for Instagram and WhatsApp stories) and Square 1080 × 1080. JPEG. The file is named `Myraa 16 Dec 2026.jpg`.
- **The sheet:** title "Share this memory" and ×, the live picture, a Story · Square segmented control, the "Show who said it" switch (on; only when the memory has a who), then Download and Share. On a phone it is a bottom sheet with 28px top corners and Share as the filled button. On a laptop it is a dialog with the picture on the left and Download filled; Share shows only where the browser can share files. In the Myraa phone app, Download reads "Save to Photos".
- **Errors:** "Couldn't make the picture. Try again." · "Couldn't share just now. You can download it instead." · in the app, "Myraa can't save to Photos. You can allow it in Settings." Closing the share menu without choosing says nothing.

**Voice.** A mic icon sits just left of Post, in every post box (Home and the Post page, web and phone). It never posts by itself, and Text, then Post still works without it.
- **Recording:** the toolbar becomes one strip: a pulsing saffron dot, the time (`0:42`, tabular figures), five slate level bars that move with her voice, a Text · Voice segmented control (Text is chosen; she can switch any time while speaking), × to cancel, and a filled Done. On a phone Text · Voice drops to its own centred row. It stops by itself at 5 minutes.
- **Text:** "Writing it down…" with a small spinner, then her words land in the box, tidied (a sentence per pause, capitals, full stops, a question mark for questions, no "um", "I" as a capital, and her people's names spelled as she spells them). She reads, edits and posts. The first time on a device the strip says "Getting voice ready, just this once… 40%" while the speech model downloads. "Keep my voice instead" is always there while it works. If no words are heard, the recording is kept as voice and a toast says so.
- **Voice:** the recording waits in the post box as a pill (play, a thin bar, length, ×) and posts with the memory, with or without words. On the card and in the memory window it sits above the words: a 34px slate play button (44px on a phone), a 4px track that fills in saffron as it plays, and the length in `ink-3`. Tapping play never opens the memory.
- **Where the words come from:** the server first, once it is connected (speech-to-text, then Claude tidies grammar without changing her words); then Whisper running on her device (nothing is sent anywhere; the model downloads once); then the browser's own recognition. The preview only pretends to record.

**First visit:** one quiet line of promise ("Keep the good things. Have proof on the hard days.") above one question, "What's one thing worth keeping?", and nothing else explained. "Skip for now" keeps what she typed in the post box. It shows once, and never to someone who already has memories.

**Lock:** with a passcode set, opening the app shows only the passcode screen and the tab says Notes.

**Brand:** "Myraa" with the heart-in-a-square mark (slate square, saffron heart) at the top left (and on the phone header) is a button that goes to Home.

## In the app

- **Where things are saved:** everything is in her account, so it follows her to another device: one record per memory (its words, photos, voice note, day, time, kind, people, tags, space and event), one per space and event, and her settings (Day, Night or Auto). See docs/SCHEMA.md. Only the unfinished draft and this device's own settings (passcode, discreet tab, sidebar, Pip, Remember this?) stay on the device. Unsent words are cleared when her session ends.
- **Sign-up** asks for a name and a username as well as email and password. A taken username is said under its field.
- **Sign-in and sign-up** end with a quiet underlined "Get the Android app" under "New here?" (or "Already have an account?"), and the same "Android may ask…" line under it, in the same small `ink-2` type. On iPhone or iPad it reads "Get Myraa on your iPhone" with the Add to Home Screen steps, not a link. Hidden inside the phone app and once opened from the home screen.
- **Photos over the upload limit** (`APP_CONFIG.maxUploadBytes`) are made into a smaller JPEG when they are added, so the preview is what gets kept. One that can't be made smaller says "This photo is too big to add here. Try a JPG or a smaller photo." and is left out.
- **With no backend:** a Vercel build without `BACKEND_URL` opens straight into the app. There is no sign-in or Sign out, everything is saved in that browser only, and the welcome page and Settings say so. "Your account" becomes "this browser". The first visit fills itself with the example memories: one month (19 Nov – 18 Dec 2026) of Nisha, 33, a software engineer near Austin with two small children (Isha, 4, and Kabir, 2), told in 50 memories across five spaces (Isha & Kabir, From my kitchen, Kind Words, Giving back, I Got Through It) and three chapters. Example photos are a soft gradient with one icon and no words on them, so a cover crop never cuts text. Once removed in Settings they stay removed; a browser holding an older set gets the new one once.
- **In the preview but not in the app yet:** "Hidden memories" behind the passcode, and "Delete account". The app has "Erase everything" instead.
- **In the app but not in the preview:** the passcode form, Restore from a copy, example memories, and the sign-in pages. They use the same tokens and controls.
- **Older spaces** (I Got Through It, My People, My Ideas) become ordinary spaces of hers when her older data is brought into schema 4, if a memory still sits in one.
- **While a memory is posting** every post box shows "Posting…", its words can't be changed, and Post waits, so one memory is never kept twice.
- **The phone app** shows the web app's phone layout as designed, with its own tab bar (Home, Spaces, Post, Moments, Journey) and Settings behind the avatar; there is no native tab bar or native post screen. Sign out and light or dark are in Settings, and the status bar follows the choice. Only sign-in is a native screen, and it still uses the earlier look.

## Design review, 19 Dec 2026 (approved by the owner)

These override anything above that disagrees.

- **Type scale:** 12 · 14 · 16 · 18 · 22 · 28 · 34 · 40, in rem, so it grows with her text size. Nothing under 12.
- **Targets:** 44px everywhere, 48px for Post, the hard-day row and helplines. 8px gaps.
- **Weeks start on Monday** everywhere, Home headings included. A week is filed under the month holding its Thursday.
- **Examples** carry an "Example" label next to the date, are never used as her proof, and can be deleted with Undo like her own.
- **Hard day? Ask for proof** shows on Home whenever she has a memory. One button, "Show me something good"; with nothing of her own: "Nothing kept here yet, and that's all right." Every card has "That's enough for now" and "Talk to someone". The end: "That's all for now. They're here when you want them." No progress bar, no share.
- **Talk to someone:** the country is guessed from the time zone; an emergency number first in red ("In danger now? Call 112"); each line is one whole-row link, with its hours. Checked on 19 Dec 2026.
- **Keep from coming back:** a person or a chapter can be kept from returning on its own (saved in settings, with Undo). Their memories stay, searchable.
- **Toasts** have an icon (done, warning, waiting). With a button they stay at least 10 seconds and never leave while hovered or focused. "Moved to the bin, in Settings." + Undo; "Posted." + Add to a space.
- **Memory window:** Favourite, Edit, Share, More, each with its word. Edit form: Cancel quiet, Save filled (full width on a phone).
- **Phone post box:** one 56px line at rest; writing opens over the page so nothing moves; tools in one row, icon over word: Photo, Speak, Person, Tag, Space, More.
- **Filter** appears only when there is something to filter: All / Photos / Words, then the top five People, Spaces, Tags and Chapters with "All …". On a phone it is a bottom sheet with Done.
- **Journey:** This week first, then one line per month from her first memory, then chapters (Chapters also sits under Your story in the sidebar).
- **Moments:** photo covers fit whole, never cropped, with her words beneath.
- **Sign-up:** email and password only ("At least 8 characters", Show/Hide). Name and username are optional, later in Settings. "Forgot password?" says plainly that reset emails can't be sent yet. The brand side shows one labelled example and three true facts, on phones too.
- **Appearance** defaults to Auto (follow the device) and is saved to the account.
- **Photos never leave empty bands:** a Moments cover fills its frame with a blur of the same photo behind the whole photo. A playing photo slide fits the screen: the photo takes what the words leave, and nothing scrolls.
- **Post box (web):** its top lines up with the Myraa logo (26px), and so does the right column. Tools: Photo, Person, Tag, Space, Chapter, then Speak just before Post. Post is always filled slate; with nothing written it takes her to the box. When it happened: Now, or Pick a day. Person and Tag show her three most recent until she types.
- **No "Example" label** on cards or in the memory window (owner, 19 Dec 2026). Examples are still never her proof, and Settings removes them.
- **An open memory** starts with one short quiet line: `16 Dec 2026 · 3:20 PM`, then the space. The weekday stays in the tooltip.
- **Photos:** at most 280px (36% of the window) in a card and 36% of the window in the memory window, so a whole memory fits on one screen. The sides are filled by a blur of the same photo.
- **Remember this?** shows no count and no shuffle or play-all when there is one memory; its menu says "This memory".
- **Filter** has From and To dates on every page. Picking From alone gives that one day.
- **Journey** shows a square per week: empty (quiet), half (one or two kept) or full (three or more).
- **Words (copy review, 19 Dec 2026):** the post box asks "What happened today?"; starters are "Not sure where to start?", Kind words, Something I did, A person you love; the hard-day door says "Hard day? See what you have kept"; Journey is now **Your story** ("Since 19 November 2026.", no counts); Moments: "Your weeks, like a little film."; Pip says only "Good morning."; "Not this one" replaces "Don't bring this back"; Settings says "Not shown again" and "Only when I look"; space names are sentence case (Kind words, Little moments, My wins). "Remember this?" stays.
- **Filter groups** show three, then "All people", "All spaces"… for the rest.
- **Post box (web)** grows where it is and pushes the page down; what appears slides in (0.24 s, none with reduced motion).
- **Go to** uses a history icon, not the chapter calendar.
- **Your story** in the sidebar has no Chapters item under it; Chapters opens from the page. On the page the year of squares comes first, This week under it.
- **Off switches** use `--off` (3:1 against paper); the whole settings row toggles.

Second round, the same day:

- **Search** shows three of each before you type: Recent searches, Recent tags, Recent people (newest memories first).
- **Moments covers** have a thin `--line-strong` frame, drawn over the photo.
- **Filter** keeps its original quiet look. **See all chapters** wears the light slate of the sidebar's current page (`--brand-wash`, `--brand` text, 22% border).
- **Post box** stays at the top of the window on Home and on every space page (desktop) while the memories scroll under it.
- **As soon as she scrolls** (past 40 px), Filter and a Back to the top arrow fade in at the bottom right, as round white buttons; on the phone they sit above the tab bar and move up over a message. Filter opens upward from there.
- **Account menu**: just the name on the button. The menu holds Appearance, Profile, Settings and Sign out.
- **Settings** is a list of pages: Profile, Appearance, Privacy & lock, What comes back, Spaces & tags (desktop), Your data, Bin, On your phone, then Privacy policy and Terms of use. Help stays first. A page lives in the address (`#settings/profile`) with a "‹ Settings" link back.
- **Profile** holds name, username, email, password, sign out, and who sits on Home: Pip the duck, Pebble the penguin (same drawing, slate coat, white face and belly), or no one.
- **Bin** is its own page, always open. Deleting says "Moved to the bin. It stays there for 30 days." with Undo; it leaves after 5 s, never while hovered or focused.
- **Post box** folds back when she scrolls more than 120 px with nothing written.
- **Spaces** can be pinned (⋯ › Pin to top): pinned ones sit first, show a small pin, and can't be dragged or moved. A new space goes to the top, under the pinned ones. Pins are kept on the device for now.
- **The Myraa logo** has no hover; it goes Home (and reloads on the phone when already there).
- **Remember this?** picks a new set once a day; a light "New ones each day" sits beside Open.
- **Pip card**: the Hard day bar has no arrow, so it stays on one line.
- **Delete my account** sits under Erase everything in Your data, red like it, and asks for the password before anything goes. Not offered without an account.
- **Lock screen** has a quiet "Forgot it? Sign out, then sign in with your password" link under the field; without an account it explains that clearing the site's data removes the passcode.
- **Recent searches** stay after a reload, on this device only, and are forgotten at sign-out.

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
- Don't auto-play anything. The Remember this? slideshow stays still until Play; once playing it pauses on hover, focus and its pause button, gives each slide at least 8 seconds (3 s + 0.4 s a word), and stops with reduced motion. Players start only when tapped. On desktop the player opens as a window (at most 1180×820, 24px corners) over a dimmed page; clicking outside closes it. On a phone it is full screen.
- Don't put pictures or doodles in the page background.
- Don't use Fraunces, Inter or other default-looking display faces.
- Don't send analytics on memory content.
