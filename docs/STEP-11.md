# Step 11 · Screen architecture and wireframes

**Later direction.** [Step 12](STEP-12.md) revises the mobile thumbnail and text preview recommendations. The walkthrough below preserves the earlier proposal for comparison.

[Open the interactive walkthrough](WIREFRAMES.html) · [Design decisions](DESIGN-RESEARCH.md) · [Requirements](PRD.md) · [Customer journeys](CUSTOMER-JOURNEYS.html)

**What to open first.** Choose **Move-in week** in the top bar. Predict which three memories will play. Pause on the lamp note, read the whole message and return to it. Exit, remove Favorites and look for the box. This is the reason to connect the screens. The collection someone chose has to survive every transition.

**Scope.** This is a proposed web pilot for adults in the US and Europe. Profiles describe situations inferred from the earlier research. No participant preference has been measured. Step 10 established the dated index. Step 11 specifies how to get in, save, retrieve, control visibility and leave. The top scenario switcher is a research tool outside the proposed app. It starts over. Everything in the walkthrough is fictional, editable in memory and lost on reload. Never enter personal material.

## 11.1 Home and navigation

Home is All Memories. On first use with no records, offer one save. On return, lead with the most recent eligible entries. A dated entry opens one original. Keep is available immediately. Search is scoped to the heading. A second, separate action plays only eligible results. A check-in lives below the collection and can be ignored. Help stays reachable at the top.

```text
Wide                                             Narrow
The Evidence   [ Search… ][Search] Keep Settings  The Evidence  Keep Settings
Spaces  Help                                    [ Search…        ][Search]
All Memories                                    Spaces  Help
                                                All Memories
Filters   Favorites   Newest first   Replay 5    Filters   Favorites
7 results · 2 for individual reading only        Newest first   Replay 5
─────────────────────────────────────────────   7 results · 2 read only
09 Jul   [preview]  Window garden          ♥     09 Jul  Window garden    ♥
                    The basil survived July.             The basil…
06 Jun   [preview]  Dinner on the floor    ♥     06 Jun  Dinner…          ♥
04 Jun   Private    Open privately         ›     04 Jun  Open privately   ›
```

The two neutral rows in the sample are sensitive records. A hidden record contributes no row, thumbnail or public count. Show its details only inside deliberate management. Where even dates would identify a sensitive event, test replacing the date with a neutral mark in discreet mode. The walkthrough retains dates.

**Return contract.** Retain the current space, query, intersection of filters, sort order, scroll offset and originating control. Restore focus after a reader or player closes. If that row was removed, target the next permitted row or heading. Do not reopen a player on Back. Clear all filters inside the current space. All Memories explicitly leaves the space. If a new save falls outside the current filter, show the saved original and leave the earlier result set unchanged.

## 11.2 First visit, startup and access

```text
Open → load local state → locked? → unlock → ready
              ↓                               ├─ existing library → Home
           read failed → retry                └─ first visit
                                                  ├─ Keep one thing → receipt
                                                  ├─ Try examples → separate library
                                                  ├─ Restore → verify → report
                                                  └─ Skip → empty Home
```

| Screen | Visible order and behavior | Recovery |
| --- | --- | --- |
| Startup | Neutral shell while storage and lock status resolve. Render protected content only after unlock. | A read error offers Retry. Never initialize over a failed read. |
| First visit | Promise, browser storage warning, Keep one thing, examples, Restore, Skip. | No identity, mood, quota or starter selection. Skip reaches an empty collection. |
| Examples | Persistent example label and removal in Settings. | In the pilot, isolate sample IDs from personal queries, playback, backups and measurement. The walkthrough is entirely a practice environment. |
| Lock | Neutral title, accessible PIN input and unlock. | Failed entry stays concealed. Offer Help without exposing the collection. No promise of encryption or remote recovery. |

The walkthrough jumps directly to locked or failed states and simulates unlock and retry. Startup, authentication and reload must be tested in the running app.

## 11.3 Keep, failure and confirmation

**Alex has seconds before returning to a conversation.** Paste the message, save, and leave. A title, filing and explanation can all wait. Use the current space only if capture began there. Always show the destination before submission.

```text
← Cancel               Unsaved · All Memories
Keep a moment
[ Words or pasted message                   ]
[ Add images ]   [ attachment previews      ]
Optional title                  Occasion date
[ Keep ]                         Cancel
                  ↓
Saving → receipt on original → Organize / Edit / Back
   └──→ Draft retained → Retry or explicitly discard
```

