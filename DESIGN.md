# The Evidence · Design direction

**Current prototype.** [Open Home](docs/HOME.html) · [Step 13B revisions and walkthrough](docs/STEP-13B.md). The owner requested the familiar three-column experience, richer colors, quick posts, prioritized tags and weekly Moments after reviewing the [earlier archive](docs/THE-EVIDENCE.html). This revision supersedes earlier presentation recommendations for evaluation. Real-data approval remains pending.

## Step 10 historical direction

**Current recommendation.** [Step 12 research and design decisions](docs/STEP-12.md) refine the dated index. Use available space for real words or a recognizable image, preserve both when present and keep the same controls across formats. The previous study remains a record of alternatives. No final visual design has been approved.

**Decision for the first prototype** · Start with a dated index. Give notes and photographs equal standing. Let someone open one original and leave, or deliberately play the visible selection. A successful visit might last ten seconds.

[Compare the three directions](docs/DESIGN-STUDY.html) · [Requirements](docs/PRD.md) · [Journeys](docs/CUSTOMER-JOURNEYS.html) · [Research and transcript](docs/DISCOVERY-LOG.md)

The design study is self-contained. Open it in a browser, switch A/B/C while keeping the same search, and use the scenario menu to inspect first visit, failed save, hidden items and restore conflict. Keep uses a fixed fictional note. Reload resets the study. The production app still uses [its own styles](web/src/styles.css) and [existing spaces](web/src/lib/sections.ts).

**Step 11 continuation.** [Screen architecture](docs/STEP-11.md) and [connected wireframes](docs/WIREFRAMES.html) apply the dated index to the full journey.

## 10.1 Design philosophy and emotional identity

**Let the owner decide what a memory means, when it appears and when to stop.** Step 6 gave us plausible situations from public accounts and simulated interviews. Step 7 followed each through the point of leaving. Step 8 and the PRD turned those intentions into tasks and safety rules. These are design hypotheses for adults in the US and Europe. We have no direct evidence that a particular visual treatment produces a given feeling.

| Question | Answer and consequence |
| --- | --- |
| What should I feel in five seconds? | “These are mine. I can find something or put it away.” A newcomer sees the promise, storage boundary and Keep. A returning owner sees Search, Keep and the current collection. Test whether they can predict what plays. |
| What personality fits? | Attentive, plainspoken and comfortable with silence. Say “Kept in All Memories.” Leave the meaning of a promotion, an ordinary dinner or a loss to its owner. |
| How is trust visible? | Put “Saved in this browser” beside confirmation. Explain clearing data before the first save. Show explicit visibility controls. Explain that a PIN gates access and a downloaded backup can be read outside the app. Use a lock only for a real lock state. |
| What gets attention? | The original phrase, face or object and its date. Keep space labels secondary. Remove the greeting, statistics and competing prompts from the first reading path. Never invent a caption for a blank photo. |
| What if the person feels different today? | A hurried Alex can search and leave. Jules can linger or pause. Morgan can suppress previews and exit. Offer Help directly. A check-in is optional and never a condition for reading. |
| What makes this recognizable? | A small folded bookmark, a consistent day and month column, warm paper and a restrained serif title. Repeat the date and original wording in the reader so a person can recognize where they landed. |
| What do we avoid? | Surprise slides, guilt about an empty collection, mood diagnoses, celebratory confetti, streaks, generated affirmations and fake sample memories mixed into personal results. |
| What makes it feel carefully made? | Accurate crops, readable long messages, consistent alignment, remembered position, clear save receipts and recovery after failure. Every extra choice must help someone save, find, control or recover something. |

**Five-second check.** Show the opening screen briefly, then remove it. Ask “What belongs here?”, “Where would you put a screenshot?” and “What would you expect someone else using this browser to see?” Record the answer before describing privacy. Confusing local storage with synchronization or encryption requires a copy or placement change.

## 10.2 Reference decisions

