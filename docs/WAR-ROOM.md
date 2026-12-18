# The Evidence: the war room

**What this is:** a recorded working session. Four people from one product team sat in one room for a day, took The Evidence apart section by section, argued, and left with one list of changes. The debate is Part 1. The final change document is Part 2. If you only read one thing, read Part 2.

**Status:** proposals. Anything marked **⚑ needs owner approval** goes against [DESIGN.md](../DESIGN.md) as it stands today, and the project rule is that DESIGN.md doesn't change without the owner saying yes. Nothing in the app has been changed yet.

**Date:** 18 Dec 2026

### Built so far (18 Dec 2026, in the preview, the app and DESIGN.md)
| # | What | Where |
|---|---|---|
| O1 | Promise line on the first visit | Welcome |
| C2 | A photo's own date fills the day (and its time) | Post box |
| R1 | Weeks holding a kept-out memory never come back in Remember this? | Home, phone strip |
| R2 | "Not memories with [person]" and "Not from [chapter]", one Undo | Remember this? ⋯ |
| R3 | Fewer than five proofs: gentle closing line; none: clearer words | Ask for proof |
| R6 | "Around this time" and "Play this week" at the end of a memory | Reader |
| R8 | "Play this month" on each month | Moments |
| G2 | "Event" says "chapter" everywhere she can see | Post box, reader, Filter, lists |
| D2 | "Pip on Home" switch; Ask for proof stays on Home without Pip | Settings, Home |

**Waiting, and why:** encryption and the passcode/Face ID work (T1–T3, T9), as the owner asked. The phone app (D1, C1, C5, R4) and Delete account (T4) need native or backend work. Letters (L1–L3) and Who can see this (T2) wait for encryption. Voice (C3), Your year film (R7) and meaning search (R10) are bigger builds. Research comes first for C4, D5, G3 and the look-back ritual R9. O3 is held because the example memories were just made automatic on purpose. G4 (person page) would change the rule that clicking a person filters the page, so it needs a decision first.

---

## Who was in the room

| Seat | Role | What they argue for |
|---|---|---|
| **Rohan** (chair) | Senior Product Manager. Owns the outcome and breaks ties. | The few things that make people come back, the metric, the order things get built in, what gets cut. |
| **Lena** | Product Designer | Craft, clarity, fewer concepts, the feeling of the thing. |
| **Tomás** | UX Researcher | Evidence over opinion. Speaks for Ananya and for everyone who isn't Ananya. Owns the harm cases. |
| **Aisha** | Product Marketing Manager | Who it's for, what we call it, why anyone would tell a friend, how it launches. |

*The owner started to add a fifth seat, then settled on four. The room stayed at four.*

### Rules of the room
1. **The memory is hers.** Any idea that reads, sells or shows her content to anyone loses straight away.
2. **No guilt.** Streaks, counts and "you haven't posted" are out before anyone brings them up. Rohan put this on the whiteboard first, because a Meta-trained room reaches for them by habit.
3. **Strong opinions, held loosely.** Anyone can say "I disagree". Every disagreement ends in a decision, a test, or a parked item.
4. **Tomás can block** any change that adds risk for someone in a bad week. Rohan can overrule a block only with a research plan that settles it.

### Techniques used, and where
| Technique | What it's for | Used in |
|---|---|---|
| Ananya's day, walked through | Empathy before ideas | Session 1 |
| 5 Whys | Get to the real problem | Session 1 |
| Jobs to be done | What she's "hiring" the product for | Session 1 |
| How Might We | Turning problems into questions to brainstorm on | Session 1 |
| Pre-mortem | Imagine it failed, then explain why | Session 2 |
| Six Thinking Hats | Look at the hardest call (the Meta name) from every side | Session 2 |
| Crazy 8s | Eight rough ideas in eight minutes, per section | Session 3 |
| SCAMPER | Substitute, Combine, Adapt, Modify, Put to other use, Eliminate, Reverse | Session 3 |
| Reverse brainstorming | "How would we make her feel worse?", then flip it | Session 4 |
| Kano model | Must-have, performance, or delight | Session 4 |
| RICE scoring | Reach × Impact × Confidence ÷ Effort | Session 4 |
| Dot voting | Each person gets 5 dots for the final shortlist | Session 4 |
| Disney method | Dreamer, Realist, Critic for the launch | Session 5 |
| North Star tree | One metric, its inputs, its guardrails | Session 6 |

---

# Part 1: The debate

## Session 1: What problem are we actually solving?

### Ananya's day, walked through
Tomás read the persona out loud and then walked through a Tuesday:

> 7:40 AM. Kavya sends a voice note: "You're going to smash that interview." Ananya smiles and goes on scrolling. 11:15 AM. Second-round interview. The panel says her portfolio is the strongest they've seen. 1:00 PM. Lunch at Amma's. Amma says "you were always the brave one". 9:30 PM. A rejection email from a different company. She lies awake.

**Tomás:** "Three good things happened before lunch. She kept none of them. Not because the app is bad. She was busy living. At 9:30 that night she needed exactly those three things and she has nothing. That's the product."

### 5 Whys
1. *Why doesn't she open The Evidence at 9:30 PM?* Because there's nothing in it from today.
2. *Why is there nothing from today?* Because keeping means opening an app, in a moment when she's with people.
3. *Why does it have to be an app she opens?* Because today we only catch what she types into our own box.
4. *Why only our box?* Because the product began as a website on a Mac.
5. *Why does that matter?* Because the good things happen in WhatsApp, in a voice note, in a screenshot, in a hallway, not on a Mac.

