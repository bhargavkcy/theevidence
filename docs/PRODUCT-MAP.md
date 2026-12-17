# The Evidence product map

**Current prototype revision.** [Home and weekly Moments](HOME.html) opens directly into a three-column collection. The [revision notes](STEP-13B.md) explain tags, spaces, viewing counts and Hide. All changes are temporary. The running app remains separate.

**Step 13B.** [The standalone prototype](THE-EVIDENCE.html) and [customer walkthrough](STEP-13B.md) demonstrate the selected experience. Its temporary collections, visibility controls and practice recovery have no connection to the running app or its stored data.

**Step 13 review.** [Static findings and acceptance checks](STEP-13.md#138-failure-and-trust-review) distinguish the current slideshow exclusion from the stronger proposed hidden state. Review protection before first save, quick-search thumbnails, selected-start and repeat eligibility, interrupted shares, missing media and conflicting restore IDs. These are pending pilot checks. The strategy review changed no running behavior.

**Step 12 research.** [The written direction](STEP-12.md) covers media parity, privacy and proposed reading behavior. The eleven content scenarios and 264 combinations describe future checks. No new interface, playback logic, storage feature or user study shipped with this record.

**Step 11 walkthrough.** The [Step 11 screen specifications](STEP-11.md) and [interactive walkthrough](WIREFRAMES.html) use temporary examples. They document design intent. Continue to verify actual delivery and open gaps against the implementation below.

**Step 10 proposal.** The [design direction](DESIGN-RESEARCH.md) and [three-layout study](DESIGN-STUDY.html) are separate from the running app. Compare the dated index against the current Home. Verify saved drafts, filter-aware playback, exclusion rules and restore conflicts in the working app before treating the study as delivered behavior.

**Step 9 handoff.** [PRD.md](PRD.md) specifies the proposed web pilot. This map describes the current app and verification work. No feature is marked delivered by its inclusion in the PRD.

**The Evidence is a private place to keep meaningful moments and find them again when you need them.**

Save a message, a photo, or a few words while the moment is fresh. Search for something specific, or start Replay to watch a slideshow of saved moments. A person might come back to feel closer to someone, celebrate progress, or find encouragement on a hard day.

The target markets are the **United States and Europe**. For initial research, focus on people who already save personal moments across apps. Include work, relationships, and everyday life. The [interview plan](BLUEPRINT.md#validation-before-heavy-build-23-weeks) tests when people want to find one item and when they want a slideshow.

Use this document for the current app and open product questions. The [blueprint](BLUEPRINT.md) records the original discovery work and longer-term proposals. The [design system](../DESIGN.md) covers the UI and the [web README](../web/README.md) covers setup and shortcuts.

## Spaces

The table below describes the **current seven**. The [proposed four starters plus custom spaces](DISCOVERY-LOG.md#four-starters-to-test) are a research recommendation. The current app still assigns one fixed section per record.

| Group | Space | What belongs there |
| --- | --- | --- |
| About me | Kind Words | Kind things people said and ways you helped |
| About me | My Wins | Big and small achievements, effort, and firsts |
| About me | I Got Through It | Hard things you made it through |
| My people | My People | Moments with the people close to you |
| My people | Good Humans | Kind people and what they did |
| My life | My Ideas | Thoughts worth keeping |
| My life | Happy Little Things | Small moments that made you smile |

Each space should have an everyday name, a distinct use, and examples of things people already save. Posts can have multiple flairs. The [space configuration](../web/src/lib/sections.ts) defines the exact names, flairs, and copy. My Ideas stays out of the default Home feed and comfort replay and is accessible directly and through search.

### Spaces proposal and compatibility

The [proposed membership rules](PRD.md#space-membership) change what a space means. A record would live once in the library and could belong to multiple named collections. The current [post type](../web/src/lib/types.ts) requires one predefined section. [Section lookup](../web/src/lib/sections.ts#L204) assumes a known ID, and [the composer](../web/src/components/Composer.tsx) gives Good Humans a specific person format. Do not substitute arbitrary user names for section IDs.

- Keep legacy section metadata separate from user-created collection membership. Verify a fresh unfiled save is not displayed as Little Moments by default.
- Preserve existing I Got Through It, Good Humans and My Ideas independently. Happy Little Things keeps its existing name for current owners. No historical post moves automatically.
- Test one message in Kind Words and a custom collection. Edit it, remove one membership, rename the other, then delete the collection. The original remains once. Distinguish this from deleting the memory.
- Round-trip custom names, empty spaces, links and exclusions with a disposable backup. A second membership must never widen visibility. Check a hidden or sensitive original in both a starter and a custom space.

## What ships

- **Capture and organize.** First-run onboarding invites users to keep one thing. Home paste/drop saves to Happy Little Things and opens a Keep sheet to move it. Spaces have a composer. The reader supports editing, moving, and deleting. Delete offers undo.
- **Recall.** Home and My People offer check-ins. Replay can weight posts by mood and flair. The random pool excludes hidden items. Surprise picks normally skip posts marked In memory or Not in my life now. Starting from a chosen post changes that protection for the queue. See [journey checks](#journey-checks).
- **Storage and privacy.** The React/Vite app keeps posts, media, settings, and undo records in the browser. Saves wait for storage. First-run failure feedback remains a [pilot check](#pilot-checks). Settings offers ZIP export and merge restore. Originals are kept even if a preview cannot be decoded. App lock and discreet mode are optional. Browser storage can still be cleared, so backups matter.
- **Data compatibility.** IndexedDB migrations keep old posts readable. The v3 model supports multiple flairs, person status, and images whose previews could not be decoded. See [the data model](../web/src/lib/types.ts), [migrations](../web/src/lib/db.ts), and [backup code](../web/src/lib/exportZip.ts).
- **Mobile and examples.** An HTTPS install can accept shares on supported Android browsers. The built-in example posts are composites and can be added or removed from Settings.

## Step 9 implementation checks

| PRD requirement | Existing behavior or risk | First verification |
| --- | --- | --- |
| [K1–K3 · Save](PRD.md#keep-and-recover-a-draft) | The [store](../web/src/lib/store.tsx#L132) can write originals without thumbnails after the post transaction. [Shared files](../web/src/App.tsx#L132) are removed from the temporary cache before save completion is known. | Fail the last media write and reload. Check for orphaned records and duplicated retries. Repeat with a shared file using fictional media. |
| [F1–F3 · Find](PRD.md#find-and-manage-one-item) | Feed, global search and Replay do not apply identical matching and visibility rules. | Add nine matches, one secondary flair and a hidden image. Check the full results route, safe previews, no-match recovery and return position. |
| [P1–P5 · Protect](PRD.md#control-visibility-and-recovery) | The [database](../web/src/lib/db.ts#L145) retains temporary undo copies and purges older ones on startup. The [archive](../web/src/lib/exportZip.ts#L8) can list media whose original is unavailable. | Verify disclosure, cancelled restore, conflicting IDs and missing media. On a disposable profile, check full erase across records, undo copies, settings and pending shares. |
| [R1–R4 · Replay](PRD.md#5-replay-contract) | Current weighted selection and selected-start insertion differ from ordered filtered playback. | Run the eight-item comparison below through every entry point. Repeat with permission changes, 0, 1, 20 and 21 eligible items. |
| [Q1–Q5 · Quality](PRD.md#7-quality-and-accessibility) | Desktop and mobile controls, keyboard routing, sample isolation and failure states need end-to-end verification. | Run the proposed browser matrix, reduced-motion, zoom, assistive-technology, offline and lock checks. Record environment and result separately. |

## Step 8 pilot checks

The [priority decisions](BLUEPRINT.md#83-features-by-priority) and [opportunity solution tree](DISCOVERY-LOG.md#opportunity-solution-tree) propose changes to test. The table below is a verification plan, not a report of passing tests.

| Order | Starting point | Inspect or test | Acceptable outcome |
| --- | --- | --- | --- |
| Before personal content | First-run text and image save | Simulate a storage failure, retry and reopen. | No false confirmation. A useful error, a recoverable draft and exactly one persisted item. |
| Before personal content | Visibility and recovery | Run the [journey checks](#journey-checks) and [recovery checks](#checks-before-personal-content) with invented items. | No unintended restricted playback. The person can explain thumbnail visibility, skipped records and the effective state after restore. |
| First prototype | Replay these results | Use the [eight-item example](DISCOVERY-LOG.md#first-prototype--replay-these-results). Compare the feed’s actual matching IDs with the playback queue. | Only items 1, 2 and 3 qualify. Item 4 fails Favorites, 5 fails date, 6 is hidden and 7–8 are sensitive. No substitutions or duplicates. |
| Boundary cases | Empty, single, long and changing result lists | Clear all matches, leave one, exceed the current selection cap, then hide an item and replay. | Empty scope never falls back to the library. One item can be read directly. Explain any cap. Newly excluded items cannot return on Play again. |
| Alternative | One-item search | Compare an uncaptioned screenshot, an optional clue and date browsing against a familiar chat. | Record total effort across saving and finding. A deliberate single-item visit can succeed without playback. |

**Entry points to compare.** [Main](../web/src/components/Main.tsx#L52) and the [keyboard shortcut](../web/src/App.tsx#L298) use view or section. The [command palette action](../web/src/App.tsx#L334) starts a general mix. [Play from here](../web/src/App.tsx#L407) names a starting item. [Play again](../web/src/App.tsx#L191) clears that starting ID. A proposed filtered action must either preserve the same scope across equivalent controls or clearly label a different scope. Check the complete eligible set, not just the first visible slide.

**Another discrepancy to verify.** The [feed filter](../web/src/lib/filters.ts#L39) compares the main flair, while [Replay](../web/src/lib/replay.ts#L26) can match any attached flair. Add a post whose second flair alone matches. For the proposed action, start with the displayed result IDs and then apply playback exclusions. Reconstructing filters separately could admit an item the person never saw.

## Open questions

See the [visual journey maps](CUSTOMER-JOURNEYS.html) and [Step 7 measurement plan](DISCOVERY-LOG.md#measurement-and-responsibility). These are scenarios for testing, not participant findings.

The [working user profiles](BLUEPRINT.md#4-user-personas) frame the Home decision. Compare finding one known item with exploring a collection. Respect playback exclusions in both paths.

- **Product and safety.** Validate whether people capture regularly and remember to replay on difficult days. Test whether concrete personal memories help, and review sensitive flows and copy before wider use. Decide whether My Ideas belongs alongside the comfort flows.
- **Capture and discovery.** Validate the seven spaces with a card sort and test whether allowing later filing is enough. Explore a quieter Home and right rail, per-space empty states, and a clear path back to saved evidence.
- **Privacy and distribution.** Test browser storage and backup recovery across devices. Decide when to pursue native sharing, a user-owned folder or optional sync, encryption, and localization. Keep scanning or OCR decisions tied to a demonstrated capture problem.
- **Future ideas.** People pages, a letter from a good day, asking close friends for evidence, and a work-focused proof pack remain proposals. The [blueprint](BLUEPRINT.md) has launch personas, metrics, and roadmap assumptions.

## Voice-of-Customer Snapshot

### 1. Scope

**16 December 2026.** What brings someone back to a private collection, and what would make them leave? The evidence below comes from US, UK and German App Store listings, Google Play, Reddit and Apple Community. Storefronts identify markets, not reviewers’ residence. Reddit locations are unknown. This is a qualitative sample of public accounts, including older posts. It cannot estimate prevalence, growth or regional differences.

Store reviews favor motivated users and can reflect older versions. Support forums select for problems. Reddit threads attract people who relate to the topic. Repeated snippets of the same review count once. [PraiseJar](https://apps.apple.com/us/app/praisejar/id6756895595) and [BrightPocket](https://apps.apple.com/us/app/brightpocket-compliment-log/id1521773296) yielded little detailed feedback. Most evidence comes from adjacent products and existing habits.

### 2. Need themes

**Keep encouragement within reach**

- Concentrated in [one 2025 discussion](https://www.reddit.com/r/LifeProTips/comments/1kzfybu). One person saved “sweet texts and compliments in a Notes folder” and another printed farewell notes to “periodically look at it.”
- Reading — these people already have a working system. A new app needs to improve the return visit enough to justify another place to save things.

**Rediscover what I forgot I saved**

- Recurring across sources. A [screenshot collector](https://www.reddit.com/r/ADHD/comments/1y84cam/how_do_you_deal_with_screenshots_you_take_to_save/) wrote “the screenshot is where it ends.” A [UK 1 Second Everyday reviewer](https://apps.apple.com/gb/app/1-second-everyday-video-diary/id587823548) described intending to revisit photos and videos but “a few days later I’ll have forgotten.”
- Reading — forgetting an item exists differs from failing to find it. The screenshot account includes practical information, so test whether the same thing happens with sentimental saves.

**See how my life has changed**

- Recurring across formats. A [US Day One reviewer](https://apps.apple.com/us/app/day-one-daily-journal-diary/id1044867788?platform=iphone&see-all=reviews) described resurfaced entries giving them “tremendous insight and reflection.” A [German 1 Second Everyday reviewer](https://apps.apple.com/de/app/1-second-everyday-tagebuch/id587823548?platform=iphone&see-all=reviews) enjoyed revisiting “mein „Lebensvideo“” (my life video).
- Reading — revisiting ordinary days together may reveal change. Neither account establishes demand for a slideshow of messages.

**Decide when a memory comes back**

- Recurring across products. An [iPhone user](https://www.reddit.com/r/iphone/comments/1kws51s/is_there_a_way_to_prevent_photo_memories/) asked “Is there a way to prevent this without deleting all the photos?” A [Google Photos user](https://www.reddit.com/r/heartbreak/comments/1rwv1lo/how_do_i_get_google_photos_to_stop_recommending/) reported “every time I'm digging in my treasure chest for memories she's popping up.” Both described former partners. An [Apple Community post](https://discussions.apple.com/thread/252886017) raised a different concern about automatic grouping of family photos.
- Reading — saving an item and consenting to surprise playback are separate choices. Existing controls may be hard to discover. These reports do not establish a current software defect.

**Keep memories without falling behind**

- Recurring across Reddit threads. A [longtime diarist](https://www.reddit.com/r/Journaling/comments/17h3ef5) who stopped after four years said “it was too much pressure.” Another [journal user](https://www.reddit.com/r/getdisciplined/comments/1s8f08j/question_why_do_i_always_stop_journaling_after_34/) wrote “the streak thing killed journaling for me too.”
- Reading — some people experience missed entries as a backlog. A person returning after months should be able to pick up immediately.

### 3. Competitor weak points

- **Photo libraries, recurring reports.** The iPhone and Google accounts above describe unwanted reminders. Test how easily people can keep something out of Replay while retaining it in search.
- **Day One, isolated switch.** A [subscriber discussion](https://www.reddit.com/r/dayoneapp/comments/1om4sms/dayone_recently_raised_their_price_to_50_dollars/) includes “I can't justify the DayOne Subscription cost” for access across devices.
- **1 Second Everyday, mixed reviews.** One [UK reviewer](https://apps.apple.com/gb/app/1-second-everyday-video-diary/id587823548) wrote “Paying for pro feels expensive” while another wrote “I never pay for apps… except this one!” These accounts establish disagreement about value, not a price point.

### 4. Switching triggers

- **Reported switch.** The Day One commenter moved to Apple Journal despite describing it as a downgrade. A cheaper familiar option can outweigh feature breadth.
- **Reported pull.** The US Day One reviewer imported a decade of writing. An existing archive can make rediscovery useful immediately. Test with a handful of existing moments before considering bulk import.
- **Counterexample.** A [ForgetMeNot reviewer](https://play.google.com/store/apps/details?hl=en_NZ&id=com.dendric.forgetmenot) wrote “we collab on a lot of jars now!” This is one unlocated account of shared use. People who primarily want to co-create a scrapbook may prefer a different product.

### 5. So what?

**Opportunity hypotheses**

1. **Medium confidence.** People may forget meaningful saves before they have a reason to search.
2. **Medium confidence.** People may avoid a collection when they cannot predict which memories will appear.
3. **Medium confidence.** Recording ordinary moments can become an obligation if a gap feels like failure.

**Competitive comparisons**

- **Moderate evidence.** Unwanted resurfacing appears across two photo products. Compare the ability to exclude a person or moment without deleting it.
- **Limited evidence.** A recurring fee can prompt a move to a simpler app. Compare with the person’s current free method before proposing a price.

**Interview assumptions to test**

1. **Unverified.** A saved personal item went unseen because the person forgot it existed. Ask “What brought the last one back to your attention?”
2. **Unverified.** A sequence is more useful than a single item. Ask “After you found it, what did you do next?” Track voluntary Replay separately from opening a single item.
3. **Unverified.** A reason to switch exists. Ask “When did you last change how you keep memories? What did you move, leave behind or pay for?”

**Before a pilot.** Code inspection found that [starting from one item](../web/src/App.tsx#L179) disables the [surprise filter](../web/src/lib/replay.ts#L27) for the entire queue. Verify with sample data that choosing one sensitive item never opts unrelated restricted items into playback. This has not been tested in a browser.

## Journey checks

Step 7 adds three transitions that are easy to miss when testing one screen at a time. These observations come from source review. Use invented content for reproduction.

| Transition | What the implementation does | Proposed check |
| --- | --- | --- |
| Alex moves between feed search and global Search | [Feed filters](../web/src/lib/filters.ts#L34) exclude hidden posts by default. The [global palette](../web/src/components/Palette.tsx#L36) searches all posts, takes eight matches and can display thumbnails. [Hide](../web/src/components/PostView.tsx#L248) describes slideshow exclusion. | Hide a test photo, search for its unique caption both ways and ask what people expect to see. Repeat with nine matches. Distinguish a missed item from an unexpected preview. Hiding from playback does not guarantee concealment in Search. |
| Jules moves from filtered results to Replay | [Main](../web/src/components/Main.tsx#L52) passes the view or section. [Replay startup](../web/src/App.tsx#L179) selects from posts without the visible date, query or Favorites filters. [Play from here](../web/src/components/Main.tsx#L40) usually supplies a starting ID without the current section. | Put a favorite in the chosen week and a nonfavorite outside it. Compare Home Play, section Play and Play from here. Inspect the full eligible set, including Play again. A lucky shuffle cannot prove a boundary. |
| Morgan restores an archive over an older copy | [Export](../web/src/lib/exportZip.ts#L8) includes nonsample post metadata and available media. [Merge](../web/src/lib/store.tsx#L184) skips existing IDs. The [Settings explanation](../web/src/components/Settings.tsx#L276) describes that rule. | In one profile keep an older visible copy. In another, hide the same ID and export it. Restore into both an empty profile and the older collection. Compare eligibility before playback. Reverse the visibility states too. Explain what remains local, including settings outside the post archive. |

These are different promises. A control for slideshow eligibility does not automatically cover thumbnails, a search filter does not necessarily select the playback queue, and importing a ZIP does not synchronize existing records.

## Pilot checks

The [Step 6 simulation](DISCOVERY-LOG.md#simulated-interviews) suggests the following tests. These are code observations and proposed scenarios. No participant has attempted them yet.

| Situation | Current behavior to examine | What to learn with fictional content |
| --- | --- | --- |
| Alex remembers a phrase from an image | [First image save](../web/src/components/Onboarding.tsx#L42) sets empty text fields. [Search](../web/src/lib/filters.ts#L27) reads text and metadata, not image pixels. | Save an uncaptioned screenshot and search a phrase visible only in the image. Compare with a person or occasion cue and with the original chat. Decide whether a cue is worth adding. |
| Jules wants to linger | [Replay](../web/src/components/Replay.tsx#L48) clips long text and advances on a timer with a pause control. | Try one long message among photos. Can someone read the full item and return without losing their place? Ask why they stopped. |
| Morgan opens one sensitive item | [Replay selection](../web/src/lib/replay.ts#L27) applies restrictions conditionally. The selected item is also inserted separately. | Verify the intended item can be opened deliberately without exposing a different restricted memory. Include a group photo and a changed preference. |
| Someone has no praise to save | [Onboarding](../web/src/components/Onboarding.tsx#L92) emphasizes proof and hard days, then introduces seven spaces before first capture. | Compare with a neutral invitation to save one ordinary photo or try an example. Ask what they think belongs here before explaining the app. |

### Checks before personal content

The [Step 6 interview guide](DISCOVERY-LOG.md#step-6-discovery-interviews) can be used immediately without personal content. The following checks are pending before a trial with real memories.

- **First save.** Simulate a failed write in [onboarding](../web/src/components/Onboarding.tsx). Verify the draft remains, the error is visible and retry saves exactly once.
- **Replay boundaries.** Start from an ordinary item and then an explicitly selected sensitive item. Verify unrelated restricted items stay out of the full queue and subsequent replays.
- **Recovery.** Export a fictional collection, restore it in a separate browser profile and compare text, media and exclusions. Explain what clearing browser data can remove.

Track finding one item, browsing manually, choosing Replay and leaving as separate outcomes. Distinguish self-initiated returns from prompted sessions. The [discovery log](DISCOVERY-LOG.md) holds the research history and future findings.

## Research leads

These references informed earlier design work. They are leads for validation of the product’s assumptions.

- **Hope Box / Virtual Hope Box:** Wenzel, Brown & Beck (2009); Bush et al. (2015).
- **Mood-congruent memory:** Bower (1981); Matt, Vázquez & Campbell (1992).
- **Overgeneral memory in depression:** Williams et al. (2007).
- **Positive recall in depression:** Joormann, Siemer & Gotlib (2007) (it didn't help); Werner-Seidler & Moulds (2012) (concrete re-living helps, evaluative recall hurts); Dalgleish et al. (2013) (method of loci).
- **Positive data log:** Padesky (1994).
- **Self-affirmation:** Steele (1988); Cohen & Sherman (2014). **Backfire for low self-esteem:** Wood, Perunovic & Lee (2009).
- **Savoring:** Bryant & Veroff (2007). **Three Good Things:** Seligman (2005), with replication limits (Mongrain & Anselmo-Matthews 2012). **Gratitude effect sizes:** Davis et al. (2016).
- **Nostalgia and social snacking:** Sedikides & Wildschut; Zhou et al. (2008); Gardner et al. (2005).
- **Relationships:** Gottman (5:1 during conflict); Weiss (1980) on sentiment override.
- **Self-efficacy:** Bandura (1997). **Narrative identity:** McAdams.
- **Contingent self-worth:** Crocker & Wolfe (2001). **Self-compassion:** Neff & Vonk (2009).
- **Affect labeling:** Lieberman (2007). **Bad is stronger than good:** Baumeister et al. (2001).
- **Asking about suicide doesn't increase risk:** Dazzi et al. (2014). **Safety planning:** Stanley & Brown.
- **Undervaluing gratitude:** Kumar & Epley (2018).
- **Abstinence-violation effect:** Marlatt.
- **Defusion:** Hayes (ACT).
