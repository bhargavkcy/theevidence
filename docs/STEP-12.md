# The Evidence · Step 12 research and design decisions

**Step 13 follow-up.** [The strategy assessment](STEP-13.md) precedes any commitment to a new visual direction. The earlier scores do not justify a new repository, establish user preference or approve real-data testing.

17 December 2026 · US and Europe · Written direction for the web pilot

**Recommendation.** Open on a chronological collection. Give every memory the same opportunity to be recognized. A sentence uses the space a photograph would occupy. A photograph without a title can stand on its own. When both exist, preserve a useful clue from each. Let someone open a single original and leave.

**The change from Step 11.** Remove the decorative quotation tile beside text. Keep a useful image cue on small screens. Let untitled entries lead with their actual content. Keep a consistent date, reading order and route to the original. These changes address the strongest objection to the wireframe without assuming that the typical collection is mostly photographs.

This is a research and specification milestone. No new screens, assets, code, prototypes or usability results were produced. The [Step 6 simulations](DISCOVERY-LOG.md#simulated-interviews), [spaces research](DISCOVERY-LOG.md#spaces-review-before-step-10), [Step 10 rationale](DESIGN-RESEARCH.md), [Step 11 flows](STEP-11.md) and [PRD](PRD.md) are the starting point. The PRD governs behavior. The recommendations below refine presentation. All proposed dimensions, timings and scores are design judgments.

## 12.1 Research and art direction

### What we tried to disprove

Would a gallery make browsing memorable enough to justify a weaker text experience? Would the chronological approach lose the visual clue that brings someone back? Would a stripped-back reader make privacy easier to understand? Public examples can reveal failure modes. Only comparative testing with The Evidence can resolve these questions.

### Evidence about people

| Observation and source | Limits and counterevidence | Decision |
| --- | --- | --- |
| Two public discussions of the same Day One redesign describe fewer recognizable words, gaps and multi-photo crops. The [Reddit author](https://www.reddit.com/r/dayoneapp/comments/15az3n5) later welcomed the revised balance. The [Day One forum](https://forums.dayoneapp.com/forums/topic/the-new-entry-previews-are-unfortunately-really-bad-ideas-on-how-to-fix/) includes an account of one photo per daily entry. | Two discussions of one change. Authors may overlap. Complaints about lost context do not imply a universal preference for tiny type. | Preserve a distinguishing phrase and a recognizable image when both exist. Test larger text before locking preview density. |
| In a [saving and retrieval discussion](https://www.reddit.com/r/productivity/comments/1yg559f/where_do_you_save_stuff_you_want_to_come_back_to/), one tactic was adding a searchable line to screenshots. Another was retaining only the words. The earlier [long-distance example](https://www.reddit.com/r/LongDistance/comments/d4i72b) valued the original screenshots. | Practical bookmarks and intimate messages have different stakes. Keeping just the text can remove the sender’s context. | Preserve the original and make a clue optional after saving. Never require transcription. |
| [Stuff I’ve Seen](https://www.microsoft.com/en-us/research/publication/stuff-ive-seen-a-system-for-personal-information-retrieval-and-re-use/) identifies time and people as useful cues in personal information retrieval. | Older workplace research. Someone may remember only the colour of the room. | Keep date and optional person context available. Include a task with no remembered words or date. |
| A [19-interview study of encounters with ex-partners](https://www.cuidentitylab.com/assets/bibliography/pdf/Pinter2019-upsetcon.pdf) and an [iOS discussion](https://www.reddit.com/r/iOSBeta/comments/nx8gsa) describe distress around unexpected content. | Social algorithms differ from a local collection. A person may still want to seek out a memory later. | Separate keeping, opening once and allowing future playback. Apply the same protections to words, names and photos. |
| [Photo mementos in the home](https://www.sciencedirect.com/science/article/pii/S107158191300133X) examines how photographs relate to their location and surrounding objects. | Displaying family photos at home differs from looking at a phone in public. | Ask where the person expects to reopen something. A personally meaningful photo can still be inappropriate as an unsolicited cover. |

No new interviews took place. These are sources and examples, with no estimate of how many customers share each experience. The [US listing](https://apps.apple.com/us/app/day-one-daily-journal-diary/id1044867788), [UK listing](https://apps.apple.com/gb/app/day-one-daily-journal-diary/id1044867788) and [German storefront](https://apps.apple.com/de/app/day-one-t%C3%A4gliches-tagebuch/id1044867788?platform=iphone&see-all=reviews) are useful for comparing vocabulary and expectations around journals, privacy and backups. Storefront language cannot establish residence or regional preferences. Separate publisher claims, editorial descriptions and user reviews.

### Product references and what to borrow

| Reference | Useful pattern | Boundary for The Evidence |
| --- | --- | --- |
| [Pinterest sections](https://help.pinterest.com/en/article/create-a-board-section) and [private boards](https://help.pinterest.com/en/article/secret-boards) | Collect first and organize later. Spell out who can see something. | One level of private spaces. No invite logic, endless suggestions or image requirement. |
| [Twitter’s original bookmark announcement](https://blog.x.com/en/product/an-easier-way-to-save-and-share-tweets-2018-2) and [X Bookmarks](https://help.x.com/en/using-x/bookmarks) | A quiet save can be separate from public approval. | Keep creates an original in the collection. Favorite flags an existing moment. No audience or reaction counts. |
| [Apple Photos](https://support.apple.com/guide/iphone/hide-people-memories-and-holidays-iph10a9dd2a1/ios) | People need a way to reduce unwanted reminders. | Explain exactly which record changes. Do not imply face recognition or that every related image was hidden. |
| [Apple Journal](https://support.apple.com/en-gb/guide/iphone/iph6257be047/ios) | Search entries and narrow by content. | Distinguish typed words from text inside an image. |
| [Day One release notes](https://dayoneapp.com/guides/release-notes/ios-release-notes/) and [filters](https://dayoneapp.com/guides/getting-started-with-day-one/filters/) | A media-only entry deserves a deliberate preview. Filters support a return trip. | Avoid mandatory daily structure. Let the current scope determine Replay. |
| [Are.na blocks](https://help.are.na/docs/getting-started/blocks) | Text and images can be independent items with multiple connections. | One original and shared edits. Preserve the strictest restriction across memberships. |
| [Cosmos collections](https://help.cosmos.so/en/articles/17508514-saving-and-organizing) | Visual grouping helps someone who remembers an object. | Test a gallery when image recognition is the job. Never require a cover to make a collection feel complete. |
| [Letterboxd diary](https://letterboxd.com/faq/) | An occasion date is useful with or without a review. | Make dates editable and prose optional. Exclude ratings, streaks and public performance. |
| [Linear display preferences](https://linear.app/docs/display-options) and [Raindrop](https://raindrop.io/) | The view can change while the underlying set stays intact. | A different layout must preserve filters, selection and order. Avoid a configuration panel until evidence warrants it. |
| [Kinfolk stories](https://www.kinfolk.com/stories/) | Category, title and a short descriptive line help distinguish different editorial subjects. | Reuse only context the owner supplied. Never fabricate an editorial title for a personal note. |
| [Headspace unguided sessions](https://www.headspace.com/content/meditation/unguided/338) | Give people control over guidance and time. | No breathing intro, diagnosis or emotional promise. |
| [1 Second Everyday](https://help.1se.co/en/articles/3703781-how-to-choose-the-dates-to-mash) | Selecting dates makes a sequence easier to predict. | A long letter needs reading time. Playback may stop after one item. |

### Design reference index

These public pages informed the questions below. They supply inspiration, with no evidence of task success. I used public listings, descriptions and indexed excerpts where available. Direct X feed access was unavailable. The X evidence above comes from the product team and Help Center. No private feed, signed-in gallery or paid flow was reviewed.

| Source | Question taken into the comparison |
| --- | --- |
| [Awwwards typography](https://www.awwwards.com/websites/typography/) | Can a short line feel intentional without turning it into a poster? Reserve expressive type for hierarchy. |
| [Godly’s Camera listing](https://godly.design/app/not-boring-camera/) | Can photography supply the personality while controls remain familiar? Avoid turning a saved image into a decorative background. |
| [Siteinspire editorial collection](https://www.siteinspire.com/websites/category/editorial) | Can consistent dates and reading order hold different story lengths together? |
| [Mobbin’s Stoic prompt screen](https://mobbin.com/explore/screens/eb746d9d-4def-4951-b872-f4caf6873cc6) | Does a prompt help someone who already knows what to keep? Move guidance out of the capture path. |
| [Dribbble journal timelines](https://dribbble.com/search/journal-timeline) | What happens when polished example titles and images disappear? Reject treatments dependent on perfect content. |
| [21st gallery references](https://21st.dev/community/components/explore/image-gallery-component) | Can someone predict the next item visually and by keyboard? Prefer a fixed reading order over masonry or an animated hero. |

## 12.2 Brand identity

**Promise.** A private place to keep meaningful moments and find them again when you need them.

Use The Evidence in title case. Keep the folded bookmark as a small navigational mark. The recognizable detail across collection, reader and Replay is the same date paired with a fragment of the original. Use a calm editorial voice. Avoid courtroom motifs, proof scores, compulsory gratitude and therapy language. Let the owner decide what counts as meaningful.

Original photography can be mundane, dim, vertical or imperfect. Preserve its colours. Use illustration only to explain a genuinely unfamiliar operation in Help. Never fill a text entry with stock pictures, generated scenery, invented handwriting, decorative quotation marks or colours inferred from sentiment. Private browsing should conceal identifying text with the same care as faces.

## 12.3 Three directions under the same conditions

Compare a titleless line about a phone call, the long lamp note, the move-in key photo, the dinner photo with a story, a tall screenshot, a handwritten card and a protected item. Keep identical dates, order, restrictions, search and Replay eligibility. Change presentation alone.

| Concept | How it would work | Strongest use | Main failure |
| --- | --- | --- | --- |
| A · Personal Archive | Chronological entries have stable dates. Words take the available width. Images occupy a meaningful share only when present. A query can bring the matching line into the excerpt. | Alex remembers “lamp” in the middle of a letter. A small image cue also lets Jules recognize the plates. | Similar photos may blend together. A rigid thumbnail column wastes space when notes dominate. |
| B · Memory Gallery | An ordered gallery gives each item the same status. The actual words occupy a text item. Use a consistent caption position and group several images under one date. | Jules recalls the colour of a plate before any words. | Short notes can look like slogans, and adjacent long paragraphs compete. A grid of private titles can expose more than expected. |
| C · Quiet Sanctuary | A restrained date and context list leads to one deliberately opened item. Concealed mode suppresses identifying context. | Morgan opens one memory on a shared screen and stops. | Minimal clues can make similar dates indistinguishable. Extra opens cost time and can expose the wrong original. |

## 12.4 Critical comparison

The agreed weights below produce a provisional ranking. Rate from 1 to 5, where 5 means the proposal directly supports the criterion and 1 means it conflicts. Multiply by the weight and divide by five. Visual and emotional scores have especially low confidence without rendered work. No participant gave these scores.

| Criterion | Weight | A | B | C | Reason for the difference |
| --- | ---: | ---: | ---: | ---: | --- |
| Customer relevance | 20 | 5 | 4 | 4 | A supports retrieval across unknown media mixes. |
| Emotional resonance | 15 | 4 | 5 | 3 | B gives visual recollection the most room. A retains the original words. |
| Usability and effort | 15 | 5 | 3 | 3 | Ordered snippets support scanning. B truncates and C requires more opens. |
| Trust and privacy | 15 | 4 | 3 | 5 | C minimizes incidental exposure. All three must enforce exclusions. |
| Visual quality | 10 | 4 | 5 | 4 | B has the strongest potential with varied photographs. |
| Distinctiveness | 10 | 4 | 4 | 3 | A and B can build identity from original dates and material. |
| Accessibility | 10 | 5 | 3 | 4 | A has a simpler path to text reflow. C needs meaningful accessible labels without disclosure. |
| Scale | 5 | 5 | 3 | 4 | A supports dates and incremental browsing. B needs more image loading. |
| Weighted total | 100 | 90 | 76 | 75 | Heuristic only |

**Recommendation.** Start with A, retain B as the comparison for visual rediscovery and use C’s deliberate reveal wherever exposure matters. Skip a permanent view switch until it earns its complexity. Privacy is a release condition. A higher score can never offset an unsafe reveal.

**What could reverse this?** If people repeatedly recognize a photo in B after failing in A, first compare a larger image cue in A. If B still wins without harming phrase retrieval, reading comfort or exposure control, offer it as a remembered option. Make it the default only if the advantage also survives the mixed and text-heavy cases. If people cannot predict concealment in A, fix that before testing preference.

## 12.5 Design system and content rules

### Foundations

Carry forward the [Step 10 visual system](DESIGN-RESEARCH.md#105-visual-system). Start with one neutral background per theme. Retire the proposed random rotation through sage, lavender, clay and blue. It implies categories that do not exist. A person can still choose a space accent. Apply it to the named space, never as the sole signal of access or importance.

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| Page and reading surface | #FAF8F2 and #FFFEFB | #1B1C1A and #232522 | Collection and focused reading |
| Ink and secondary text | #282720 and #635F54 | #F5F0E6 and #C4BBAD | Original words and metadata |
| Accent and focus | #8B402B and #17656A | #FFB39B and #8BDDDF | Active choice and keyboard focus |
| Control edge and divider | #8B8376 and #D9D4C8 | #908978 and #504F48 | Functional boundaries and decorative separation |
| Feedback | Ink on surface, accent for errors | Same semantic roles | Pair explicit text with a status icon. Never rely on red or green. |

Use locally bundled Fraunces for the wordmark, dates and genuine headings. Use Figtree for saved words, controls and metadata. A titleless personal sentence remains in the reading face. Try 32–48 px collection headings, 22–28 px supplied titles, 16–18 px previews, 18–20 px reading text and 14–16 px labels. Use relative sizing and respect enlargement. Keep about 1.5 line height and 60–70 characters per line for extended reading. Preserve paragraph breaks, emoji and original punctuation. Verify fallback fonts for mixed scripts.

Retain the 4, 8, 12, 16, 24, 32 and 48 px spacing scale. Allow 16–24 px between entries, 8 px between closely related controls and 32 px between sections. Use 8 px control corners, thin rules and no stacked card shadows. Reserve elevation for genuine overlays. Use consistent simple stroke icons around 20 px with visible names for unfamiliar actions. Primary targets should have at least 44 × 44 CSS px available.

### Component inventory

| Component | Default and active behavior | Edge states |
| --- | --- | --- |
| Navigation and actions | One Keep action in reach. Search names its scope. Current space has a text label and active marker. | When a space disappears, return to All Memories. No private label on a locked or concealed surface. |
| Buttons and fields | Distinguish primary, ordinary, destructive and cancel actions. Hover is optional. Focus outline remains visible. | Pending writes prevent duplicate submission. Explain unavailable actions. Keep invalid values for correction. |
| Entry preview | Date, original clue, optional supplied title or context, Favorite state. One clear route to open. | Suppress hidden items completely. Neutral individual reading for sensitive items. No excerpts in accessible names when concealed. |
| Filter and sorting controls | Name active conditions, direction and result count. Remove one condition or clear the set. | Validate reversed ranges in place. Never clear a restriction through a filter reset. |
| Media viewer | Fit the original, offer magnification, position and remaining attachment count. | Distinguish a missing preview from an unavailable original. Provide retry, original access where possible and skip. |
| Dialogs and confirmations | Name the affected object and effect. Safe exit receives initial focus for irreversible actions. | Escape preserves the draft or prompts before discarding. Restore focus to the trigger or a safe fallback. |
| Notices and progress | Plain language and a stable place for status. Announce settled results once. | A failure remains until addressed. Never announce private excerpts on a shared surface. |

### Equal treatment across formats

Equivalence means the same opportunity to recognize, read, organize, protect and replay a memory. The amount of space may vary. Neither format gets automatic priority in search, order, Favorites, export or playback.

| Original | Collection | Reader and Replay |
| --- | --- | --- |
| One short line | Show the actual line once. No added author, quote marks, tile or invented title. | Comfortable reading size. Avoid enlarging one word to fill the display. |
| Long note, email or typed conversation | Use a few complete lines where possible. A search shows the matching passage, with omissions indicated. | Preserve paragraphs. Offer full text paused at the same item. Do not treat a clipped preview as the whole note. |
| Photograph alone | Use the image as the clue. Include date and any real context. No empty caption strip. | Preserve original aspect ratio and provide zoom. A neutral accessible label may identify format and date without inventing a subject. |
| Photograph with notes | Keep both image and a meaningful line. If a caption repeats the title, suppress the duplicate preview only. | Allow both to be read without overlaying type on unpredictable pixels. Pause before expanding long text. |
| Screenshot, handwriting or scanned letter | Show a proportional preview plus optional user words. Keep sender and edges intact. | Fit and magnify the original. Allow panning while zoomed. Keep navigation separate from zoom gestures. No OCR claim. |
| Multiple attachments | Pick the first eligible attachment in owner order and state how many belong to the moment. No chopped collage. | One Replay position. Separate attachment navigation from moving to the next moment. Pause during inspection. |
| No title, date uncertainty or failed preview | Use available words, image or neutral format and date. Clearly distinguish inferred date from owner-provided date. | Provide edit or original recovery. Never generate a substitute personal memory. |

## 12.6 Screen decisions

These written specifications supplement [the Step 11 flows](STEP-11.md). They apply equally to ordinary, empty, pending, failed and recovered states. No additional screens have been built.

| Area | Priority and content | Return and exceptions |
| --- | --- | --- |
| Launch and first visit | Resolve lock and storage before revealing names or images. Explain browser-local storage. Offer Keep, removable examples, Restore and Skip. | Failure must lead to Retry. Never turn a failed read into an empty library. Keep examples separate from personal data. |
| Empty and returning Home | A new owner can keep words or an image. A returning owner sees Search, Keep, current scope, ordered results and eligible Replay count. | Show one memory naturally. No sample filler, greeting, tally of personal worth or daily quota. |
| Capture and confirmation | Accept words alone, images alone or both. Make destination and inferred date clear. Optional context follows a verified save. | Keep recoverable inputs on failure. Acknowledge attachment count. If filtered out, offer the original without changing the earlier query. |
| Reader, editor and deletion | Prioritize the full original. Keep Favorite, Edit, Organize and visibility available. | Delete names every affected space. Undo restores one record. Removing a membership leaves the original intact. |
| Spaces | All Memories and Favorites remain views. Offer Kind Words, My People, Little Moments, My Wins and custom creation on demand. | Preserve seven legacy IDs. A matching name offers the existing space. Restrictions survive membership removal. |
| Search and discovery | Support words, context, person, dates, spaces, media type, all flair and Favorites. Show why a text result matched where safe. | Distinguish no records, no matches and no playable matches. A hidden item leaves no clue in ordinary suggestions or counts. |
| Replay | Name the selection, eligible count and order. Provide Previous, Pause or Play, Next, full reading and Exit. | No loop, soundtrack or automatic follow-up. Return to the same scope and position. See 12.8. |
| Privacy and lock | Explain the difference between PIN, discreet browsing, hidden items and exclusion from general playback. | Opening once preserves protection. Suppress titles, dates that identify events, thumbnails, names and snippets in discreet mode. |
| Backup, restore and erase | Warn that an exported ZIP contains readable private material. Validate before merge. Explain any stricter rule before applying it. | Report added, skipped, conflicting and failed records. Distinguish download from verified backup. Confirm full erase separately and explain external copies. |
| Preferences | Theme, motion, playback pace, privacy, example management and storage actions. | Respect user preferences. Do not silently change the layout based on the last few saves. |
| Support and check-in | Keep Help directly available. Optional guidance can be skipped without storing a mood. | Preserve the established safety route. Verify local resources before a regional pilot. |

## 12.7 Responsive behavior and content stress review

Use available reading space to choose behavior. The following ranges are starting points for evaluation. They resolve the earlier 680 versus 720 px mobile proposals in favor of testing 720 first.

| Situation | Decision |
| --- | --- |
| 320–390 px | Keep Search and Keep reachable. Stack metadata if needed. Give text the full available line. For a photo, retain a recognizable cue above the words when side-by-side would squeeze them. No two-column requirement. |
| 391–720 px | Keep one reading order. Allow a compact image beside a short caption only while both remain useful. Route Spaces and filters through labeled, dismissible controls. |
| 721–1023 px | Let controls wrap. Open the reader in a focused column. Avoid a persistent rail that forces text truncation. |
| Laptop and large desktop | Limit the main working area to roughly 1120 px. Offer space navigation alongside only when it leaves room for comfortable reading. Cap prose width on ultrawide displays. |
| Landscape, zoom and on-screen keyboard | Preserve the current item across rotation. Keep save, pause and close reachable. Allow the toolbar to collapse before it obscures content or keyboard focus. |
| US and Europe | Use locale-aware dates and explicit month names when ambiguity matters. Test long German labels, accented names, mixed scripts, long URLs and translated error messages. Do not infer country or date convention from language alone. |

### Eleven content cases

This is a **desk review of predicted failure modes**. A, B and C refer to the three concepts in 12.3. The rightmost column defines a later check, not an observed result.

| Collection | A · Archive risk | B · Gallery risk | C · Quiet risk | Required result in collection and Replay |
| --- | --- | --- | --- | --- |
| 100% text | Repetitive rows | Quote wall | Too little context | Identify a line by its actual words. No image placeholders. Read every entry fully. |
| 100% images | Small, similar previews | Overcropping | Too many deliberate opens | Find the plates without a title. Full aspect ratio on open. |
| 80% text | Lost image cue | Text becomes filler | Repeated dates | Find the uncommon photo and a note at equal depth. Preserve order. |
| 80% images | Lone line looks like metadata | Note disappears | Image clues hidden | Find the one-line phone call without a media filter. Include it once in Replay. |
| 50% mixed | Uneven scanning | Unclear sequence | Extra steps | Predict the next three items and recover the original position after reading. |
| Short sentences only | Mechanical repetition | Inspirational poster effect | Indistinguishable dates | Keep original punctuation. No forced title, attribution or giant type. |
| Long paragraphs only | Similar openings | Excessive clipping | Unnecessary opens | Match a middle phrase, read to the end, resume paused. |
| No titles | Repeated first line | Empty caption areas | No distinguishing label | Derive clues from available content without saving invented text. |
| Screenshots only | Tiny messages | Cropped sender | Hard to identify | Identify and magnify the intact original. Typed clues remain searchable. |
| One memory | Excess navigation | Empty grid | Unnecessary step | Open directly without a timer. No suggested filler. |
| Thousands | Losing position | Loading and order | Slow discovery | Reach a deep result, restore position and disclose the Replay cap before starting. |

**Future test coverage.** For each direction and case, inspect phone and desktop in light and dark themes, both browsing and revisiting. This yields 264 planned combinations, including the single-item reader in place of timed playback. Include landscape, tablet, 200% zoom, keyboard, screen readers and reduced motion as targeted additional checks. Use equivalent fictional sets and vary order across sessions. Do not ask one person to complete the matrix.

## 12.8 Motion and Replay

| Event | Proposed behavior |
| --- | --- |
| Keep, Favorite and filters | Immediate pressed or busy feedback. Optional 100–150 ms state change. Confirm only after success. Roll back rejected changes without losing the draft. |
| Open, close or change space | A brief fade up to 160 ms where useful. Restore the initiating control and previous scroll. No decorative jump or parallax. |
| Start | Take the ordered unique eligible IDs from all matches. Zero explains the selection. One opens the reader. Two through twenty play once. Above twenty disclose the first twenty. A selected start moves first before the cap. |
| Mixed content | Trial eight seconds for simple slides. Keep long text, screenshots and inspection manual unless the owner deliberately continues. Show the current mode. Keep Play and Next distinct. Test whether mixed pacing is confusing against fully manual advance. |
| Pause, zoom and full reading | Freeze progression during reading, zoom or attachment navigation. Preserve the record and attachment position. Returning stays paused. |
| Exclusion, lock or background | Conceal immediately without a fade. Stop timers. Recheck eligibility before display, transition, resume and repeat. Never backfill or widen the set. |
| Exit, undo and reduced motion | Return without a compulsory response. Restore a deleted original only once. Honor reduced motion by removing transitions and starting paused. |

Manual treatment of dense slides is a proposed refinement to the earlier timing experiment. It must never depend on interpreting emotional content. If a person cannot predict when playback will move, use manual advance throughout. The [W3C carousel guidance](https://www.w3.org/WAI/tutorials/carousels/) supports discoverable pause and keyboard operation. It does not determine a correct interval for a personal letter.

## 12.9 Product voice

Use plain verbs. State what changed, where the item is and which choice remains. Avoid promises about mood or security. These are candidate strings for the pilot. Only display the ones backed by actual state.

| Situation | Suggested wording |
| --- | --- |
| First visit | “Keep a message, a photo or a few words. Find them again when you need them.” |
| Storage | “Your memories stay in this browser. Clearing its data can remove them.” |
| Empty Home | “What would you like to keep?” |
| Blank draft | “Write something or add an image.” |
| Optional screenshot context | “Add a word you’ll remember later.” |
| Saving and success | “Saving…” then “Kept in All Memories.” Use the actual destination and attachment count when relevant. |
| Failed write with draft retained | “This hasn’t been saved. Your draft is still here.” Offer Retry and Discard separately. |
| Original exists, preview failed | “The original is saved. The preview couldn’t load.” Offer Open original. |
| Duplicate space | “You already have a space with that name.” Offer Use existing space. |
| No matches | “No matches. Try a different word or date.” Offer Clear filters and Browse images. |
| Image search limitation | “Search checks the words you add. It can’t read text inside images.” |
| Scope differs | “7 results · 5 available for Replay.” Explain individual reading without naming protected items. |
| Playback | “Open moment”, “Replay 3 moments” or “Replay first 20 of 43”. |
| Interrupted playback | “Replay paused.” Offer Return to paused moment or Exit. |
| Hidden | “Hidden from ordinary results and Replay.” In management use Open once and Unhide as separate choices. |
| Remove space | “Your memories will stay in All Memories.” Explain retained exclusions before confirmation. |
| Delete original | “Delete this memory from all its spaces?” Name affected spaces only when safe. Offer Cancel and Delete everywhere. |
| Undo | “Memory deleted.” Offer Undo. Confirm “Memory restored.” only after recovery. |
| Backup | “The archive includes hidden memories. Anyone with the file can read it.” |
| Conflict | “The backup hides an item that’s visible here. Keep it hidden after restore?” Default to protection. |
| Partial restore | “8 added, 2 skipped, 1 conflict, 1 failed.” Offer Review details. |
| Check-in and exit | “Skip”, “Help” and “Back to results”. No rating request. |

## 12.10 Final review and decision record

| Review question | Decision now | What remains open |
| --- | --- | --- |
| Will someone open this willingly? | Let the person decide when to return. Preserve a useful original and its context. | Observe a voluntary return after a delay. Novelty and compliments are weak evidence. |
| Is saving worth the effort? | One unfiled save with an honest receipt. | Compare effort and later recovery against the same person’s chat, Notes or photo album. |
| Do words and images belong together? | Keep shared dates, actions and order. Give the actual content the available space. | Compare recall of a minority-format item in both skewed collections. |
| Can people predict what is private? | Distinguish lock, discreet browsing, hidden items and eligibility. | Stop the pilot on any unexpected disclosure, missing original or false save confirmation. |
| Is the identity distinctive? | Folded bookmark, date, original words, restrained typography. Remove mood-coded decoration. | Without branding, ask what was memorable. Visual polish cannot be assessed from prose. |
| Can people leave safely? | Opening once and leaving is success. Preserve context, paused status and exit. | Test interrupted reading, failed writes and misleading confirmations. |
| Is the system accessible? | Aim for [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), including [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow), visible focus, non-colour cues, keyboard parity and user control of motion. | Check ordinary text at 4.5:1, large text and essential controls at 3:1 where applicable. Test actual surfaces, 320 CSS px, zoom, screen readers and device keyboards. No compliance claim. |
| What can be cut? | Defer a permanent layout switch, nested spaces, generated covers, sentiment cues, recommendations and daily rituals. | Reintroduce an option only for a repeated, observed failure it resolves. |

### Step 13 handoff

Use the previously proposed twelve-person qualitative round across the US and at least two European countries. Include text-first, photo-first and mixed habits, people content with current tools and people who seldom return. Use fictional materials. Rotate concept order, use comparable examples and ask for predictions before revealing outcomes. Record task success, wrong opens, scope errors, time to the intended original, assistance and the participant’s own explanation. No personal content is required.

1. **Alex** remembers “lamp” halfway through an untitled note. Find the exact line and leave. Repeat with a screenshot and no typed clue. Watch whether search creates false confidence.
2. **Jules** remembers the picnic by the plates. Find it without a title, predict the sequence, read the letter and stop. Repeat in a collection dominated by words.
3. **Morgan** keeps a graduation photo and a personal sentence. Conceal both, open one deliberately, then inspect a stricter restore. Ask what could be seen before every transition.
4. **Delayed comparison.** Return to the same fictional set with only a partial clue. Compare with an equivalent task in the person’s usual tool. Ask which copy they would keep and why.

**Closeout.** The ten written decisions are complete. The strongest remaining uncertainty is whether a compact chronological collection can preserve enough visual information for image-led recall. The earlier wireframes remain historical evidence. No new visual execution, implementation, live usability study or release approval is implied.