**Rohan wrote on the board:** *The problem isn't the vault. It's catching the moment. The vault is good already.*

**Lena pushed back:** "Careful. The vault is good *because* it's quiet. If 'catching the moment' turns into notifications and screenshot pop-ups, we've built Facebook Memories with a nicer font."

**Rohan:** "Agreed. Catching has to be her doing it, made almost free. Not us grabbing."

### Jobs to be done (from the persona, re-ranked by the room)
| # | Job | Today | Gap |
|---|---|---|---|
| 1 | **Catch** a kind thing in the second it happens | Type it into the web post box | No phone share sheet, no voice, no WhatsApp |
| 2 | **Get proof** on a bad night | Ask for proof, Remember this? | Strong. Has to work on the phone in two taps |
| 3 | **See the year** as a story, not a crisis | Journey, chapters, Moments | Good. Nothing to take away or keep |
| 4 | **Keep it private**, even from people in the house | Passcode, Notes tab title, keep out of Moments | Strong. Needs Face ID and encryption to be believed |
| 5 | **Keep words from others**, in their own voice | She retypes what they said | Nobody else can add to it |

### How Might We (the questions everyone brainstormed on)
- HMW make keeping a moment **take less effort than taking a screenshot**?
- HMW make a bad night **two taps away from proof**, on the phone, in the dark?
- HMW let **the people who love her** add to it **without seeing any of it**?
- HMW make privacy something she **can see**, not something we just say?
- HMW make the year **something she can hold**?
- HMW make a Meta product **trusted with the most private thing a person owns**?

---

## Session 2: Pre-mortem and the Meta question

### Pre-mortem: "It's Dec 2028. The Evidence is shut down. Why?"
Everyone wrote silently for five minutes, then read out.

| Who | Why it died |
|---|---|
| Rohan | People loved the first week, then forgot it existed. No path back in that wasn't guilt. |
| Lena | We kept adding things (spaces, tags, events, people, kinds, chapters) until a new user couldn't say what goes where. |
| Tomás | A layoff memory came up in the slideshow during a family dinner. The screenshot went viral: "Meta app reminds woman of worst day". |
| Aisha | Nobody believed Meta wouldn't read their diary. Search results for the name were all privacy think-pieces. |
| Rohan | We built for a Mac. The market lives on a phone, mostly Android, mostly in India. |
| Aisha | Nobody knew how to describe it to a friend. "It's like a journal, but… not?" |

**Rohan:** "Six ways to die. Every one of them has to show up as a change in Part 2. If it doesn't, we haven't finished."

### Six Thinking Hats: "Do we launch this as a Meta product?"
| Hat | Said by | Point |
|---|---|---|
| ⚪ White (facts) | Tomás | Facebook's own Memories brought up painful anniversaries for years, and Facebook had to add controls to hide people and dates. People remember that. |
| 🔴 Red (gut) | Aisha | Gut reaction from anyone outside the building: "Meta wants my diary?" |
| ⚫ Black (risks) | Tomás | One leak, or one ad that looks like it read a memory, and it's over. Not just for this app. |
| 🟡 Yellow (upside) | Rohan | We own WhatsApp, where Kavya's voice notes actually are. Nobody else can offer "keep this" from inside the chat. |
| 🟢 Green (ideas) | Lena | Go standalone, the way Threads and Edits did. Its own name, its own look, "from Meta" small on the sign-in screen, and end-to-end encryption the way WhatsApp does it. |
| 🔵 Blue (process) | Rohan | Decide now. Test the name with and without "from Meta" in research before launch. |

**Decision:** Launch as **The Evidence**, standalone. **End-to-end encrypted** so the server only stores what it can't read. A written, product-level promise: *no ads, no training on memories, nothing read by anyone*. "From Meta" appears only where the law or the stores require it. WhatsApp integration is the advantage, and it ships only once encryption is live.

**Lena:** "This decides more than marketing. If it's encrypted, server-side search and server-side suggestions are gone. Everything clever has to run on the device."
**Rohan:** "Good. That's the price of being believed, and we pay it."

---

## Session 3: Section by section

For every section: what's there today, the debate, the other options (from Crazy 8s or SCAMPER), and the decision. Priorities: **P0** before any launch, **P1** at launch, **P2** after launch.

### 3.1 First visit and onboarding
**Today:** one question, "What's one thing worth keeping?", Skip for now. In device-only mode, 100 example memories fill it on the first visit.

**Aisha:** "One question is beautiful, but it assumes she already knows why she's here. Someone arriving from an ad doesn't."
**Lena:** "No tour. Tours are what you do when the product doesn't explain itself."
**Tomás:** "Both right. In the Ananya walkthrough, the moment that lands is *Ask for proof*. People need to feel that once, before they've written anything."
**Rohan:** "And 100 sample memories is a great demo but a terrible start. Her vault isn't hers if it opens full of a stranger's wedding."

*Crazy 8s:* a three-card story · a sample proof session · ask one past memory · import from photos · voice first · "Who said something kind this week?" · a letter from Pip · start from WhatsApp.

**Decision:**
- One screen, one sentence of promise ("Keep the good things. Have proof on the hard days."), then the existing question. (P0)
- A **"See how it feels"** link plays a 3-slide proof session built from fictional memories, clearly marked as examples. (P1)
- 100 example memories become **opt-in** ("Look around with examples") instead of automatic. **⚑ needs owner approval** (DESIGN.md says the first visit fills itself).
- A second prompt, "Who said something kind to you this week?", if she skips the first. Asked once, never again. (P1)

