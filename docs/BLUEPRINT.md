# The Evidence — Product Blueprint v0.1

> The Evidence is a private place to keep meaningful moments and find them again when you need them.

**Status:** Web pilot defined for review · **Updated:** 2026-12-17 · **Stage:** Step 9

Use the [Step 9 PRD](PRD.md) for proposed pilot requirements and acceptance criteria, the [product map](PRODUCT-MAP.md) for current behavior and the [design system](../DESIGN.md) for current UI guidance. This blueprint preserves the reasoning and longer-term options.

---

## 0. Table of contents

1. Understanding the product (the core idea, restated)
2. Emotional needs to investigate
3. First principles & the 5 Whys
4. User personas
5. Jobs-to-be-done, pains, gains (value proposition canvas)
6. Competitor analysis & gaps
7. Questions we asked ourselves
8. What the product should be: principles, categories, features
9. Design experience (emotion, color philosophy, motion, voice)
10. Technology options
11. Data & privacy architecture (local-first, your own Google Drive)
12. MVP scope, roadmap, and validation plan
13. Metrics (without spying on users)
14. Risks & mitigations
15. Open decisions for you

---

## 1. Understanding the product

**The behavior that already exists:** some people keep a folder called *"The Evidence"* (also called a "smile file", "hype file", "brag doc" or "kudos folder"). Every time something good happens (an acceptance email, a kind comment, a thank-you message, a photo of a proud moment) they screenshot it and drop it in. When life gets dark they open the folder, run a slideshow, and remember: *"This was me. I'm not a total failure, even if it feels that way today."*

**What we're building:** a product that turns this folder into a purpose-built ritual with two halves:

| Half | When | Mood of the user | What the product must do |
|---|---|---|---|
| **Collect** | The moment something good happens | Neutral to happy, busy, in another app | Make saving take less than 3 seconds, from anywhere |
| **Remember** | Missing someone, marking a milestone, or having a hard day | Curious, nostalgic, proud, or low on energy | Help people find one specific moment or start a slideshow with minimal effort |

**Target markets** are the United States and Europe. The first audience to test is people who already save messages, photos, screenshots, or notes they want to revisit privately.

The current web app stores memories in this browser. Clearing its data can remove them. ZIP export and restore are available. Google Drive sync is a proposal.

---

## 2. Emotional needs to investigate

