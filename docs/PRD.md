# The Evidence · Product requirements

**Prototype revision for evaluation.** [Home and weekly Moments](HOME.html) follows the [revised brief](STEP-13B.md). It supersedes the earlier prototype choices of All Memories, optional starter activation, My People, tag-free saves and a single general Replay action. Trial a tagged post, one-click random memory and weekly slideshows with consistent Hide exclusions. Production migration and release requirements remain separate.

**Step 13B customer prototype.** [Open the experience](THE-EVIDENCE.html) · [Read the selection and scope](STEP-13B.md). The standalone file is intended for fictional walkthroughs. The production acceptance conditions below remain in force.

**Web pilot · Draft 0.2 · 17 December 2026 · Step 9 with spaces review**

> A private place to keep meaningful moments and find them again when you need them.

**Step 12 design acceptance proposal.** In [the content cases](STEP-12.md#127-responsive-behavior-and-content-stress-review), verify that a titleless line, an uncaptioned photo and a mixed entry can each be kept, found, read and protected without adding missing fields. Apply the same order and eligibility rules across formats. Compare manual reading of dense slides with the original timing proposal. Keep the Replay contract below intact. These checks are pending.

**Step 11 handoff.** See the [Step 11 screen specifications](STEP-11.md) and [interactive walkthrough](WIREFRAMES.html) for desktop and mobile flows. Browser storage, access controls and archive operations are simulated. Acceptance conditions remain in force.

**Step 10 design companion.** [Design rationale and review](DESIGN-RESEARCH.md) and [interactive comparison](DESIGN-STUDY.html). The proposed starting layout is a dated index. The study uses fictional items and simulated saves. The requirements below still govern release.

[Decision](#1-decision) · [Users](#2-users-and-evidence) · [Navigation](#3-navigation-and-screens) · [Requirements](#4-functional-requirements) · [Replay](#5-replay-contract) · [Architecture](#6-data-and-technical-boundaries) · [Quality](#7-quality-and-accessibility) · [Release](#8-pilot-and-release-decisions) · [Open decisions](#9-boundaries-and-open-decisions)

This is the proposed build specification. The [Product Map](PRODUCT-MAP.md) describes the existing app. The [Discovery Log](DISCOVERY-LOG.md#step-8-feature-prioritization) records the evidence and alternatives. Where historical roadmap ideas differ, use this draft for pilot planning. No implementation, interview, experiment or launch approval is implied.

## 1. Decision

**Build the smallest experience that can earn a second visit.** A person can keep one photo, screenshot or note, recognize that it was saved, and later open it directly or replay a collection they understand. The first comparison is against the chat, folder or photo album they already use. Another copy costs effort and creates another place to protect.

**Hypothesis.** If people can act on the clues they remember and predict exactly what will appear, they will choose this collection again when a relevant occasion arises. Test the prediction with fictional materials before asking anyone to entrust private content.

- **Required** means the behavior must pass before a personal-content pilot. Preserve existing working paths unless this document explicitly changes them.
- **Prototype** means compare alternatives with fictional data. A prototype result alone does not authorize wider release.
- **Later** means excluded from this pilot. Keep existing records and access intact.

## 2. Users and evidence

Recruit adults in the United States and Europe who recently kept something personal. Include satisfied users of existing tools and people who rarely revisit saved items. The three profiles describe intentions one person may have at different times.

| Situation | Job and success | What could disprove the need |
| --- | --- | --- |
| Alex remembers a message while packing | Find the original wording, read it once and leave to contact a friend. | Search in the original conversation is faster and supplies missing context. |
| Jules looks back on a first apartment | Revisit move-in week, stop at the floor picnic and read the full note. | Manual browsing feels better than a timed sequence. |
| Morgan keeps a graduation photo | Preserve it without unexpected display and recover it on another device. | A private album already offers enough control. No repeat visit can still be satisfactory. |

[Public accounts](PRODUCT-MAP.md#voice-of-customer-snapshot) support the existence of these situations. The [persona journeys](CUSTOMER-JOURNEYS.html) and [simulated interviews](DISCOVERY-LOG.md#simulated-interviews) are hypotheses. The [market scan](BLUEPRINT.md#6-competitor-analysis--gaps) shows that familiar tools already offer search, playback or both. Demand, market size, regional differences and willingness to pay remain unmeasured. Test the return experience before investing in a new platform.

## 3. Navigation and screens

**Proposed hierarchy.** Home is the collection. Search and Keep are actions available there. Replay acts on a specific set. Spaces are optional views of the same records. Returning from a reader or overlay restores the previous view, filters, position and keyboard focus unless privacy or a deletion prevents it.

```text
Open → locked if configured → first visit or Home
First visit → Keep one thing | Try examples | Restore | Skip
Home → Keep → saved item → optional edit or move
     → Search / filters / Spaces → results → read one item
                                         → Replay eligible results → pause → full item
     → Settings → privacy, appearance, examples, backup, restore, erase
     → Help
```

| Surface | First action and content | Empty, error or exit |
| --- | --- | --- |
| Startup and lock | Wait for local data and honor the lock before rendering private content. | Load failure offers retry. Never show a fresh empty collection or erase data as recovery. |
| First visit | Explain the promise and browser storage. Offer one save, fictional examples, restore or skip. | No name, color choice, mood answer or category required. Examples must be identifiable and removable. |
| Home | Show Keep and Search, recent eligible items, active filters and a scoped Replay action. | Empty offers an ordinary photo or note. Distinguish no saves, no matches and no playable results. Never expose an excluded preview to fill space. |
| Spaces and results | Display the current scope, matching count, editable filters and reset. | Keep filters when opening an item. Offer to clear one condition without rebuilding the query. |
| Keep and confirmation | Paste, drop, choose images or write. Show destination and whether the item is a draft, saving or saved. | Retry in place. Optional context and moving come after the quick save. |
| Reader and editor | Show the full text, original media where available, date, context, Favorite, move, visibility and delete. | Closing the reader never starts playback. Warn before discarding unsaved edits. |
| Replay | Show scope and eligible count before starting. Provide previous, pause, next, full item and exit. | Return to results or explicitly play again. No forced reflection, rating or further save. |
| Optional check-in and Help | Keep guidance separate from ordinary browsing. Preserve the existing safety route and direct access to Help. | Cancel without recording a mood or starting playback. Verify regional resources before each pilot market opens. |
| Settings and recovery | Explain browser storage, optional lock, discreet mode, appearance, examples, export, restore and erase. | Confirm destructive actions and describe local versus exported copies. Show partial failures without a blanket success message. |

**Spaces.** Test four optional starters and user-created spaces. Preserve access to all seven existing spaces for current owners. All Memories is the underlying library, not another filing choice. Its ordinary view respects exclusions. See [space membership](#space-membership) and the [research comparison](DISCOVERY-LOG.md#alternatives-considered).

**Desktop and mobile.** On wide screens the collection stays central with secondary navigation and filters alongside. At narrow widths keep Keep and Search reachable without a side rail. Put Spaces and filters in labeled, dismissible panels. Support file selection everywhere the browser permits it. Offer paste, drop and installed Android sharing where available. No task may depend on hover, a keyboard shortcut or a native share target.

## 4. Functional requirements

The acceptance conditions below define the target behavior. Tests use fictional people and disposable collections.

### Keep and recover a draft

**K1 · Required.** As Alex, I can keep a message before returning to the conversation. Given one nonblank note or supported image, one submit creates one record. A group of selected images creates one record with several attachments. Confirm the record, destination and attachment count after storage succeeds. A second click while saving cannot duplicate it. Reject empty or unsupported input with an actionable explanation.

**K2 · Proposed spaces revision.** First use and Home saves can remain in All Memories without any space. Never infer the subject from an image or line of text. A save made inside a space belongs to that space, including My Ideas. Where a space composer collects a draft, label it unsaved until submitted. Use the editable occasion date, with file date or today as a fallback. Do not imply the inferred date is reliable.

**K3 · Required.** Simulate a rejected write, unavailable storage and interrupted multi-image save. Keep recoverable inputs in the open session, announce failure, allow retry or cancellation and reconcile partial records before retry. Reopening after retry shows one complete record. When decoding fails but the original persisted, distinguish unavailable preview from lost media and permit original recovery. A shared file must survive until persisted or explicitly discarded, with a clear path if the handoff expired.

### Space membership

**S1 · First prototype.** Offer Kind Words, My People, Little Moments and My Wins when a person wants to organize. Activate only the ones they choose. A person can skip all four or create a custom space before using any starter. No empty-space targets or compulsory filing. Favorites and date filters are views.

**S2 · First prototype.** Create a named space from a new or existing memory or from a selection. A name suffices. Reject blank names, offer to use an existing name when it matches after trimming and case normalization, and never merge by name alone. Permit rename and removal. Cancelling creation never discards a save. No nested spaces or shared ownership in this iteration.

**S3 · First prototype.** One memory can belong to zero, one or multiple spaces. Edits appear everywhere. Re-adding the same ID is harmless. Removing a membership or deleting a custom space leaves the original in the library and other spaces. Deleting the original is a distinct action that names the affected spaces. Undo restores applicable memberships. Combined results and Replay count each record once.

**S4 · Required before using real data.** Names are private user content. Keep personal space names out of analytics and concealed previews. Offer exclusion from general resurfacing for any space. An item in an excluded space cannot reach a general suggestion or mashup through another membership. Reading in a chosen space remains deliberate. Existing per-item restrictions always win. Explain the effect before removing the last exclusion and default to keeping the protection. Preserve My Ideas isolation.

**S5 · Compatibility.** Preserve all current identifiers, legacy labels, person fields, dates, flairs and exclusions. Do not infer new memberships or reclassify historical posts. Export and restore custom space identities, names, memberships and exclusions, including empty spaces. Test old archives, conflicting names, repeated imports and the same original in several collections. Keep the current path available until the new model passes on disposable copies.

### Find and manage one item

**F1 · Required.** As Alex, I can search saved text and context. Match title, body, people, meeting context, space, attached flair labels and occasion date. Match any attached flair consistently. Combine distinct filters by intersection, including kind, inclusive date range and Favorites. Explain that words inside image pixels are not indexed. Reject reversed dates without clearing the collection.

**F2 · Required.** Search can find My Ideas deliberately. Default results omit hidden items. A short command list must provide a route to all matching results. A ninth match remains reachable. Zero matches preserve the query, offer a reset or recent-image browse, and never trigger broad playback. Choosing a result opens the full item. Returning retains the query and position.

**F3 · Required.** As the owner, I can edit, move, favorite, hide, reveal, delete and undo. Persist successful changes across reloads. On a failed update, restore the old state and announce the failure. Undo restores the same record and attachments once. Removing the last visible item returns to the correct empty state. Moving or editing never silently clears an exclusion.

### Control visibility and recovery

**P1 · Required.** As Morgan, I can keep an item without surprise exposure. Explicitly hidden items stay out of ordinary results, global previews, automatic suggestions and slideshows. An intentionally opened visibility management view can reveal them after a deliberate action. Reveal for reading and remove the exclusion are separate actions. Do not require a reason.

**P2 · Required.** Items marked In memory or Not in my life now remain available for intentional reading. Suppress unsolicited content previews and automatic inclusion. A neutral result may invite deliberate opening. Opening one item never grants permission for the next. Explain that a status on one record does not automatically identify the same person in other photos.

**P3 · Required.** Export includes every saved nonsample record, available originals, dates, captions, tags and exclusions. Explain that the ZIP contains private material, including hidden items, and is readable outside the app. Distinguish export initiated from backup verified. Do not call a backup complete if referenced originals are missing. Avoid claiming that the PIN encrypts local storage or exported files.

**P4 · Required.** Validate a restore before committing new items. In an empty profile compare all records and originals with the source. In a merge, skip existing IDs without silently overwriting them. Report added, skipped, conflicting and failed counts. If visibility differs, explain which version would remain and require resolution before the affected item can play. A cancelled preflight leaves the collection unchanged. Retrying an interrupted import must not create duplicates. Explain that browser settings and PIN do not travel with the archive.

**P5 · Required.** Explain that clearing browser data can remove the collection. Lock before rendering content on protected startup. Describe the difference between a PIN, discreet appearance and exclusion from playback. Explain temporary local undo retention. Confirm full erase separately, clear local records, media, undo copies, personal preferences and pending shared content, and state that downloaded archives remain outside the app.

## 5. Replay contract

**R1 · Prototype.** As Jules, I can predict what will play. Start with the ordered IDs in the complete current results, before pagination. Intersect them with playback permissions, remove duplicates and preserve the displayed order. Never rebuild a second set from the entire library. A broader mix or mood selection must be explicitly named and chosen. General playback never includes My Ideas. An Ideas-only replay requires entering that space.

**R2 · Required for every playback route.** Recheck eligibility before the first slide, each transition, resume and Play again. Apply the same rules to buttons, keyboard shortcuts, commands, check-ins and Play from here. A selected start may begin with an eligible ID inside the set, followed by the remaining eligible items once in display order. A hidden or sensitive item opens alone for deliberate reading. Never insert it into a sequence as an exception.

| Eligible set | Proposed behavior |
| --- | --- |
| Zero | Explain that nothing in this selection can play. Offer to change filters. Keep restrictions intact. |
| One | Offer “Open moment” and open the reader without a timer. |
| Two through twenty | Show “Replay N moments” with the active scope. Play exactly those IDs once unless permissions change. |
| More than twenty | For this prototype, disclose “Replay first 20 of N” in displayed order. Keep all results browsable. Never silently shuffle or truncate. |
| Changes while open | Freeze the chosen IDs. Remove deleted, moved-out or newly restricted items immediately. Do not backfill. If the current item is removed, stop on a neutral state and offer to continue safely or exit. |
| Play again | Recheck the original selection and restrictions. Do not add newly saved or newly eligible records. A new selection starts from results. |

**R3 · Required.** Pause, previous, next and exit remain discoverable with touch, keyboard and assistive technology. Pause freezes progression. Leaving the tab or locking pauses and conceals the player. Return requires deliberate resume. Do not infer a successful visit from reaching the end.

**R4 · Prototype.** A long note can be opened in full from a paused slide. Returning keeps the current item paused, with no lost position. An inaccessible preview offers a readable alternative or skip. An image with no usable text must never be represented as a blank slide.

**Scope precedence.** A displayed result set includes every match across pages. For a selected start, move that eligible item to the front before taking the first twenty. Play again uses only the IDs admitted to that run, even when later changes leave fewer than twenty. A mood choice may narrow or reorder an explicitly named mix. It cannot reintroduce an excluded record or silently replace filtered results. If a global shortcut would start a different set, ask for an explicit choice first.

**Regression example.** Use the [eight-item collection](DISCOVERY-LOG.md#first-prototype--replay-these-results) with oldest first, June 1–7 and Favorites. Expect IDs 1, 2, 3, in order. Item 4 is not a favorite, 5 is outside the dates, 6 is hidden and 7–8 are sensitive. Starting at 2 yields 2, 1, 3. If 3 is hidden before it appears, the remaining run must omit it. Include a separate test for a match on a secondary flair.

## 6. Data and technical boundaries

Keep the React/Vite web app, browser storage and local ZIP path for this pilot. No server, account or data migration is required by the proposed navigation. The [current product map](PRODUCT-MAP.md#what-ships) describes implementation. This table assigns responsibilities to existing code areas without prescribing a rewrite.

| Boundary | Responsibility and invariant |
| --- | --- |
| [App shell](../web/src/App.tsx) and [onboarding](../web/src/components/Onboarding.tsx) | Own boot, lock, active view, drafts and overlay return. Do not render private content before readiness or mistake a load failure for an empty library. |
| [Store](../web/src/lib/store.tsx) and [database](../web/src/lib/db.ts) | Coordinate records and original media. Report durable success, undo and partial-write recovery. Keep existing IDs and schema compatibility. |
| [Post model](../web/src/lib/types.ts) and [filters](../web/src/lib/filters.ts) | Keep one canonical post per ID. Treat space, flair, date, Favorite, visibility, sensitivity and example status independently. Make search and feed agree on matching and exclusions. |
| [Search](../web/src/components/Palette.tsx) and [collection](../web/src/components/Main.tsx) | Keep a full set of matching IDs independent of the number of suggestions or cards visible on screen. Never leak thumbnails through an alternate entry point. |
| [Selection](../web/src/lib/replay.ts) and [player](../web/src/components/Replay.tsx) | Selection enforces scope and permissions. The player controls time and navigation. Neither can widen the chosen set implicitly. |
| [Archive](../web/src/lib/exportZip.ts) and [settings](../web/src/components/Settings.tsx) | Verify the archive, surface media gaps and conflicts, and preserve explicit restrictions. Do not upload originals or personal content as diagnostics. |

**Existing content.** Preserve all seven space IDs, records with only a primary flair, records with several flairs, undecodable originals and example markers. Test upgrade on disposable copies. Keep examples separate from personal results, counts, playback, exports and pilot measurements. Removing examples leaves real items untouched.

## 7. Quality and accessibility

These are proposed acceptance checks. No compliance certification or performance measurement is claimed.

- **Q1 · Input and focus.** Complete first save, search, playback, hide, restore and cancel by keyboard. Tab order follows the reading order. Overlays contain focus and restore it on close. Escape closes the active layer safely. Typing a space in a field never launches Replay. Provide visible focus and accessible names for icon controls.
- **Q2 · Perception.** Announce saved, failed, hidden, undo and result-count changes without reading private content unnecessarily. Do not rely on color alone. Target at least 4.5:1 contrast for ordinary text and 3:1 for large text and essential controls. Test both themes, 200% zoom and a 320 CSS-pixel viewport. No clipped actions or horizontal page scrolling.
- **Q3 · Motion and timing.** Respect reduced motion by removing drift and decorative transitions. Provide a manual advance option. Do not force a breathing intro or timed reading. Keep controls available when focused. Use a proposed minimum 44 by 44 CSS-pixel touch area for primary actions.
- **Q4 · Failure and privacy.** Test offline after the app has loaded, storage unavailable, quota exceeded, corrupt archive, partial media, interrupted save and restore, and refresh during a pending operation. Never send names, messages, image contents, searches or mood responses to analytics. Opening external Help must not transmit the collection.
- **Q5 · Compatibility.** Verify narrow touch and wide keyboard layouts. Include desktop Chromium, mobile Safari and Android Chrome in the proposed pilot matrix. Test supported installed sharing separately. When unavailable, file selection remains usable. Record tested versions and unresolved defects.

## 8. Pilot and release decisions

**Step 13 decision proposal.** [The Option A assessment](STEP-13.md) recommends interviews and fictional comparisons only. Count saving and retrieval together against both the current method and a simple curated note or album. A timed comparison requires equivalent capture and persistence. Simulated saves cannot establish the result.

**Protection gap to resolve before personal use.** Make item protection available before the first commit, including from a shared-file entry point. Respect it in pending rows, receipts, previews, suggestions, counts, accessible labels, undo, resumed playback and restore. Keep “Exclude from Replay” distinct from “Hide from ordinary browsing”. Never silently relax a legacy exclusion. See [the failure review](STEP-13.md#138-failure-and-trust-review). These conditions are pending verification.

**Baseline unknown.** The following are small-sample decision rules inherited from [Step 6](DISCOVERY-LOG.md#test-cards-for-the-next-real-sessions) and [Step 8](DISCOVERY-LOG.md#one-outcome). They do not estimate population demand.

| Stage | Evidence required | Decision |
| --- | --- | --- |
| Discovery | Interview 12–15 adults. Start with six US residents and six across at least two European countries. Compare successful and failed retrieval, browsing and rare returns. | If fewer than three of the initial twelve describe two costly or failed attempts, narrow the audience before broadening scope. |
| Fictional comparison | Six people compare the same materials using matched tasks with order alternated. Observe the first action before naming Replay. | At least five of six predict the three eligible items and stop or leave unassisted, with zero out-of-scope slides. Otherwise revise and retest. |
| Readiness | Exercise K1–K3, F1–F3, P1–P5, R2–R3 and Q1–Q5. Test every enabled prototype path as well. | Any silent failure, unexpected restricted display, unaccounted missing original or unresolved recovery defect blocks personal-content use. Fix, repeat and record the result. |
| Voluntary 14-day trial | With six completed follow-ups, ask about actual triggers and outcomes. Count each person once for a successful independent return. | Four of six support further investigation. Separately, three of six reporting two independent Replay days and a concrete benefit support greater Replay prominence. |
| Alternative route | Compare finding an item with the usual method, including effort at save time. | If four of six retrieve correctly with less effort and explain why, test retrieval-led Home. If both paths succeed, keep both visible. If neither wins, investigate why before adding features. |

Record independent return, prompted use, another tool chosen, unsuccessful attempt, no occasion and missing follow-up separately. An anniversary may fall outside the trial. A person who wanted preservation alone may have succeeded without revisiting. Use consented, de-identified research notes. Never require private screenshots or a person’s only copy.

**Delivery order.** Product and research own the questions and sample materials. Design owns accessible states and the two Home variants. Engineering and QA verify persistence, visibility, restore and selection with fictional records. Only then invite optional personal use. If scoped playback fails, disable the experimental entry points and retain safe reading and browsing. Never fall back to a wider automatic mix.

## 9. Boundaries and open decisions

**Outside this pilot.** No native rewrite, mandatory sync, screenshot OCR, automated emotional interpretation, public profile, third-party submissions, therapist workflow, streak, reminder campaign, widgets or pricing experiment. Existing optional functionality remains available subject to the same privacy rules. No health outcome is promised.

| Decision | Pilot default | Evidence that could change it |
| --- | --- | --- |
| Home emphasis | Keep and Search visible, Replay attached to eligible results | Compare voluntary use and actual advantages over existing tools. |
| Space structure | Four starter suggestions plus custom spaces, with no filing requirement | Compare delayed retrieval with blank and seven-space alternatives. Test My Progress against My Wins. No automatic merge. |
| Search investment | Match stored clues and offer recovery from empty results | Simulate perfect image transcription first. Invest only if it beats the current workaround. |
| Hidden search results | Omit hidden records by default and offer deliberate management | Compare recognition and exposure risks using fictional examples. |
| Pilot geography and language | US and two or more European countries, no specific countries assumed | Confirm recruitment access, session languages and support coverage before invitations. |
| Platform and payment | Web pilot without a payment step | Revisit after repeated failures of current capture routes or evidence of value worth paying for. |

**Next design handoff.** Show the same saved content on desktop and mobile through first save, failed retry, ordinary Home, filtered results, no matches, single reader, paused Replay, hidden-item management and a restore conflict. Preserve the acceptance conditions when exploring visual directions.