### 3.2 Sign-in, accounts and lock
**Today:** email sign-in pages; device-only mode with no account; passcode lock that shows a "Notes" tab.

**Aisha:** "'Continue with Instagram' doubles sign-up."
**Tomás:** "And it tells her we've connected her diary to her Instagram. Hard no at launch."
**Rohan:** "Agreed. Passkeys and phone number. In India, a phone OTP is how people sign up for everything."
**Lena:** "On the phone the passcode should be Face ID or fingerprint, with the passcode as a fallback. A 4-digit pad at 2 AM is friction in the worst moment."

**Decision:**
- Passkey first, then phone OTP, then email. No Meta login at launch. (P0)
- Face ID / Touch ID / fingerprint unlock on phone and Mac. (P0)
- Lock after 1, 5 or 15 minutes; blur in the app switcher. (P0)
- Keep the "Notes" disguise; offer a neutral app icon as an option. (P1)
- "Try without an account" stays as the device-only path, with a clear "Create an account to keep this on all your devices" later. (P1)

### 3.3 Navigation (sidebar and phone tab bar)
**Today:** desktop sidebar (Post, Home, Moments, Search, Favourites, Spaces, then Your journey and Settings). Phone: Home, Search, +, Moments, Journey.

**Lena:** "Desktop is right. Leave it alone."
**Rohan:** "Phone: Search gets a whole tab, but Ask for proof, the most important thing we have, is a line of text under a strip. Swap them."
**Tomás:** "Search is what people *say* they want. In walkthroughs they actually scroll or play. I'd want data before I take Search off the bar."
**Aisha:** "Proof on the tab bar is the product's thesis in one icon."
**Rohan:** "Test it. Variant A today's bar, variant B with Proof replacing Search, Search moving to the top of Home."

**Decision:** keep desktop. On phone, A/B test **Proof** as a tab in place of Search (P1, test). **⚑ needs owner approval** if B wins.

### 3.4 Post box (composer)
**Today:** text first, Post always works; date/time; @ people and events; # tags; `/` menu; photo; draft never lost; Ctrl/⌘ + Enter.

**Lena:** "Best part of the product. Don't break it."
**Rohan:** "It's only a *typing* box though. Job #1 is catching. Kavya's thing was a voice note."
**Tomás:** "Voice is how half of India messages."
**Lena:** "Voice memories are fine, as long as the card shows the words. On-device transcription, audio attached, text editable."
**Aisha:** "`/` menu is a Notion-person thing. Ananya isn't a Notion person on her phone."
**Lena:** "On phone, put a row of four kind chips above the keyboard: Kind words · A win · Someone · Just words. Same thing as the `/` menu, visible."
**Tomás:** "That's four more decisions on the screen."
**Lena:** "They're optional, and 'Just words' is the default. Hick's law says fewer choices; four is about the limit."

*SCAMPER:* **Substitute** typing with voice · **Combine** photo + date (read the photo's own date) · **Adapt** the WhatsApp "forward" gesture · **Eliminate** the separate "Pick a day" step when a photo carries a date.

**Decision:**
- **Voice memories:** hold the mic, speak, on-device transcription, audio kept with the words. (P1)
- **Photo date:** a photo's own date fills in the day, and its time only if the photo has one. Never guesses. (P0; it's already next in the plan)
- **Phone kind chips** above the keyboard. (P1, test against no chips) **⚑ needs owner approval**
- Everything else stays exactly as DESIGN.md says.

### 3.5 Capture from outside the app (new)
**Today:** nothing. The web app accepts pasted and dropped photos.

**Rohan:** "This is the biggest change in the document. Most of the good stuff happens in other apps."
- **Share sheet (iOS, Android, Mac):** "Keep in The Evidence" from any app: a screenshot, a photo, a link, selected text. Opens a small sheet with the words and Post. (P0 for the phone launch)
- **WhatsApp "Keep" on a message:** long-press → Keep in The Evidence. Copies the text or voice note across on the device, with who sent it filled in as the person. (P2, only after end-to-end encryption)
- **Screenshot prompt:** "Keep this screenshot?" after she takes one.

**Lena:** "The screenshot prompt is a nudge. That's against everything."
**Tomás:** "Research says people screenshot kind messages to keep them. It's the strongest habit we can borrow."
**Rohan:** "Off by default. She turns it on in Settings, with copy that says exactly what it does."
**Decision:** share sheet P0, screenshot prompt **opt-in only** P2 **⚑ needs owner approval**, WhatsApp Keep P2.

### 3.6 Post confirmation
**Today:** the memory, spaces to choose from if none, See it on Home, Post another, See one it sits beside.

**Lena:** "Good. Small fix: a soft 'Kept.' with the card settling into place, a moment of craft. Peak-end rule: the end of the keep is what she remembers."
**Aisha:** "The first ever keep deserves something. Pip says 'This is the first piece of evidence.'"
**Tomás:** "Fine, once. Not on the 50th."
**Decision:** settle animation (respecting reduced motion); one-time first-keep line from Pip. (P1)

### 3.7 Memory card
**Today:** date top left; space and ⋯ top right; tags bottom left; time and heart bottom right; five body types; kept-out-of-Moments line.