The [public accounts](PRODUCT-MAP.md#voice-of-customer-snapshot) describe encouragement, nostalgia, connection, privacy concerns and the burden of keeping a complete diary. These experiences can overlap. A memory can be worth revisiting even when it brings sadness.

- **Recognition.** The original words, sender and occasion may matter more than a positive summary.
- **Continuity.** A sequence can reveal change. One picture can also be enough to restart a conversation.
- **Agency.** Saving an item does not give permission to resurface it without warning.
- **Privacy.** A screenshot may include someone else’s story. Let the person leave it out without suggesting their collection is incomplete.

Do not infer a person’s mental state, culture or need for intervention from their collection. Emotional benefit remains a hypothesis.

**What we must never do:**
- **Toxic positivity** ("Just be happy! 🌈"). It invalidates pain. Say *"It's okay to feel this. And this is also true."*
- **Guilt mechanics** such as streaks, "You haven't added evidence in 12 days!" or "Only 3 wins this month". A low-mood user reads these as more proof of failure.
- **Pretending to be therapy.** If someone is in crisis, we gently surface real help (helplines by region) and never block it behind anything.

---

## 3. First principles & the 5 Whys

The [12 Five Whys chains](DISCOVERY-LOG.md#simulated-interviews) explore candidate explanations from three fictional perspectives. Each has a competing explanation and a question that could overturn it.

1. **Preserve the original.** Accept one item without compulsory labeling. Make the result and storage limits clear.
2. **Preserve useful context.** The detail remembered later may be a person, occasion or phrase outside the cropped image. Test optional cues against searching the original chat.
3. **Respect changes in preference.** Deliberate access to one item should leave restrictions on other items intact. Verify that these choices survive recovery.
4. **Let the person decide when the visit is complete.** Opening one message, lingering in a slideshow and leaving after a save can each be successful.

**Decision still open.** Does the return visit offer enough value to justify saving an additional copy? Compare with an existing album, chat or note before expanding scope.

---

## 4. User personas

### Working profiles for US and European discovery

**16 December 2026 · Unvalidated.** These fictional composites draw on the [public accounts and their limits](PRODUCT-MAP.md#voice-of-customer-snapshot). They describe different reasons to open the app. The same person may fit all three at different times. The situations and emotional journeys below are hypotheses. The linked quotes belong to public contributors. We have no evidence yet that age, occupation or country predicts which behavior dominates.

**Recruit first** from people who saved a meaningful personal item and later tried to revisit it. Include both successful and frustrating attempts. Compare them with people who save and rarely return. Someone who already finds everything easily in a chat may have little reason to move.

### Alex — looking for one particular message

**Observed signal.** A [Notes user](https://www.reddit.com/r/LifeProTips/comments/1kzfybu) described saving “sweet texts and compliments in a Notes folder.” Others in the thread kept farewell notes in print or email. That is evidence of a working habit. The difficulty of finding one item is still an assumption.

**Situation and motivation.** Before moving to a new city, Alex wants to reread the message a friend sent after the last move. Alex remembers who sent it and roughly when, but the words could be in a chat, a screenshot or a note. The original phrasing matters because it came from that friend.

- **First screen to test.** Put search within easy reach alongside recent saves. Let Alex open one result and finish there. Offer Replay separately.
- **Emotional journey to test.** Uncertain where to look → recognizes the original message → feels connected to the sender.
- **Trust and switching.** Keeping the original and its context could justify a second copy. Mandatory filing, uncertain save status or a faster search in the original chat would undermine that case.
- **Interview probe.** “Walk me through the last time you went looking for a message that mattered to you. Where did you start, and when did you stop?” If the original app consistently wins, deprioritize a separate search workflow.

### Jules — looking back on ordinary days

**Observed signal.** A [UK video diary reviewer](https://apps.apple.com/gb/app/1-second-everyday-video-diary/id587823548) described saving things for later but “a few days later I’ll have forgotten.” A [US journal reviewer](https://apps.apple.com/us/app/day-one-daily-journal-diary/id1044867788?platform=iphone&see-all=reviews) valued seeing past years together.

**Situation and motivation.** At the end of a first year living independently, Jules wants to remember what changed. A photo of a first meal, a funny text and a small achievement tell a story together. Jules has no particular item in mind and little interest in reconstructing a daily diary.

- **First screen to test.** Offer a short Replay with a clear scope, such as “My first year · 6 moments.” Let Jules choose when to start, pause to read a message and leave without finishing.
- **Emotional journey to test.** Curious but unsure where to begin → notices forgotten details → sees a change that was hard to notice day to day.
- **Trust and switching.** A worthwhile first look back could motivate another save. Repetitive selections, an empty first visit or pressure to fill missing days could end the habit.
- **Interview probe.** “Tell me about the last time you looked through several old things together. What started it? What made you keep going or stop?” If one item usually satisfies the need, give Replay less prominence.

### Morgan — choosing what can resurface

**Observed signal.** An [iPhone user](https://www.reddit.com/r/iphone/comments/1kws51s/is_there_a_way_to_prevent_photo_memories/) asked about preventing reminders “without deleting all the photos.” A [Google Photos user](https://www.reddit.com/r/heartbreak/comments/1rwv1lo/how_do_i_get_google_photos_to_stop_recommending/) described similar unwanted reminders.

**Situation and motivation.** Morgan wants to keep a graduation photo with a former partner because the day still matters. Morgan wants to find the photo deliberately while keeping it out of everyday playback. That preference could change.

- **First screen to test.** Respect exclusions even in thumbnails. Explain what Replay will draw from before it starts. Make “Keep out of Replay” reversible and distinct from deletion.
- **Emotional journey to test.** Cautious about opening the collection → understands what can appear → feels in control, even if the choice is to leave.
- **Trust and switching.** A single unexpected appearance could outweigh many good sessions. Selecting one restricted item should only authorize that item. See the [current queue concern](PRODUCT-MAP.md#5-so-what).
- **Interview probe.** “Was there anything you kept but didn’t want suggested? How did you handle that?” Participants can describe settings without sharing content. If existing tools suffice, treat this as a basic expectation rather than a reason to switch.

### Product decisions these profiles inform

| Moment | Proposed default | Evidence that would change it |
|---|---|---|
| First visit | Let someone keep one existing item, confirm where it went and explain browser storage. Make context optional. | People need a sample replay before they trust the app with a first save. |
| Returning with a goal | Make one-item retrieval easy. Keep the reader separate from automatic playback. | People consistently start from a person or collection instead of typing. |
| Returning to explore | Offer a clearly scoped, user-started slideshow. Never require a mood check or daily history. | People rarely start a second replay without prompting. |
| Returning after a gap | Resume quietly with exclusions intact and no catch-up task. | People explicitly request an optional reminder or dated recap. |

**Research priority.** Compare Alex and Jules to decide what deserves the most space on Home. Apply Morgan’s control needs across both paths. For the [planned interviews](#validation-before-heavy-build-23-weeks), record the trigger, first place checked, result, what happened next and whether the existing method was good enough. Do not assign participants a profile before hearing their story.

---

## 5. Value proposition canvas

These are proposed outcomes and possible frustrations to test. The first-person examples are illustrative, not interview quotes.

### Customer jobs
| Type | Job |
|---|---|
| Functional | Save a good moment quickly from any app; find it again; watch it later |
| Emotional | Feel connected to someone, appreciate ordinary days, notice progress or find encouragement |
| Social | Remember who has supported me; (later) thank them; show proof at work or in a portfolio when needed |
| Supporting | Keep it private and safe; never lose it; move between devices |

### Pains
- Meaningful items may be scattered across chats, notes and the camera roll.
- **Forgetting** to save in the moment; saving feels **effortful** or **braggy**.
- In low moments there's **no energy** to search, and searching the camera roll surfaces bad memories too.
- Journals require **writing**, and blank pages are heavy on bad days.
- Gratitude apps focus on gratitude *for others*, not on **proof of self-worth**.
- **Privacy fear:** intimate content in someone else's cloud.
- **Streak guilt** and nagging notifications in wellness apps.
- **Fear of losing** years of memories when an app shuts down.

### Gains
- "It saved in one tap, from inside WhatsApp."
- "I pressed play and cried, but in the good way."
- "I could see I'm *improving*, not just surviving."
- "It's mine. A folder. I can open it without the app."
- "Before my appraisal I exported my wins in 2 minutes."

### Pain relievers → Gain creators (the fit)
| Pain | Our answer |
|---|---|
| Scattered, buried | **Share-sheet capture** from any app; **paste-to-save** on desktop; drag-drop; email-forward address (later) |
| Forget in the moment | Gentle, optional weekly "Anything good this week?" prompt that **never guilts** |
| No energy when low | **"Just Play"**: one button that starts a curated slideshow instantly |
| Journals are heavy | **No writing required.** An optional one-line note ("why this mattered") |
| Privacy fear | Local-first; storage in the user's own Drive; optional app lock and encryption; **zero server** for content |
| Lock-in fear | Data is **plain files and an open JSON index** in a folder named "The Evidence" |
| Guilt mechanics | No streaks, no counts of absence, no red badges |

---

## 6. Competitor analysis & gaps

### Market Landscape Snapshot

#### 1. Scope

**16 December 2026 · United States and Europe.** Who should we recruit first, and why would they open The Evidence? This desk review samples US, UK, German and French storefronts plus Google Play and platform documentation. Features are vendor claims. Counts are snapshots, not active users or growth. No interviews or purchase tests have been conducted.

#### 2. How this market segments

Working hypotheses about situations people face, in illustrative language.

- **Find one thing.** What did my friend say the night before I moved?
- **Revisit a feeling.** Show me a few times people were there for me.
- **Keep a record.** I want to see how far I’ve come.
- **Mark an occasion.** Let’s look back on our year together.

**Inference, medium confidence.** People looking for an old message can use chat search, Photos or a journal. Comparing journal apps alone misses the easiest alternatives.

#### 3. Player map

**Direct players**

- [PraiseJar · US](https://apps.apple.com/us/app/praisejar/id6756895595) advertises screenshot extraction, searchable collections and praise from friends, family and colleagues. Free. Too few US ratings for an overview.
- [BrightPocket · US](https://apps.apple.com/us/app/brightpocket-compliment-log/id1521773296) offers private compliments, small wins, tag search, a daily card and random recall. Free, with five US ratings observed.
- [ForgetMeNot · Google Play](https://play.google.com/store/apps/details?id=com.dendric.forgetmenot) combines private or shared jars, mixed media and a random draw. The listing showed 1,000+ downloads. Its description closely resembles our promise of finding moments when needed.

**Adjacent players**

- [Apple Photos](https://support.apple.com/guide/iphone/make-a-slideshow-iph3c8f64e92/27/ios/27) turns albums into slideshows and supports [caption search](https://support.apple.com/guide/iphone/search-for-photos-and-videos-iph392d77d5f/ios).
- [Google Photos](https://support.google.com/photos/answer/15235862?hl=en) supports searching text in images. [Memory controls](https://support.google.com/photos/answer/9454489?hl=en) let people limit faces and dates.
- [Day One](https://dayoneapp.com/guides/premium-subscription/day-one-pricing-features-guide/) offers a free journal and paid tiers with richer media support. It competes when people enjoy recording the story behind an item.

**Substitutes and non-consumption**

- **Leave it in the chat or take a screenshot.** The original conversation preserves context. A second copy adds effort and another place to protect.
- **Never go back.** Some people may value saving alone. A [52-participant study](https://researcher.itu.dk/p/en/research-outputs/why-do-people-take-screenshots-on-their-smartphones) documents varied reasons for screenshots. Screenshot volume alone is a weak recruitment criterion.

**Emerging entrants**

- [The Good Things · Google Play](https://play.google.com/store/apps/details?id=com.revvlaunch.goodthings) advertises hard-day recall, full-text search and exports readable outside the app. Its listing showed 10+ downloads.
- [Memory Jar · UK](https://apps.apple.com/gb/app/memory-jar-gratitude-joy/id6795292792) builds anticipation through a chosen opening date. Too few UK ratings for an overview.
- [Mes Souvenirs · France](https://apps.apple.com/fr/app/mes-souvenirs/id6762225944) promotes random rediscovery, streaks and customization in its indexed listing. Adoption is unknown.

#### 4. Dynamics

- **Pricing fact.** PraiseJar and BrightPocket list free access. UK Memory Jar offers a £4.99 one-time upgrade.
- **Pricing fact.** Day One lists Silver at [US$49.99 annually](https://dayoneapp.com/guides/premium-subscription/day-one-pricing-features-guide/). Its [German storefront](https://apps.apple.com/de/app/day-one-t%C3%A4gliches-tagebuch/id1044867788) lists Silver Yearly at €59.99. These are asking prices for a broader suite.
- **Product direction, medium confidence.** Random draws, daily cards and timed openings show several competing reasons to return. Comparative retention is unknown.
- **Adoption, low confidence.** Small public counts could reflect a small audience, recent releases or poor distribution. Growth remains unverified.
- **Structure, medium confidence.** Specialist offerings look fragmented in this sample. Market share is unknown.
- **Technology, high confidence.** Built-in search and album playback reduce the value of duplicating those features alone.

#### 5. Whitespace and dead zones

| Hypothesis | Why it might be useful | What would weaken it |
|---|---|---|
| Find something by what it meant | “When my sister believed in me” could connect a photo, a note and a chat across apps. | People find the original quickly or reject extra labeling. |
| Replay a personally chosen set | Revisit encouragement without unrelated memories. | A Favorites album is enough, or people prefer reading one message. |
| Keep private items for years | A collection could outlast an account or device change. | Browser storage and manual backups may feel less dependable than existing libraries. |

#### 6. So what?

**Decisions**

1. **Medium confidence.** Recruit across life stages. Start with people who recently tried to retrieve something personal from scattered saves. Include a comparison group who rarely return.
2. **High confidence.** Keep the broad positioning and demonstrate a concrete occasion. Avoid claiming exclusive screenshot capture, privacy or slideshows.
3. **Medium confidence.** Compare finding one item with playing a chosen collection. Verify replay boundaries and backup recovery in the [current app](PRODUCT-MAP.md) before a personal-data pilot.

**Two comparisons to study next**

- **High priority — [PraiseJar](https://apps.apple.com/us/app/praisejar/id6756895595).** Compare effort to save and retrieve one screenshot.
- **High priority — [Apple Photos](https://support.apple.com/guide/iphone/make-a-slideshow-iph3c8f64e92/27/ios/27).** Compare a curated album with Replay using the same sample moments.

**Assumptions to validate**

1. **Medium confidence.** Retrieval fails often enough to justify a second app. Ask for the last attempt and actual workaround.
2. **Low confidence.** People voluntarily replay several items. Look for unprompted returns in a two-week trial, separately from searches.
3. **Low confidence.** Users will pay for continuity across devices. Check prior purchases and test a concrete offer after repeat use.

**Follow-up options** — compare the two products in depth, estimate the reachable audience, test a more specific positioning line, or define a quarterly competitor check.

---

## 7. Questions we asked ourselves (and the answers)

| Question | Answer |
|---|---|
| Is this a journaling app? | **No.** It's an evidence vault plus a replay ritual. Writing is optional. |
| Is it a mental-health app? | It's a **wellbeing tool**, not a medical device. No diagnosis or treatment claims. Crisis resources are always reachable. |
| What's the smallest thing that proves value? | A person can keep one meaningful item, find it later and explain why the result was worth the effort. Test voluntary slideshows separately. |
| Why web first if the capture moment happens on the phone? | Compare paste, upload and sharing on supported Android browsers. Invest in a native route if people repeatedly abandon a real save because those options fail them. |
| What if someone's evidence includes painful things later (an ex's message)? | **Archive / "Rest this"**: hide an item from replays without deleting it. Never auto-surface hidden items. |
| Should there be AI? | Later, **on-device only** or opt-in: OCR text from screenshots for search and auto-categorizing. Never upload content to our servers by default. |
| What will people pay for? | Unknown. Storage, printed gifts and a private collection serve different purposes. Test a specific offer after observing repeat value. |
| What if they lose their phone? | Recovery currently depends on a usable export kept separately. Test restoring it on another device. |
| Should friends be able to add evidence? | Valuable ("Witnesses"), but Phase 3. It needs careful design to stay serverless (for example a drop-link into the user's Drive). |

---

## 8. What should be in the product

### 8.1 Product principles (the constitution)
1. Confirm a successful save and keep the draft accessible after a failure.
2. Let people open one item or choose a clearly scoped slideshow.
3. Avoid streaks, deficit counts and catch-up tasks.
4. Explain storage limits and provide a way out with the originals.
5. Make ordinary moments as welcome as praise or achievements.
6. Let people decide what they feel and when to stop.

### 8.2 Spaces to test

**First iteration proposal.** People may organize nothing, choose a starter or make a personal collection. Use the [spaces research](DISCOVERY-LOG.md#spaces-review-before-step-10) to compare the alternatives. The [PRD](PRD.md#space-membership) specifies membership, removal and protection.

| Starter | Reason to reopen | Example |
| --- | --- | --- |
| Kind Words | Reread what someone said | A thank-you note |
| My People | Revisit time with someone | A friend helping with a move |
| Little Moments | Remember an ordinary day | Dinner on the floor before the table arrived |
| My Wins | See effort and progress | A first attempt after months away |

Test My Progress as an alternative to My Wins. A named chapter such as “Our first flat” can contain all four examples without copying the originals. All Memories and Favorites are views. No one must create a collection.

For existing owners, preserve all seven current spaces and their contents. I Got Through It, Good Humans and My Ideas become optional for new users. Test Little Moments for new users without renaming existing Happy Little Things collections.

### 8.3 Features by priority

**Step 8 recommendation · 17 December 2026.** The pilot decision is whether people voluntarily return and accomplish their purpose. A single lookup can be enough. The [opportunity solution tree](DISCOVERY-LOG.md#opportunity-solution-tree) compares nine approaches. The [Product Map](PRODUCT-MAP.md#step-8-pilot-checks) distinguishes proposed changes from current behavior.

| Decision | Scope | Reason or trigger for reconsideration |
| --- | --- | --- |
| Verify and fix before a personal pilot | Save failure and retry, restricted playback, preview expectations, backup recovery and merge conflicts | A failed save, unexpected exposure or unrecoverable archive invalidates the trust promise. Use fictional data first. |
| Keep accessible | One save, full reader, search, filters, Favorites, user-started Replay, hide and reveal, edit, deletion with undo, export and restore, lock, discreet mode and help | These support the [three journeys](CUSTOMER-JOURNEYS.html). Existing controls still need verification. |
| Simplify | Offer a save without filing. When requested, offer four optional starters and custom spaces. Keep mood check-ins voluntary. | Check whether people add and later retrieve with less effort than seven defaults or a blank collection. |
| Prototype first | **Replay these results** with an eligible count, explicit limits, pause and exit | Compare the same selection with manual browsing. A fresh mix needs a separate action. |
| Test next if needed | Empty-search recovery, optional context, opening the full item and resuming, time order and clearer visibility choices | Select according to observed failure. Avoid adding all of them at once. |
| Defer | On-device text recognition, native clients, sync and new storage architecture | Revisit after testing ideal text search, actual capture failures or unmet recovery needs respectively. |
| Leave outside this pilot | Widgets, new reminders, music, future letters, professional exports, friend submissions, therapist tools, social feed, streaks and paid tiers | Each introduces a different habit, audience or data-sharing decision. |

**Remove from the proposed default journey** mandatory filing, a five-item starting quota, a forced mood choice and automatic first playback. Preserve existing content and access to all spaces. No feature removal has been implemented.

---

## 9. Design experience

### 9.1 Step 10 design decision

Use the [dated index](DESIGN-RESEARCH.md) as the first prototype. Search and Keep lead into a chronological collection. A person can open one original or deliberately replay eligible results in the displayed order. Keep optional spaces secondary. Show storage limits and save outcomes at the point of action. Protect the owner's choice to leave, conceal a memory or read it once.

### 9.2 What to compare

The [interactive study](DESIGN-STUDY.html) compares the index, album and split reader on the same fictional collection. Check image recognition on phones, deliberate reveal, and manual versus timed playback with US and European participants. The [PRD](PRD.md) defines eligibility and recovery. [Step 10](DESIGN-RESEARCH.md) contains the visual system, interaction states and review.

### 9.3 Screen architecture

The [Step 11 screen specifications](STEP-11.md) and [interactive walkthrough](WIREFRAMES.html) connect Home, capture, organization, exact retrieval, Replay and recovery. Preserve the selected scope on return, keep restricted items out of playback and distinguish a draft from a verified save. Historical architecture sections below use separate numbering.

### 9.4 Step 12 direction

The [research and written design decisions](STEP-12.md) recommend the Personal Archive. A titleless sentence, an uncaptioned photo and an image with a story each need enough original context to be recognized. Photographs retain a useful cue on phones. Text receives the available width. Compare a gallery for visual recall and use deliberate reveal for sensitive material. Validate these propositions before committing to extra views.

### 9.5 Step 13 strategy review

[Option A](STEP-13.md) challenges whether a separate collection earns the extra copy. Start with people who remember an occasion across sources. Include satisfied savers and compare one curated place in a familiar tool. Keep Replay secondary pending voluntary evidence. Defer personal use until the capture, discovery, playback and recovery gaps are resolved. A better habit in an existing tool is a valid research outcome.

### 9.6 Step 13B prototype

[Open the customer prototype](THE-EVIDENCE.html) or read the [final prototype decisions](STEP-13B.md). The chronological archive leads. The gallery and concealed collection use the same records. Prototype sessions reset on reload. The demand and privacy gates from Step 13 remain open.

### 9.7 Home revision

The owner's review replaced the archive-first proposal with [Home, Favorites and Moments](HOME.html). The default spaces are Kind Words, People, Little Moments and My Wins, with custom spaces and reorderable tags. Each post needs at least one tag. The filterable weekly player spans all spaces. Hide excludes content from the ordinary experience and every resurfacing route. [Revision details](STEP-13B.md).

## 10. Technology options

Sections 10 and 11 retain earlier architecture ideas for evaluation. Native clients, cloud sync and a shared storage engine are deferred. See [what ships](PRODUCT-MAP.md#what-ships) for the current implementation.

### Requirements that drive the choice
- Web first, then iOS and Android **without rewriting the core**.
- **Local-first** data with optional sync to the user's own Google Drive.
- Rich image handling and smooth, cinematic animation.
- Native share extension and widgets on mobile (essential).
- Small team speed.

### Recommendation: **TypeScript everywhere**, in a monorepo

| Layer | Choice | Why |
|---|---|---|
| Language | **TypeScript** | One language for web, mobile and shared logic; the biggest ecosystem; strong typing for the data model |
| Web app | **React + Vite**, installable as a **PWA** | Fast to build, excellent animation libraries, offline-capable, installable; Web Share Target on Android |
| Mobile apps | **React Native via Expo** | Shares React knowledge, hooks and core logic; Expo supports **share extensions** (`expo-share-intent`), widgets (via config plugins), SQLite, the file system and secure storage; over-the-air updates |
| Shared core | `packages/core` (pure TS) | Data model, the replay-selection algorithm, the sync engine, import/export, design tokens, all shared by web and mobile |
| Styling | Design tokens (shared), with Tailwind on web and NativeWind on mobile | One palette and one spacing system on both platforms |
| Animation | Framer Motion (web); Reanimated (mobile) | Smooth, GPU-friendly replay |
| Local DB | **SQLite** everywhere: `wa-sqlite` / SQLite-WASM on **OPFS** (web), `expo-sqlite` (mobile) | The same SQL schema and queries on every platform |
| File storage | OPFS (web), plus an optional **File System Access API** "link a real folder on my laptop" on Chromium; the app's document directory on mobile | Images stay as real files |
| Sync | Google Drive REST API with the `drive.file` scope | The app can only touch files it created; less scary for users and lighter for Google's review |
| Testing | Vitest (core), Playwright (web), Maestro (mobile) | |

**Why not Flutter?** It's excellent for mobile, but Flutter Web is weaker for a web-first product (SEO for the landing page, bundle size, web-native file APIs), and you'd lose the React web ecosystem.
**Why not one Expo codebase for web as well?** It's possible, but web-first needs best-in-class web file APIs (paste, OPFS, File System Access) and polish. Sharing `packages/core` gets most of the reuse without the compromises. Revisit if the team is just one person.
**Why not Capacitor (wrapping the web app)?** It's the fastest route to the app stores, but share extensions, widgets and a native-feel slideshow are harder. It's acceptable as a stopgap if mobile is needed in weeks rather than months.

### Repository layout
```
the-evidence/
  apps/
    web/          React + Vite PWA
    mobile/       Expo (iOS + Android)
  packages/
    core/         model, selection algorithm, sync, import/export (pure TS)
    tokens/       colors, type, spacing, motion
    ui-web/       web components
  docs/
```

---

## 11. Data & privacy architecture

### 11.1 Storage model: "a folder you own"
On disk (locally and mirrored in Drive):
```
The Evidence/
  evidence.json            ← human-readable index (source of truth for metadata)
  2026/
    2026-12-14_acceptance-email_a1b2.png
    2026-12-15_kind-words_c3d4.jpg
  README.txt               ← "This is your Evidence. You can open these files without the app."
```

`evidence.json` entry:
```json
{
  "id": "a1b2c3",
  "file": "2026/2026-12-14_acceptance-email_a1b2.png",
  "category": "wins",
  "tags": ["career"],
  "note": "Got into the program I was scared to apply to.",
  "person": "Prof. Rao",
  "occurredAt": "2026-12-14",
  "createdAt": "2026-12-14T18:22:10Z",
  "favorite": true,
  "resting": false,
  "sha256": "…"
}
```
SQLite is a **local index and cache** for fast queries. The JSON and the files are the **portable truth**, so the folder still makes sense without the app.

### 11.2 Sync (the user's own Google Drive)
- OAuth in the client, using the `drive.file` scope (access only to files the app creates).
- Files sync into a **visible** "The Evidence" folder, so users can see their data is theirs.
- Conflicts: last-writer-wins per field on metadata, keyed by ID. Files are content-addressed by hash, so duplicates never occur.
- **We run no content servers.** The only backend is static hosting for the web app (plus an optional serverless OAuth token-exchange endpoint if needed).
- Later: iCloud Drive (iOS) and Dropbox or OneDrive adapters behind the same `StorageProvider` interface.

### 11.3 Privacy & security
- No account is needed to start.
- The app already offers a lock. Evaluate additional encryption separately if the storage model changes. Recovery and portability need explicit tests.
- Browser data can be cleared. Explain local storage and verify ZIP recovery before relying on it. Cloud sync remains a proposal.

---

## 12. MVP scope, roadmap, and validation

### Step 9 scope

The [web pilot PRD](PRD.md#3-navigation-and-screens) keeps Home as the collection, offers four optional starter spaces plus personal collections and preserves access to all seven existing spaces. A person can save without filing.

The [Replay contract](PRD.md#5-replay-contract) specifies the proposed order, limit, exclusions and behavior on repeat. The [release decisions](PRD.md#8-pilot-and-release-decisions) separate technical readiness from evidence of customer demand. These requirements take precedence over earlier examples in this blueprint for pilot planning.

### Decision sequence

Use the [Step 8 priorities](#83-features-by-priority) to select what to test, then update requirements when the evidence changes. The existing web app is the starting point.

### Validation before heavy build (2–3 weeks)

The [discovery log and Step 6 guide](DISCOVERY-LOG.md#step-6-discovery-interviews) contain the recruitment message, screener, 25-minute script, notes template and decision criteria. The guide is ready. Interviews have yet to begin.

1. **Interview 12–15 adults over two to three weeks.** Split recruitment roughly evenly between the US and at least two European countries combined. Compare people who look for one item, browse several or rarely return. Include people happy with their current method.
2. **Test separately with fictional content.** Observe the first action before mentioning Replay. Compare finding one message with looking back on a year.
3. **Allow an additional 14 days for an optional trial** after the [pilot checks](PRODUCT-MAP.md#pilot-checks). Use independent returns to decide how prominently to feature search and Replay. If usual tools win, revisit the reason to switch.

### Roadmap by evidence

| When | Decision |
| --- | --- |
| Now, with fictional content | Verify save, visibility and restore boundaries. Compare scoped playback with ordinary browsing. |
| If the controls are understood and the safeguards hold | Run the voluntary trial. Record the occasion and whether an existing tool worked better. |
| If independent returns favor one-item retrieval | Prioritize recovery from failed searches and test optional context. |
| If participants independently choose repeated slideshows and describe a benefit | Test greater Replay prominence without hiding search. |
| If both routes lose to an existing album or chat | Revisit the reason to switch. Avoid expanding the feature set. |

Use the [Step 8 outcome definition](DISCOVERY-LOG.md#one-outcome) and [Step 6 feature tests](DISCOVERY-LOG.md#test-cards-for-the-next-real-sessions) separately. A convenient slideshow does not prove willingness to pay.

---

## 13. Metrics (without spying)

Because the data is private, measure **behavior, not content**, with opt-in anonymous events only.

- **Primary research outcome.** When a genuine occasion arose, did the person accomplish what they came for? Record the purpose, result and alternative. Report missing follow-up and no occasion separately.
- **First save.** Check whether a person can keep one item, recognize success, explain where it lives and recover from a failure.
- **Return behavior.** Separate intentional retrieval, browsing, voluntary Replay and prompted sessions. A pause or early exit needs context.
- **Trust.** Test unexpected exposure and actual recovery. Enabling a setting alone is insufficient evidence.
- **Decision rules.** Use the [Step 6 test cards](DISCOVERY-LOG.md#test-cards-for-the-next-real-sessions). No outcomes have been measured.

---

## 14. Risks & mitigations

| Risk | Mitigation |
|---|---|
| A user in genuine crisis | Always-visible, region-aware helplines; never promise therapy; review the copy with a clinician |
| Toxic positivity backfires | Validating copy; user-controlled pacing; "Rest this" for items that hurt |
| Browser storage gets wiped | Explain storage limits, keep an export outside the browser and verify recovery. |
| Low capture | Inspect the last attempted save before proposing new reminders or platforms. |
| Weak willingness to pay | Test a specific offer only after repeat value is evident. |
| Other people’s details in screenshots | Permit skipping sensitive content. Check previews and explain what the exported archive contains. |

---

## 15. Open decisions for you

1. **Brand name:** keep **"The Evidence"** (recommended; it's meaningful and CBT-aligned) or explore alternatives?
2. **Initial European research markets** — which countries and languages can we cover well in the first round?
3. **Monetization** — defer pricing until there is evidence of repeat value and a reason to pay.
4. **Platform investment** — identify repeated failures on the current web capture routes before selecting a native stack.
5. **Home priority** — use the interview and trial evidence to decide how much space to give retrieval and Replay.

---
*All of this was you. It still is.*