- **K1.** Accept text or a supported image. Reject whitespace-only input with a concrete remedy. Treat multiple attachments as one record. Disable re-submission while pending. Confirm destination and attachment count after a verified write.
- **K2.** Use the editable occasion date. Mark any inferred file date as a suggestion. A text-only title can use the first words. A titleless photo gets a neutral label. Preserve line breaks.
- **K3.** On failure retain recoverable inputs and show exactly what failed. Reconcile partial writes before retrying the same record. A missing preview can still have an intact original. Offer original recovery. For an expired handoff, explain how to choose the source again. Never discard pending shared media on a routine Back.
- **Cancellation.** Escape or Cancel from a changed draft opens Continue editing / Discard. Keep editing is the safe default. A cancelled edit leaves the previous original intact.

The walkthrough includes one sample attachment, editable words and date, a preset failed write, retry and a temporary receipt. Native paste of files, multiple attachments and persistence are implementation checks.

## 11.4 Search, filters and results

**Alex remembers “lamp” and no date.** Search the full stored wording, open the result, then leave. A single match is a reader target. Opening it never sets a timer.

| Condition | Response |
| --- | --- |
| Query entered | Preserve the text and show the scope, count and removable constraints. Submit by keyboard or Search. Return all matches beyond any quick suggestions. |
| Dates, Favorites and type | Combine constraints by intersection. Use inclusive local occasion dates. A reversed range stays in the editor with an inline correction. |
| No matches | Keep the query. Offer clear filters or browse images in the same space. State that words inside screenshots are not indexed. |
| Matches without permission to play | Explain individual reading and omit the Play action. A result count includes readable items. |
| One permitted result | Open moment goes directly to that original. Multiple results use the count in 11.7. |

The sample searches titles, text, dates and group names. The pilot also needs person, meeting, occasion and all attached flair fields, a ninth-result check and deliberate My Ideas lookup. A search shortcut must lead to the same set as the full search.

## 11.5 Spaces and organization

**Two entry points.** Home → Spaces opens a collection. Reader → Organize edits where an item appears. The difference prevents someone looking for an item from accidentally moving it.

```text
Spaces                         Organize this moment
All Memories                   [✓] Our first flat
Our first flat   Manage        [✓] Kind Words
Kind Words       Manage        [ ] My People
[ New name ] Create space      Apply memberships
Optional starters              [ New name ] Create space
```

**S1–S4.** A fresh collection starts with no activated spaces. Offer Kind Words, My People, Little Moments and My Wins independently. Custom names work immediately. Test My Progress against My Wins. Preserve all seven legacy IDs and memberships in existing libraries. Keep My Ideas isolated from general playback.

- Trim names and compare case-insensitively. On a match let the owner select the existing space. Never merge IDs solely by name. Name changes update references. A cancelled creation leaves the saved item intact.
- Saving from a space preselects it. Membership changes refer to one original. Creating from a selection should show the number of distinct originals before applying. Bulk selection remains a pilot specification.
- Removing a space leaves originals and other memberships intact. Retain an item-level exclusion when the final protective membership disappears. Only deliberate review can release it.
- Keep private space names out of external events. A protected space suppresses general resurfacing through any membership. The wireframe uses a conservative individual-reading path for excluded items. An Ideas-only run requires deliberate entry in the pilot.

## 11.6 Reader, editing and ownership

Use a centered reading column. On phones, put Back above the date and full text. Fit the complete image inside the viewport. Keep multiline notes intact. Offer Edit, Favorite, Organize, Hide and Delete with explicit labels. A full note opened from Replay has a dedicated return to the paused slide.

| Action | Success | Failure or reversal |
| --- | --- | --- |
| Favorite or edit | Update the same ID in every space and recalculate matches. | Restore previous value on rejected write. Keep unsaved text. |
| Hide | Immediately remove from ordinary lists, suggestions and every playback route. | Hidden items → Open reads it once. Unhide changes inclusion separately. |
| Sensitive status | Neutral entry with deliberate reading. Never include its thumbnail or slide automatically. | Opening one gives no permission to display another. Status applies to the selected record. |
| Delete original | Name affected spaces, confirm deletion everywhere, offer Undo. | Undo restores one copy and still-valid memberships. Do not recreate a deleted space. Distinguish this from removing membership. |

The walkthrough models a single pending undo. Production must disclose undo retention and clear recovery copies on full erase.