**Lena:** "The layout is right. Two adds: a voice card (waveform + words) and a 'from someone' card for letters (3.18)."
**Tomás:** "Check the minimum size of the heart and the ⋯ on phone. In walkthroughs both are under 44px."
**Decision:** add voice and letter card bodies (P1); audit every card control for 44px on phone (P0).

### 3.8 Reader
**Today:** memory large, Favourite, Edit, ⋯; edit words, who, day, time; add tag, person, event.

**Rohan:** "Fine. Missing 'Play from here'. From one memory to the memories around it."
**Lena:** "And a soft 'Around this time' strip at the bottom: three memories from the same week. Only when she scrolls to it."
**Tomás:** "DESIGN.md says no older memory after posting unless she asks. Scrolling to the end of the reader is asking."
**Decision:** "Around this time" at the bottom of the reader, never on posting (P1). "Play this week" from the reader (P1).

### 3.9 Home
**Today:** post box, then memories grouped by day with Filter; right column with Remember this? and Pip. Phone: post box first, slim Look back strip, Ask for proof.

**Aisha:** "Home is a reverse-chronological feed. That's a journal. Our thesis is proof."
**Lena:** "A feed is how she checks what she kept this week. It's right for Home. Proof lives in the right column and the strip."
**Rohan:** "Here's what I'd change: on a phone at night (after 9 PM, by her clock), the strip says 'Hard day? Ask for proof' first, instead of a memory."
**Tomás:** "That's guessing her mood from the clock. It'll be wrong a lot, and when it's wrong it's a little insulting."
**Rohan:** "Fair. Kill it."
**Decision:** Home stays. No time-of-day changes. (No change.)

### 3.10 Remember this? slideshow
**Today:** up to ten memories over 30 days old, this calendar week in past years first; pauses on hover/focus/pause; "Not this one" with Undo; why line.

**Tomás:** "This is where the viral screenshot from the pre-mortem happens. Keep-out-of-Moments only works if she marked it."
**Lena:** "Add a quiet check: a memory never comes up as 'one year ago' if she has marked any memory from that same week as kept out of Moments."
**Rohan:** "And a 'Hide this person' / 'Hide this stretch of time' in Not this one. Lesson straight from Facebook Memories."
**Decision:**
- Weeks with a kept-out memory are skipped for anniversary slides. (P0)
- "Not this one" offers *Not this one · Not memories with Priya · Not from this stretch*. (P1)
- Everything else stays.

### 3.11 Ask for proof
**Today:** "What do you need to hear?", four answers, five of her memories on warm paper, strongest last, "They meant every word.", help lines always on the screen.

**Aisha:** "This is the ad. This is the product. I want it everywhere."
**Tomás:** "Then the words matter more than anything we do. It can't promise to fix a mood, and it's not therapy. Help lines have to be checked for each country before that country launches."
**Lena:** "On the phone: home-screen widget and lock-screen shortcut, 'Ask for proof'. One tap from a locked phone to the passcode, then straight into it."
**Rohan:** "What if she has fewer than five memories for 'that I'm loved'?"
**Lena:** "Then she gets the ones she has and a gentle 'Every time someone says it, keep it here.' Never an empty screen and never 'you haven't kept enough'."
**Decision:**
- Widget + lock-screen shortcut (P1).
- Fewer-than-five path written and tested (P0).
- Help lines checked per launch country, owner named per country (P0).
- Never named or marketed as therapy or treatment (P0, legal).

### 3.12 Pip the panda
**Today:** inline SVG placeholder, blinks, hops, bubble lines, "Hard day? Ask me for proof".