| Observed pattern | Borrow | Limit |
| --- | --- | --- |
| [Day One web](https://dayoneapp.com/guides/day-one-on-the-web/getting-started-on-the-web/) and [filters](https://dayoneapp.com/guides/getting-started-with-day-one/filters/) | Keep a chronological route back to an original. Retain filters on return. | A screenshot can stand alone. Writing a journal entry would add work. |
| [Apple Photos filtering](https://support.apple.com/en-gb/guide/iphone/iph2e66e2f2c/ios) | Make sorting and Favorites visible in the collection. | Show a text excerpt as clearly as an image. Favorites is a view over existing items. |
| [1 Second Everyday date selection](https://help.1se.co/en/articles/3703781-how-to-choose-the-dates-to-mash) | Choose a time window before playback. | Also expose the eligible count and order. A single result opens for reading. |
| [21st gallery examples](https://21st.dev/%40my/components/image-gallery) | Compare a regular image grid with the dated list. | Avoid masonry where people need to predict playback order. |
| [Current Home](docs/reviews/v4-shots/NEW-home.png) | Retain the warm type pairing. | Two prompts to revisit, progress graphics and an unsolicited preview compete with the owner's first decision. |

These references supply interaction patterns. Preference, repeat use and regional differences still need testing. The 21st CLI required sign-in, so the comparison uses public material and original local examples.

## 10.3 Hierarchy and layouts

1. **Before display**, resolve loading and lock state. On failure offer Retry. Never imply that a collection has vanished by rendering an empty library during a read error.
2. **First visit**, explain “Keep a message, a photo or a few words. Find them again when you need them.” Show browser storage limits, Keep, Try examples, Restore and Skip. Clearly separate removable examples.
3. **Home**, lead with Search and Keep. Then show All Memories, current sort, filters and result count. Put the eligible Replay count next to that scope. Default to recent first. Our first flat uses oldest first deliberately.
4. **Spaces**, offer Kind Words, My People, Little Moments, My Wins and Create space. Filing can wait. Keep all seven existing spaces for owners. One item can appear in several spaces. Count it once and preserve the strictest restriction. Test My Wins against My Progress.
5. **Keep**, accept paste, image selection or words. Show the destination. Keep the draft during a write. Offer optional person, date and space after success. “This note hasn’t been saved. Your draft is still here.” gives a retry only when the draft really is intact.
6. **Find**, combine search and filters. Distinguish no saves, no matches and nothing eligible. Preserve the query and allow one filter to be removed. State that text inside screenshots is not indexed. Offer date and image browsing.
7. **Read**, show original media at its natural ratio, full words, date and context. Expose Favorite, visibility, edit, move and delete with undo. Back restores the earlier query, scroll position and focus. If an item disappears, focus the next safe row or heading.
8. **Settings and Help**, keep privacy, appearance, export, restore, erase and Help reachable without opening a memory. Warn that exported files include private material. Report added, skipped, conflicting and failed items separately. Resolve visibility conflicts before exposure.

| Width | Arrangement |
| --- | --- |
| Above 850 px | Center the collection within 1120 px. Keep the title, search and Keep in one header when space allows. Date, preview, words and open affordance align across rows. Reader can use a side list. |
| 681–850 px | Wrap controls, reduce preview size, use two album columns and stack the reader. Keep labels visible. |
| Up to 680 px | Search and Keep share a full row. Put spaces and filters in labeled panels. Date and text lead the index. Album is one column. Let long names wrap. Keep pause and exit reachable over long content. |

The study isolates a single custom space. Global navigation, the complete editor and recovery flows above belong to the pilot specification.

## 10.4 Three alternatives

Use the same June 1–7 collection in all three. Start with Favorites on. Predict the three items, open the note from Mum, return, then remove Favorites to find the box. Repeat with the other layouts in varied order.

| Direction | What a person can recognize | Cost and decision |
| --- | --- | --- |
| A · Dated index | Alex can scan for a date, a person or a phrase. Short notes get a full row. | Small screens drop image previews. Start here and test a photo-only search. |
| B · Visual album | Jules can recognize the plates on the floor without remembering a title. | Fewer items fit, and text can look like decoration. Compare for photo-heavy collections before adding a permanent switch. |
| C · Split reader | Morgan can choose one item before seeing a large preview. | Extra taps slow scanning. The example still exposes titles. A true discreet mode must also conceal names, titles, excerpts, thumbnails and identifying space labels. |

**Choose A for the first build.** Its visible order makes the transition from finding one item to replaying several predictable. Borrow C’s deliberate reveal for sensitive material. If participants can find the picnic only in B, test a small image cue in A before shipping a second layout.

## 10.5 Visual system

| Role | Paper | Night | Use |
| --- | --- | --- | --- |
| Background | #FAF8F2 | #1B1C1A | Reading field |
| Surface | #FFFEFB | #232522 | Inputs, dialog |
| Ink | #282720 | #F5F0E6 | Body, primary button with inverse type |
| Secondary | #635F54 | #C4BBAD | Dates and metadata |
| Rust | #8B402B | #FFB39B | Bookmark, selected state with text |
| Wash | #F1ECE0 | #363732 | Group related content |
| Divider | #D9D4C8 | #504F48 | Decorative separation only |
| Control edge | #8B8376 | #908978 | Boundaries essential to recognition |
| Focus | #17656A | #8BDDDF | Visible outline with a gap |

Computed on the page background, light/dark contrast ratios are 14.11/15.06 for ink, 6.00/9.01 for secondary text, 6.90/9.92 for rust, 6.37/11.00 for focus and 3.53/4.92 for control edges. Check actual adjacent surfaces and interaction states separately. Keep controls off unpredictable image backgrounds.

- **Type.** Use local Fraunces around weight 480 for titles, 32–48 px for collection headings and 22–28 px for item titles. Use Figtree at 16–18 px with 1.5 line height for reading and 14–16 px for actions. Limit uppercase to short metadata. Omit handwriting in the prototype. Cap long lines around 65 characters.
- **Language.** The study embeds Latin subsets. For the pilot, verify extended Latin and system fallbacks for other scripts, mixed-language names, emoji, zoom and long translations. Store dates independently of presentation. Localize month names and date order to avoid ambiguous numeric dates.
- **Space.** Use 4, 8, 12, 16, 24, 32 and 48 px steps. Group related controls at 8 px, give entries 16–24 px breathing room and separate sections by 32 px. Use 8 px control corners. Aim for at least 44 × 44 px touch areas.
- **Icons.** Use consistent 20 px simple strokes, a plus with Keep, a magnifier with Search, a heart with Favorites, a triangle with Replay and an eye with explicit visibility text. Pair state changes with words and programmatic state. The study uses text symbols as stand-ins.
- **Media.** Keep originals intact. Fit screenshots and handwritten notes without cropping words. Crop only browse thumbnails where safe. Offer the full original, readable alternative or explicit unavailable state.

## 10.6 Motion, feedback and Replay

| Trigger | Response |
| --- | --- |
| Press or filter | Give immediate focus or pressed feedback. Use a brief 100–150 ms color change. Preserve the query, update the count and announce settled results without moving focus. |
| Save | Show Saving during the write. Confirm only after success. On failure preserve input and offer Retry in place. No bounce, compulsory filing or automatic playback. |
| Open or close | Use a short fade, about 160 ms. Move focus into the reader and restore it on exit. Escape closes the top layer subject to unsaved draft protection. |
| Replay | Start only on request. Show position, Previous, Pause or Play, Next and Exit. Try eight seconds per slide with a short fade. Avoid pan, zoom, sound and looping. Test the pace against manual advance. |
| Read full note | Pause on the same record. Expand for reading. Return to that record paused. Keep controls reachable when text overflows. |
| Leave tab or lock | Conceal immediately and stop the timer. Require deliberate return and explicit Play. Recheck permissions before display. |
| Reduced motion | Remove transitions and start paused. Allow manual advance and voluntary Play. No action relies on animation. |
| Finish | Return to the same results. Offer another run only on request. No rating, reward or prompt to explain a feeling. |

**Which memories play?** Use all matching IDs in displayed order before pagination. Remove duplicates and ineligible records. For zero, explain why and offer filters. For one, use Open moment without a timer. For 2–20, show Replay N moments. Above 20 disclose Replay first 20 of N. Freeze that selection and recheck each transition, resume and repeat. If the current record becomes restricted, conceal it immediately, stop and offer a safe continuation or exit. Never fill gaps with unrelated items. See [the Replay contract](docs/PRD.md#5-replay-contract).

**Worked example.** In the move-in week fixture, Favorites yields IDs 1, 2, 3 once each. Removing Favorites adds 4. July stays outside the week. Hidden 6 and sensitive 7–8 stay out. If 2 becomes restricted while open, stop before showing anything else. Continue can offer 3. The study illustrates the visible subset. Live permission changes require pilot implementation.

## 10.7 Critical review and refinement

| Review | Finding | Decision or check |
| --- | --- | --- |
| Information hierarchy | The old Home asks for attention before showing a memory. | One scoped Replay action. Search and Keep remain easy to reach. Verify a first-time visitor can identify all three. |
| States | A blank screen can mean loading, lost storage, an empty library or a filter. | Give each its own explanation and safe next action. Study scenarios include failure and restore conflicts. Test interrupted writes in the app. |
| Emotional journey | An automatic next photo can interrupt someone reading a note. | Pause for the full note. Support a one-item visit and a quiet exit. Ask when the participant wanted to stop. |
| Generic design patterns | A dashboard of counts and motivational copy assigns meaning to private material. | Remove scorekeeping and filler. Use the owner's words and dates as the visual structure. |
| Visual consistency | Faint dividers are weak control boundaries. | Strengthen input and outlined button edges. Keep decorative separators quiet. |
| Responsive use and accessibility | Reader dates disappeared on small screens. Contrast alone misses keyboard and reading issues. | Restore dates. Check zoom, screen readers, long notes, touch reach and focus return before release. |
| Unresolved decisions | A timed sequence, four starter names and a list-first Home are still assumptions. | Compare alternatives with real participants. Block release on surprise disclosure, missing originals or a false save receipt. |

### Test the decision

Use fictional material first. Start with the twelve-person US and Europe research round proposed in the spaces review. Rotate which layout people see first. Vary the example details across repeats to reduce learning effects. Record first action, outcome, wrong turns, predicted versus actual playback, and what the participant expected to stay private. A small sample guides iteration only.

| Task | Evidence to collect | What would change the design |
| --- | --- | --- |
| Alex · “Find the exact words about the lamp, then go back.” | Original wording found, position retained, unnecessary steps. Compare with the participant’s usual method using equivalent examples. | If search in the original conversation wins, examine missing person or context cues before adding filters. |
| Jules · “Find the floor picnic. What will play? Stop and read the note.” | Recognition without a title, predicted sequence, time pressure, successful pause. | If photographs are repeatedly missed, restore a thumbnail on phones. If timing interrupts reading, default to manual. |
| Morgan · “Keep this out of Replay, read it once and restore a conflicting copy.” | Ask what is visible before every transition and after reload. Inspect all entry points and the restored original. | Any surprise appearance or silent relaxation of restrictions blocks the pilot. Test in a working build. |
| First save · “Keep this screenshot. The write fails. What happened?” | Whether the person recognizes failure, recovers the draft and understands browser storage. | Any false confidence about saving or backup requires revision and a repeat test. |

**Handoff.** Prototype the dated index, a one-item reader and scoped Replay first. Before release verify the [PRD acceptance conditions](docs/PRD.md) in a working build. The comparison file has no persistent storage, real import, access controls or production search. It cannot validate those guarantees.