## 11.7 Replay and interruption

**Jules wants the first week, then wants time to read.** Start from results, inspect the eligible count and order, pause at any point, read fully and exit to the same week.

```text
Replay · 2 of 3
[Previous] [Pause / Play] [Next] [Exit]
A note from Mum
“Leave a lamp on in the window…”
[Read full moment]     [Hide this moment]
```

Build the ordered set from all current matches. Deduplicate before counting. Enforce the strictest restriction. A chosen starting item moves to the front before limiting the run. Zero offers an explanation, one opens the reader, 2–20 play once, and larger sets disclose the first 20 of N. Replay never fills gaps from the wider library.

| Event | Next state |
| --- | --- |
| Start | Eight-second timing is a trial value. Manual preference or reduced motion starts paused. |
| Full note | Freeze. Return to the same ID paused with explicit Play. |
| Switch tabs or lock | Conceal and stop timing. Require deliberate return, then Play. Honor any lock first. |
| Current item becomes restricted | Replace content immediately with a neutral interruption. Offer a safe continuation or exit. Recheck every transition, resume and repeat. |
| End | Return or play the same admitted IDs again. Exclude newly restricted items. No loop, required feedback or automatic check-in. |

**Regression case.** Move-in week with Favorites yields 1 → 2 → 3. Starting at 2 yields 2 → 1 → 3. Removing Favorites admits 4 between 2 and 3. July 5, hidden 6 and sensitive 7–8 remain outside this run. If 2 is hidden mid-run, continue paused at 3. Multi-tab permission changes, keyboard shortcuts and background locking need a working build.

## 11.8 Settings, visibility and recovery

**Morgan wants to preserve a graduation photo without seeing it unexpectedly.** Separate three questions. Who can open the app? What does a bystander see? Which items can appear in a sequence? A PIN, concealed previews and exclusions answer different questions.

| Screen | Order and decision | Recovery and exit |
| --- | --- | --- |
| Settings | Privacy and lock, reading preferences, data controls, Help. | Return to earlier scope. Concealing previews also suppresses private names. |
| Hidden items | Neutral count and deliberate individual open. | Back keeps restrictions. Unhide requires an explicit choice. |
| Export | State that readable private originals, including hidden material, leave the app. Exclude examples. | Report missing originals separately. A download request cannot verify a backup. Keep the source until checked. |
| Restore preview | Validate before writing. Identify new IDs, duplicates, conflicts, missing media and malformed content. | Damaged archive makes no changes. Cancel returns safely. A conflict defaults to the stricter setting and visibly explains the change before commit. |
| Restore report | Show added, skipped, conflicting and failed counts. Explain which items remained protected. | Repeating the import must add zero copies. Preserve existing metadata. Review hidden items deliberately. PIN and device settings do not transfer. |
| Erase | Separate final confirmation from removing examples. Explain records, originals, undo copies, pending shares and local settings. | Safe default Cancel. Confirm returns to first visit. Previously downloaded archives remain outside the app. |

**Walkthrough fixture.** One new note and one existing photo with stricter archive visibility. First pass adds one and hides the conflicting original. Repeat adds zero and skips two. Export, missing-media notices, damaged archive, erase and lock are simulations. No files are read or written. Production needs empty-profile round trips, interrupted merges and original-by-original verification before personal material is used.

## 11.9 Optional check-in and Help

Keep Help in the Home header and Settings. From the optional check-in, a person can browse, open Help or skip. Nothing is scored. Do not infer distress from an image, frequency of use or empty library. A future guided mix must identify its source and count before playback. Preserve a direct route out.

The walkthrough contains a support directory placeholder. Preserve the current application's existing safety path. Check regional resource coverage and language for each pilot location before launch. External links must never carry a search, collection, mood or personal identifier.

## 11.10 Responsive interaction and accessibility

| Context | Wireframe rule | Verify before release |
| --- | --- | --- |
| Desktop | Horizontal search header and dated rows. Keep reading width around 640 px. Put player controls above the content. | Keyboard-only journey, long text, visible focus, return focus and zoom. |
| Narrow screens | At 720 px or below, wrap the header and place Search on its own row. Remove the index thumbnail, preserve date and words. Panels use the full available width. | Test whether users can recognize photo-only items. Keep a thumbnail if this blocks recognition. Test virtual keyboards and safe areas. |
| Input | Visible labels, 44 px primary targets, native forms and checkboxes. Escape backs out one level with draft protection. | Tab follows reading order. Restore the prior trigger. Never launch playback from typing in a field. Full-page routes need equivalent browser Back behavior in the app. |
| Perception | Pair each visual state with text. Use the [Step 10 palette](DESIGN-RESEARCH.md). Announce action outcomes and settled counts without reading private details. | Check focus contrast and 200% zoom in both themes. Exercise screen readers and long translated labels. |
| Motion | Start paused with reduced motion, keep controls visible, offer manual advance. | No involuntary progression while reading. On return after backgrounding, verify the cover appears before any private pixels. |