**Aisha:** "Pip is a brand. Stickers, the app icon, launch film."
**Tomás:** "Some adults find a mascot childish, especially in a product about pain. In walkthroughs, men 30+ called it 'a kids' app'."
**Lena:** "Commission the real illustration, keep it small, and let her hide it."
**Decision:** commission Pip (P0, it's already flagged as a placeholder); add **Show Pip** on/off in Settings (P1); Pip never appears on the Ask for proof pages themselves, which are her words only (P1).

### 3.13 Moments
**Today:** album of weeks under months, pins share a height, date only, nothing plays until tapped.

**Lena:** "Visually the strongest page. Leave it."
**Rohan:** "Add 'Play this month' to each month heading."
**Decision:** "Play this month" (P2). Otherwise unchanged.

### 3.14 Your journey and chapters
**Today:** one-sentence totals, year grid of dots, this week's memories, chapters list.

**Aisha:** "End of year, everyone shares their wrapped. We should have a Year in Evidence."
**Tomás:** "Sharing is the problem. Her year has a layoff in it."
**Lena:** "It's private by default: a short film on her device, her favourites from each chapter, ending on the dots. She can save it as a video. *She* decides if anyone sees it. We never post it, and there's no share button that goes to Instagram."
**Aisha:** "Not even a 'share' button?"
**Rohan:** "Save video. What she does with her own video is up to her. No Meta deep links."
**Decision:** **Your year**, a private film made on the device each December and on any chapter ("Play this chapter" becomes the film). Save as video, no social share buttons. (P1)

### 3.15 Events (chapters)
**Today:** one day or a stretch, added with @, never guesses a day.

**Tomás:** "Card sort hypothesis: 'event' and 'chapter' being the same thing with two names confuses people."
**Lena:** "Call it a chapter everywhere. 'Name a chapter' in the post box and in Journey."
**Rohan:** "A wedding day is a chapter?"
**Lena:** "A one-day chapter. That reads fine."
**Decision:** rename **event → chapter** everywhere, after a card sort confirms it. **⚑ needs owner approval** (P1).

### 3.16 People
**Today:** @ name, underlined in the words, Caveat note, most-kept first.

**Rohan:** "A person's page: everything Amma has ever said to her. That's a gift."
**Lena:** "It exists through Filter. Make it one tap: clicking a person opens their page, a wall with their note at the top."
**Tomás:** "Grief case: Amma might die. That page becomes the most precious thing she owns, or the most painful. 'Keep out of Moments' at the person level."
**Decision:** person page (P1); "Keep [name] out of Moments" on a person (P1).

### 3.17 Spaces, tags and kinds: the overload argument
**Today:** spaces (4 starters + custom, coloured), tags (Notion labels), kinds (quote, person, win, photo, note), people, events. Five ways to organise.

This was the longest argument of the day.

**Tomás:** "Pre-mortem #2. Five organising ideas. Nobody new can tell a space from a tag."
**Lena:** "Spaces are where it lives. Tags are what it's about. People are who. Chapters are when. Kinds are how it looks. Each one is clear on its own."
**Tomás:** "Each one is clear *to you*."
**Aisha:** "Kinds are invisible already. They just pick the space."
**Rohan:** "Then here's the deal. Kinds stay invisible. Tags stay, but the tag button only appears after her 10th memory. People and chapters come in through @ when she types one. Spaces stay because they are the colour of the product."
**Lena:** "Hiding tags at first, I can live with that. Progressive disclosure."
**Tomás:** "And I run an open card sort with 20 people before we lock names."
**Decision:** progressive disclosure: no tag button until 10 memories (P1) **⚑ needs owner approval**; card sort on the five concepts (P0 research).

### 3.18 Letters: kind words from other people (new)
**Today:** she types what others said.

**Aisha:** "This is our growth engine, and it isn't social media. Ananya sends Kavya a link: 'Write me something for my Evidence.' Kavya writes it. It lands in Ananya's vault as a letter in Kavya's own words."
**Tomás:** "Kavya sees nothing of Ananya's. One way only. And Ananya approves each letter before it's in."
**Lena:** "And Kavya can't see whether it was kept."
**Rohan:** "Every letter is a new person meeting the product, who has just written something kind for someone they love. That's the best first moment we could ask for."
**Tomás:** "Abuse case: an ex sending 'letters'. Ananya approves each one, can block a sender, and links run out after 7 days."
**Decision:** **Letters** (P1, the first thing after launch if not at launch): one-way request links, she approves each letter, block sender, links expire, sender sees nothing. Goes to the Kind Words space.

### 3.19 Search
**Today:** Filter top right; suggestions (recent, top tags, people, things to try, favourites).

**Rohan:** "People search by feeling: 'when Arjun made me laugh'. Words don't match."
**Lena:** "On-device meaning search. The memories never leave the phone to be searched."
**Tomás:** "Older phones? India has a lot of low-end Android."
**Rohan:** "Plain word search on those phones, meaning search where it can run."
**Decision:** on-device meaning search with word search as fallback (P2). Today's Search stays.

### 3.20 Filter
**Today:** Notion-style panel on every page, per page.
**Lena:** "On phone it should be a bottom sheet, not a popover." **Decision:** phone bottom sheet (P1). Otherwise unchanged.

### 3.21 Favourites
**Today:** a wall of hearted memories.
**Aisha:** "Ask for proof's 'strongest last' should prefer favourites." **Rohan:** "Check it already does." **Decision:** verify; no design change.

### 3.22 Settings, privacy and data
**Today:** privacy, what can come back, spaces and tags, appearance, your data, Erase everything.

**Aisha:** "Privacy is our marketing. Put it first, and make it visible."
**Lena:** "A page called **Who can see this**, in plain words: 'Only you. Not us, not Meta, not anyone. Your memories are encrypted on this phone before they're saved.' With the date encryption was last checked."
**Tomás:** "And Delete account, the real one, not only Erase. Data law requires it in India and the EU."
**Decision:**
- **Who can see this** page at the top of Settings (P0 once encryption ships).
- **Delete account** (P0; DESIGN.md already lists it as missing from the app).
- Export to a file she can open without us (P0; exists, keep it).
- Hidden memories behind the passcode (P1; already in the preview).

### 3.23 Night mode
**Today:** midnight blue. **Everyone:** "Done. Ship it." (No change.)

### 3.24 Phone app
**Today:** Expo shell with native sign-in, tab bar and quick keep in the *old* look; pages inside are the web app.

**Lena:** "A product that's about craft, with two looks in one app. That's P0."
**Rohan:** "And the phone is the launch, not the Mac. Native share sheet, widget, Face ID, offline drafts."
**Decision:** native screens moved to the keepsake design (P0); share extension, widget, biometric lock, offline posting (P0/P1 as listed above). Android gets equal treatment to iOS from day one (P0).

### 3.25 Help and safety
**Today:** help lines from Ask for proof and Help.

**Tomás:** "Three harm cases, all need a plan:
1. **Someone in a crisis.** Help lines per country, checked before launch.
2. **Someone whose partner checks her phone.** Disguise, lock, hidden memories. Never suggest she 'share her journey'.
3. **Grief.** A person who has died. Person-level keep-out, and anniversary slides that ask first: 'It's been a year since… Would you like to see it?'"

**Rohan:** "Asking first on a grief anniversary: yes."
**Decision:** all three (P0 for 1 and 2, P1 for 3). Age 18+ at launch (P0).

### 3.26 Example memories and device-only mode
**Today:** 100 examples on the first visit to a no-backend build; device-only mode saves in the browser.

**Rohan:** "Device-only is a great 'try it' mode and a great test harness. Keep it. Examples become opt-in, per 3.1."
**Decision:** covered in 3.1 and 3.2.

---

## Session 4: New ideas, then cutting them down

### Reverse brainstorming: "How would we make Ananya feel worse?"
| Make it worse | Flipped into |
|---|---|
| Show the layoff on her birthday | Skip weeks that have a kept-out memory (3.10) |
| Send "You haven't kept anything in 7 days" | Never. Already a rule |
| Let Arjun see it on the laptop | Lock after inactivity, blur in the app switcher (3.2) |
| Make her pick a space before she can post | Already solved: Post always works |
| Show other people's memories for "inspiration" | Never. No feed of anyone else, ever |
| Show an ad after a sad memory | No ads, written into the promise (Session 2) |
| Lose a long memory when the network drops | Offline drafts and posting (3.24) |

### Kano model on the big ideas
| Idea | Kano type |
|---|---|
| Encryption, Face ID, Delete account | Must-have (nobody thanks you, everyone leaves without it) |
| Share sheet, photo date, offline | Must-have on phone |
| Voice memories, person pages, Filter sheet | Performance (more is better) |
| Letters, Your year film, widget | Delight |
| Meaning search | Performance, later |
| Opt-in look-back reminder (below) | Contested |

### The reminder argument
**Rohan:** "Every retention model at Meta says the product dies without a reason to come back. One gentle weekly reminder."
**Lena:** "DESIGN.md: no reminders. That rule came from the owner."
**Tomás:** "Diary studies usually show people *want* a ritual, as long as it's theirs."
**Rohan:** "Then she writes it herself. 'Sunday 8 PM: look back at my week.' Off by default. The notification text only ever says what *is* there: 'Your week: 4 things worth keeping.' Never what isn't."
**Lena:** "Even 'Your week: 0' is guilt."
**Rohan:** "Quiet week, no notification. It just doesn't come."
**Decision:** **Look-back ritual**, opt-in, set by her, silent when the week is empty (P1). **⚑ needs owner approval** (DESIGN.md says no reminders).

### RICE (rough, for ordering only)
| Change | Reach | Impact | Confidence | Effort | Order |
|---|---|---|---|---|---|
| Share sheet | High | High | High | Medium | 1 |
| Phone app in the new look | High | High | High | Medium | 2 |
| Encryption | All | High | Medium | High | 3 (must ship before WhatsApp and Letters) |
| Photo date | High | Medium | High | Low | 4 |
| Letters | Medium | High | Medium | Medium | 5 |
| Ask for proof widget | Medium | High | Medium | Low | 6 |
| Voice memories | Medium | Medium | Medium | Medium | 7 |
| Your year film | Medium | High | Medium | Medium | 8 |
| Meaning search | Medium | Medium | Low | High | 9 |

### Dot vote (5 dots each)
| Idea | Rohan | Lena | Tomás | Aisha | Total |
|---|---|---|---|---|---|
| Share sheet | ●● | ● | ● | ● | 5 |
| Letters | ● | ● | | ●● | 4 |
| Encryption + Who can see this | ● | | ●● | ● | 4 |
| Phone app in the new look | | ●● | | | 2 |
| Ask for proof widget | ● | | ● | ● | 3 |
| Your year film | | ● | | | 1 |
| Grief anniversary ask-first | | | ● | | 1 |

---

## Session 5: Going to market (Disney method)

### Dreamer
**Aisha:** "Launch film: a phone on a bedside table at 2 AM. A thumb taps 'Ask for proof'. Five of her own memories. Last one is her dad: 'I'm proud of you. Always.' Black screen: *The Evidence. Proof, for the days you need it.* No faces, no product tour."
**Lena:** "Every letter sent is an invitation. Kavya writes one, gets 'Want your own?'"
**Rohan:** "India and the US on the same day. India because the persona is ours and the phones are Android. The US because the App Store editors there move the needle."

### Realist
**Rohan:** "Launch in three rings, each with exit criteria (Session 6):
1. **Closed alpha:** 50 people, friends of the team, India and US, 6 weeks.
2. **Invite beta:** 5,000 from a waitlist, each can send Letters, which is the growth loop. 12 weeks.
3. **Public launch:** in the first week of January, when people start new journals."
**Aisha:** "Pricing: free forever for keeping and proof. **Evidence Plus** for video, larger storage and a printed **Book of the year**. No ads, ever."
**Lena:** "The printed book is a beautiful object and a real reason to pay. Gambetta on paper."

### Critic
**Tomás:** "'Proof for the days you need it' gets very close to a mental-health claim. Legal has to read every line."
**Tomás:** "Wellness creators are fine. Therapists recommending it is fine. Us saying 'helps with depression' is not."
**Aisha:** "The name. 'The Evidence' sounds like a crime show in some markets."
**Tomás:** "It also tested as the most memorable idea in the naming work (docs/NAMING.md). Run the shortlist with 30 people in each launch market before we spend on brand."
**Rohan:** "And 'from Meta': test the store listing with and without it. If it halves installs, it goes as small as the law allows."

### Positioning (agreed)
- **For** people going through a big year (a new job or no job, a wedding, a parent's illness, a move)
- **who** need to remember that the good things were real,
- **The Evidence** is a private place to keep kind words, wins and small moments
- **that** gives them back as proof, only when they ask.
- **Unlike** a journal, it asks for ten seconds, not a page. **Unlike** a photo album, it keeps words. **Unlike** social media, nobody sees it, ever.

### Message house
- **Roof:** Proof, for the days you need it.
- **Pillars:**
  1. *Ten seconds to keep it.* From any app, in your words or your voice.
  2. *There when you ask.* Ask for proof, and five of your own memories answer.
  3. *Only you.* Encrypted, no ads, nobody reads it, not even us.
- **Proof points:** share sheet, Ask for proof, encryption page, no streaks.

### Launch moments for the year
New Year (journals) · Valentine's (Letters to a partner) · exam and graduation season · Mother's Day and Father's Day (Letters from family) · World Mental Health Day (with care, no claims) · December (Your year film and the printed book).

---

## Session 6: Metrics, research and roadmap

### North Star tree
**Rohan opened with:** "Weekly active users."
**Tomás:** "Weekly active trains the team to chase visits, which turns into nudges, which turns into guilt."
**Lena:** "We said she should return *by choice*. Measure that."

**North Star: Weeks with a chosen return.** The share of keepers who, in a given week, opened a memory more than 30 days old *on their own* (Ask for proof, Remember this?, Moments, Journey, search), not from a notification.

| Inputs | Guardrails (if these get worse, we stop and look) |
|---|---|
| Memories kept per keeper per week | "Not this one" on anniversary slides |
| % of new keepers with 10+ memories by day 30 | Resurfacing turned off in Settings |
| Ask for proof sessions finished | Uninstalls within 24 hours of a resurfaced memory |
| Letters sent and accepted | Help-line opens (watched for safety, never a goal) |
| Share-sheet keeps as a share of all keeps | Support tickets about privacy |

**What we never measure:** the words, photos, people, tags or names in a memory. Events are counted on the device and sent only as totals. No content in logs, ever. (DESIGN.md already says no analytics on memory content.)

### Research plan (Tomás owns)
| When | Study | Who | What would change our mind |
|---|---|---|---|
| Now | Open card sort: space / tag / person / chapter / kind | 20, India + US | If people can't sort them, cut to three concepts |
| Now | Ask for proof concept test, with fictional memories | 12 | If it feels hollow without your own memories, rework the first visit |
| Now | Name and "from Meta" store-listing test | 30 per market | If "from Meta" halves installs, minimise it |
| Alpha | 4-week diary study with real use | 50 | If fewer than half keep something in week 3, catching still isn't easy enough |
| Alpha | Share sheet usability on low-end Android | 10 | If it takes over 10 seconds, simplify |
| Beta | Letters safety review and interviews | 20 senders, 20 receivers | Any unwanted-letter story → tighten before public |
| Beta | Grief and hard-memory interviews | 10 | If anniversary ask-first feels clinical, change the words |

### Roadmap with exit criteria
| Phase | Ships | Exit criteria to move on |
|---|---|---|
| **Now (next 6 weeks)** | Phone app in the keepsake look, share sheet, photo date, Face ID, Delete account, help lines checked, kept-out week skipping, Pip commissioned, 44px audit | Alpha people keep ≥3 memories in week 1 without being reminded |
| **Alpha (6 weeks)** | Encryption, Who can see this, voice memories, fewer-than-five proof path, first-visit promise screen | ≥40% have a chosen return in week 4; zero privacy incidents |
| **Beta (12 weeks)** | Letters, Ask for proof widget, person pages, Not-this-person/stretch, Filter sheet, look-back ritual (if approved), Your year film | Letters accepted ≥30%; guardrails flat; card sort and naming resolved |
| **Public launch (first week of Jan)** | Store listings, launch film, Plus and printed book | — |
| **After launch** | WhatsApp Keep, meaning search, screenshot prompt (if approved), Play this month | — |

### What we said no to (on purpose)
- A feed of anyone else's memories, public profiles, followers, likes.
- Streaks, badges, "days in a row", counts on spaces.
- Ads of any kind, or using memories to train anything.
- "Continue with Instagram/Facebook" at launch.
- Guessing her mood from the clock, her words or her typing.
- An AI that writes memories for her. The words are evidence only because they're hers.
- Auto-posting the year film anywhere.

---

# Part 2: The final change document

One list. Every change agreed in the room, by area. **⚑** = against current DESIGN.md, needs the owner's approval before it goes into the preview, DESIGN.md or the app.

### Strategy and brand
| # | Change | Priority |
|---|---|---|
| S1 | Launch standalone as **The Evidence**; "from Meta" only where required (test both) | P0 |
| S2 | Written promise in the product: no ads, no training on memories, nobody reads them | P0 |
| S3 | Positioning: proof for a big year; tagline "Proof, for the days you need it" (legal review) | P0 |
| S4 | Launch markets: India and US together; Android equal to iOS | P0 |
| S5 | Free core; **Evidence Plus** (video, storage, printed Book of the year) | P1 |
| S6 | Run the name shortlist test before brand spend | P0 |

### Privacy, safety and trust
| # | Change | Priority |
|---|---|---|
| T1 | End-to-end encryption of memories, photos and the library record | P0 (before WhatsApp, Letters, public launch) |
| T2 | **Who can see this** page at the top of Settings | P0 |
| T3 | Face ID / Touch ID / fingerprint unlock; lock after inactivity; blur in app switcher | P0 |
| T4 | **Delete account** | P0 |
| T5 | Help lines checked per launch country, with an owner per country | P0 |
| T6 | Never named or marketed as therapy | P0 |
| T7 | 18+ at launch | P0 |
| T8 | Anniversary slides for a person she has kept out ask first | P1 |
| T9 | Neutral app icon option (with the Notes disguise) | P1 |

### Onboarding and accounts
| # | Change | Priority |
|---|---|---|
| O1 | One promise line above "What's one thing worth keeping?" | P0 |
| O2 | "See how it feels": 3-slide proof session from marked examples | P1 |
| O3 | 100 example memories become opt-in ("Look around with examples") ⚑ | P1 |
| O4 | Second prompt once on skip: "Who said something kind to you this week?" | P1 |
| O5 | Passkey, then phone OTP, then email; no Meta login | P0 |
| O6 | Device-only kept as "Try without an account", with a later prompt to create one | P1 |

### Catching (keeping)
| # | Change | Priority |
|---|---|---|
| C1 | Share sheet on iOS, Android and Mac | P0 |
| C2 | Photo's own date fills the day (time only if the photo has one) | P0 |
| C3 | Voice memories with on-device transcription | P1 |
| C4 | Phone kind chips above the keyboard (test) ⚑ | P1 |
| C5 | Offline drafts and posting on phone | P0 |
| C6 | WhatsApp "Keep in The Evidence" on a message (after T1) | P2 |
| C7 | Screenshot prompt, off by default, opt-in only ⚑ | P2 |
| C8 | Post confirmation: settle animation; one-time first-keep line from Pip | P1 |

### Getting it back
| # | Change | Priority |
|---|---|---|
| R1 | Skip anniversary slides from weeks with a kept-out memory | P0 |
| R2 | "Not this one" → also *Not memories with [person]* and *Not from this stretch* | P1 |
| R3 | Ask for proof: fewer-than-five path written and tested | P0 |
| R4 | Ask for proof: home-screen widget and lock-screen shortcut | P1 |
| R5 | Pip never on the Ask for proof pages | P1 |
| R6 | Reader: "Around this time" at the bottom; "Play this week" | P1 |
| R7 | **Your year**: private film on the device, save as video, no social buttons | P1 |
| R8 | Moments: "Play this month" | P2 |
| R9 | Look-back ritual: opt-in, set by her, silent on an empty week ⚑ | P1 |
| R10 | On-device meaning search, word search fallback | P2 |

### Organising
| # | Change | Priority |
|---|---|---|
| G1 | Card sort on space / tag / person / chapter / kind before names lock | P0 |
| G2 | Rename event → chapter everywhere (if G1 agrees) ⚑ | P1 |
| G3 | Tag button appears after the 10th memory ⚑ | P1 |
| G4 | Person page (one tap from a name) with "Keep [name] out of Moments" | P1 |
| G5 | Filter as a bottom sheet on phone | P1 |
| G6 | Check Ask for proof prefers favourites for the last page | P1 |

### People who love her
| # | Change | Priority |
|---|---|---|
| L1 | **Letters**: one-way request link; sender sees nothing; she approves each; block sender; links expire in 7 days; lands in Kind Words | P1 (after T1) |
| L2 | Letter card body on the memory card | P1 |
| L3 | After sending a letter: one quiet "Want your own?" | P1 |

### Design and craft
| # | Change | Priority |
|---|---|---|
| D1 | Phone app's native screens moved to the keepsake design | P0 |
| D2 | Commissioned Pip illustration; Show Pip on/off in Settings | P0 / P1 |
| D3 | 44px audit on every card control on phone | P0 |
| D4 | Voice card body (waveform + words) | P1 |
| D5 | Phone tab bar: A/B test Proof in place of Search ⚑ if it wins | P1 |
| D6 | Hidden memories behind the passcode (already in the preview) | P1 |
| — | Night mode, desktop sidebar, Home, Moments, card layout, post box rules | No change |

### Measurement
| # | Change | Priority |
|---|---|---|
| M1 | North Star: weeks with a chosen return | P0 |
| M2 | Inputs and guardrails as in Session 6 | P0 |
| M3 | Counts computed on the device, sent as totals only; nothing from a memory's content | P0 |

### Go to market
| # | Change | Priority |
|---|---|---|
| G-1 | Three rings: 50-person alpha → 5,000 invite beta (Letters as the loop) → public in the first week of January | P0 |
| G-2 | Launch film: 2 AM, Ask for proof, her dad's line | P1 |
| G-3 | Message house and positioning as agreed; legal reads all copy | P0 |
| G-4 | Year of moments: New Year, Valentine's, Mother's/Father's Day, December book | P1 |

### Decisions the owner needs to make
1. Approve or reject each **⚑** item: O3, C4, C7, R9, G2, G3, D5.
2. Standalone name with "from Meta" kept small (S1): yes or no.
3. Encryption before public launch (T1), knowing it rules out server-side search and suggestions.
4. Letters (L1) as the growth loop: the first time anyone besides her can put something in her vault.
5. Phone first for launch, with the Mac web app as a companion instead of the lead.

### What the room deliberately left alone
The post box rules, the memory card layout, the 12-hour dates and never inventing a time, Night mode, the desktop sidebar, Moments, the year grid of dots, keep out of Moments, Undo everywhere, and the no-guilt rules. The room's view: these are already world-class, and the risk is in adding to them, not in what's missing.