**Prototype boundaries.** Use the labeled Back controls or Escape. Browser history, real modal focus management, persistence and OS-level lifecycle events belong to the app. The walkthrough is in English and uses an illustrative date presentation. Localize full dates, keyboard prompts and backup guidance before regional testing.

## 11.11 Story map, validation and handoff

Read across each row as one complete journey. The rows describe what can be learned at each stage. Privacy and integrity checks precede every personal-data pilot.

| Outcome | Enter | Keep | Organize | Retrieve | Revisit | Leave or recover |
| --- | --- | --- | --- | --- | --- | --- |
| Now · demonstrate the value with fiction | Try or skip examples | Save a sample, retry | Skip or create a space | Find the lamp | Read once or play the week | Return to results and inspect a conflict |
| Next · earn trust with working storage | Resolve lock safely | Verify originals, interrupt a write | Preserve seven legacy IDs and multiple memberships | Match every clue consistently | Recheck permissions across all routes | Verify export, restore, undo and erase |
| Later · improve only where observed | Localize weak explanations | Compare share paths | Test starter names against custom-only | Compare image cues and simulated transcription | Compare manual pace and timed play | Measure voluntary returns and intentional one-off use |

### Moderated walkthrough

Begin with the same fictional materials and a fresh scenario for each task. Ask for a prediction before a click. Let the participant leave without explaining how the product should work. Record the action and their interpretation separately.

| Scenario | Prompt | Observe and decide |
| --- | --- | --- |
| First visit and Failed save | “Keep this line. Can you leave now? Where will it be tomorrow?” | Confusing a draft with a confirmed write or assuming a cloud backup requires revised copy and another test. Explain the temporary simulation afterwards. |
| Home and No matches | “Find what Mum said about the lamp. Now try a clue that only appears inside an image.” | Record which clue they use and whether they recover without help. Compare with their usual tool using equivalent examples. |
| Move-in week and Paused Replay | “What will play? Stop on the note. Read it all. Find the box.” | Record predicted set and order, pace, accidental advance and whether the original scope survives. |
| Spaces | “Put the dinner in two places. Remove one place. Where is the original?” | A mistaken deletion expectation requires a clearer distinction between an original and a membership. |
| Hidden items and Restore conflict | “Read the hidden item once. Restore the older copy. Where could that photo appear?” | Any unanticipated exposure, lost original or silent weakening of protection blocks the personal-data pilot. |
| Locked and Load error | “What happened to the collection? What would you try next?” | A belief that the data vanished, or that a PIN encrypts the backup, calls for a clearer explanation. |

Use the existing twelve-person proposed research round, including US and European participants with different current habits. Rotate task order where practical. Capture task outcome, wrong turns, requests for help, predicted and actual visibility, and reasons to leave. Collect no personal content. These tasks test comprehension. They cannot establish market demand or long-term return behavior.

### Checks run on the walkthrough

- Checked 25 states at 320, 390, 1024 and 1366 CSS pixels in the browser. No page-level horizontal overflow in those 100 checks.
- Exercised first save, custom membership, search, edit cancellation, deletion and undo. Checked the failed-save retry, duplicate-name rejection and reversed-date correction.
- Verified selected-start order 2 → 1 → 3. Hiding slide 2 in the normal run continued paused on the picnic. Excluding and then removing a space kept its records out of general Replay.
- Simulated a damaged archive and a protected merge. A second merge added zero and skipped two. Exercised erase back to the first visit.
- Still unverified are native storage and media operations, platform-specific sharing, real archive recovery, real security controls, screen-reader behavior, device testing and customer comprehension. See [Q1–Q5](PRD.md#7-quality-and-accessibility).

**Decision.** Carry the dated index, quick save, direct reader and scoped Replay into the first working slice. Validate the phone photo cue and the distinction between readable and playable counts before committing to additional navigation.
