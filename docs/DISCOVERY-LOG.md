# The Evidence discovery log

[Spaces research](#spaces-review-before-step-10) · [Four starters](#four-starters-to-test) · [All seven mapped](#what-happens-to-the-seven-current-spaces) · [Sorting exercise](#a-space-only-test)

[Step 9 decisions](#step-9-product-requirements) · [Full PRD](PRD.md) · [Implementation checks](PRODUCT-MAP.md#step-9-implementation-checks)

[Step 8 feature priorities](#step-8-feature-prioritization) · [Opportunity solution tree](#opportunity-solution-tree) · [Nine experiments](#nine-alternatives-and-experiments)

[Step 7 journey maps](#step-7-customer-journey-mapping) · [Visual comparison](CUSTOMER-JOURNEYS.html)

[Interview guide](#step-6-discovery-interviews) · [12 simulated interview prompts](#simulated-interviews) · [Test cards](#test-cards-for-the-next-real-sessions) · [Blueprint](BLUEPRINT.md) · [Product Map](PRODUCT-MAP.md)

The conversation below begins at the requested handoff. Earlier audience proposals and the India discussion are historical. The target markets are the United States and Europe. The original numbering changed when market research was added. The guide below uses the revised sequence.

For each upcoming step, append the conversation, work, evidence, decisions and open questions here. Update the Blueprint when direction changes and the Product Map when behavior, research findings or open product questions change. Keep participant identities and private artifacts out of this shared record.

<details>
<summary>Original conversation from the Steps 1 and 2 handoff through Step 6 preparation</summary>

**01 / Codex**

I completed the first two steps for The Evidence. We’re at step 3, where choosing who to interview will shape the scope and design work that follows.

### 1. Product Review

**Verdict: ready for discovery interviews. Fix two issues before a pilot that asks people to save personal memories.**

| Area | What I found |
|---|---|
| Problem and audience | The app has a clear loop: save something meaningful now and find it on a hard day. The blueprint names early-career workers and job seekers as the first audience, while the app serves a broader set of needs. [Blueprint](<C:/Users/Dell/Desktop/The Evidence/docs/BLUEPRINT.md:99>) · [Product map](<C:/Users/Dell/Desktop/The Evidence/docs/PRODUCT-MAP.md>) |
| Capture | The onboarding code confirms a successful first save but gives no feedback when that save fails. That can leave someone unsure whether their first memory was kept. [Onboarding.tsx](<C:/Users/Dell/Desktop/The Evidence/web/src/components/Onboarding.tsx:39>) |
| Replay | Choosing one memory turns off the filter that protects sensitive posts from surprise replay. That can put an unrelated sensitive memory next in the queue. [App.tsx](<C:/Users/Dell/Desktop/The Evidence/web/src/App.tsx:175>) · [replay.ts](<C:/Users/Dell/Desktop/The Evidence/web/src/lib/replay.ts:21>) |
| Evidence and measurement | The blueprint proposes interviews and success metrics. I found no completed interview results or pilot results in the project. A useful early signal is whether people return to something they saved without being prompted. [Blueprint](<C:/Users/Dell/Desktop/The Evidence/docs/BLUEPRINT.md:453>) |

I traced these paths in the code. I haven’t reproduced them in the browser or changed any files.

### 2. Jobs to Be Done

My recommended first audience is **job seekers and early-career workers who already save encouraging messages, screenshots, or small wins**. That gives us a group with an existing behavior we can study.

> When I get a message or have a moment I want to remember, help me keep it privately in a few seconds. When a setback makes it hard to remember what’s gone well, help me find something specific that puts today in perspective.

The likely pain points are **scattered memories**, **too much effort to file them in the moment**, and **too much searching when energy is low**. The feeling to design for is confidence that the memory was kept, followed by recognition when it comes back: *“I remember that. It mattered.”* These are hypotheses to test. I’d also test whether the app’s word **“proof”** feels reassuring or makes people feel they have to prove their worth.

### 3. Discovery Interview Prep

We’ll use the guided workshop to make one decision at a time. This first choice sets the recruitment and interview questions. **Who could you realistically interview first?**

1. **Job seekers and early-career workers** (recommended) — test the blueprint’s original audience and look for people who already save praise or wins.
2. **People who already keep personal memories** — recruit by what they do, such as favoriting photos or saving messages, regardless of their job.
3. **A group you already have access to** — tell me who they are, and I’ll shape the interviews around them.

---

**02 / You**

Do you think going with the job seekers, early career workers and job seekers is the best thing to move? Or should I focus on a different set of audience, or a little more broad, or different multiple segments of audience? What do you think? I want you to understand the current market, go through Google, understand the current market, what's going on, what are the products which are present, and tell me as a researcher and psychologist or whoever, sociologist, tell me what it is. Okay? Yeah.


---

**03 / Codex**

I’ll use Market Landscape Scan to compare the audiences and check what people can already use. I’ll look at current products and behavioral research before recommending who The Evidence should focus on first.

---

**04 / Codex**

I’ll check three things:

- What current apps offer for career setbacks, journaling, and revisiting personal memories.
- What published research says about recalling positive experiences, self-worth, and social support.
- Which conclusions the evidence supports and which still need interviews. I’ll scan global English-language products and check India-specific context separately.

---

**05 / Codex**

The closest competitors already offer both saving and revisiting. PraiseJar covers screenshots of kind words, and The Good Things brings back memories after a hard day. I’m checking where The Evidence could still offer a reason to switch.

---

**06 / Codex**

I’d **start with early-career workers who already save encouragement or small wins**, and include active job seekers as a comparison group. I wouldn’t position The Evidence as a job-search app. I’d position it as **a private place to keep meaningful moments and find them again when you need them**.

That’s a refinement of my earlier recommendation. Job seekers have a clear reason to reach for it after a rejection or before an interview. Early-career workers who already keep screenshots, thank-you messages, or notes give us a better first test of the **whole loop**: will they save something when it happens, and will they come back to it later?

### 1. Scope

I looked at consumer apps available in December 2026, with an India-specific check on the early-career market. India’s November labour survey reported **14.0% unemployment among people aged 15–29 in the labour force**, and Azim Premji University’s 2026 report documents difficulties in the transition from education to employment. That establishes a real context for career setbacks. It doesn’t establish demand for this particular product. [MoSPI labour survey](https://www.mospi.gov.in/uploads/publications_reports/publications_reports1797330065513_2b33cfec-5b9e-4518-8091-9a50c8b04506_Monthly_Bulletin_Nov_2026.pdf#page=9) · [State of Working India 2026](https://azimpremjiuniversity.edu.in/publications/2026/report/swi-2026)

### 2. How I’d rank the audiences

| Audience | My read | Role in the first test |
|---|---|---|
| **Early-career workers who already save meaningful things** | Feedback, first milestones, and moments of support give them things to keep. A rough week or review gives them a reason to return. | **Primary audience.** Recruit by existing behavior as well as career stage. |
| **Active job seekers** | Rejection and interviews create clear moments of need. Some may mainly want help landing a job, and the reason to return may fade once they do. | **Comparison group.** Include people with examples they already keep from work, study, or volunteering. |
| **People who save personal memories outside work** | A message from a friend or a reminder of a difficult thing they got through may matter more than any achievement. The audience is harder to describe in one launch message. | **Small comparison group.** Test whether the same experience works beyond career situations. |
| **People seeking clinical support** | The product has a related precedent in Virtual Hope Box, which was studied in a specific clinical population. That study does not establish that The Evidence provides the same benefit. | **Separate research path.** Keep the initial positioning focused on personal memories. [Virtual Hope Box trial](https://pubmed.ncbi.nlm.nih.gov/27842473/) |

### 3. What people can already use

| Product or substitute | What it already does |
|---|---|
| **PraiseJar and My Compliment Box** | Save kind words and resurface them on hard days. PraiseJar also takes screenshots from work and personal conversations. These are direct competitors. [PraiseJar](https://apps.apple.com/ae/app/praisejar/id6756895595) · [My Compliment Box](https://apps.apple.com/eg/app/my-compliment-box/id6759633759) |
| **The Good Things: Memory Jar** | Collects good moments through text, photos, or voice, and brings a memory back after a hard day. It gives us a direct comparison for the replay experience. [Google Play listing](https://play.google.com/store/apps/details?id=com.revvlaunch.goodthings) |
| **The Brag Book and Teal** | The Brag Book logs wins and exports them for performance reviews. Teal helps people manage applications and résumés. Both set clear expectations for what a career product should do. [The Brag Book](https://www.thebragbook.app/) · [Teal](https://help.tealhq.com/en/articles/9530153-teal-vs-teal) |
| **WhatsApp, Google Photos, and Day One** | People can star messages where they receive them, revisit photo memories, or keep a private journal. These are alternatives a new app has to beat in a real task. [WhatsApp](https://faq.whatsapp.com/1221996151866148/) · [Google Photos](https://support.google.com/photos/answer/9454489) · [Day One](https://apps.apple.com/us/app/day-one-daily-journal-diary/id1044867788) |

### 4. What the market and psychology suggest

**The market is already testing several ways to get people to keep and revisit memories.** Paid offerings package different things: Teal offers more career tools, while The Good Things offers keepsake features. Product listings tell us what’s being sold. They don’t tell us which audience returns or pays for the specific experience The Evidence offers. [Teal plans](https://help.tealhq.com/en/articles/9530153-teal-vs-teal) · [The Good Things](https://play.google.com/store/apps/details?id=com.revvlaunch.goodthings)

**Specific memories are a better design starting point than generic encouragement.** In a lab study, recalling positive autobiographical memories after an acute stressor was associated with a smaller cortisol response and less negative affect than recalling neutral memories. In separate experiments, repeating a broad positive statement made some people with low self-esteem feel worse. My design inference is to lead with the actual message, photo, or note someone chose to keep. I’d test copy like *“Something you wanted to remember”* against *“Here’s the proof.”* [Speer & Delgado](https://pmc.ncbi.nlm.nih.gov/articles/PMC6719713/) · [Wood, Perunovic & Lee](https://pubmed.ncbi.nlm.nih.gov/19493324/)

**What people want to remember goes beyond performance.** A mentor’s note, a friend who showed up, and a small thing someone did for themselves can carry different kinds of meaning. Research on nostalgia and perceived social support gives us a reason to test those relationship memories alongside achievements. It also gives us a better product question: *What did this person need to remember in that moment?* [Zhou et al.](https://journals.sagepub.com/doi/10.1111/j.1467-9280.2008.02194.x)

### 5. Where The Evidence could win

- **Save what already exists, then find it for a reason.** Test whether someone can keep a screenshot or note with less effort than sorting it, then get back to the right item after a setback. The risk is that starring it in WhatsApp already works well enough.
- **Make replay something the user controls.** A short, intentional replay with clear skip, stop, and hide controls is worth testing against a feed or a random memory. The risk is that users want to find one particular item and would rather search. Keep both paths in the test.

### 6. My decision for The Evidence

**Recruit across a few audiences and build one experience.** Keep career examples in the first research round. Keep the product broad enough for kind words, effort, support, and ordinary good moments. Compare **PraiseJar** for screenshot capture and **The Good Things** for the experience of returning on a difficult day.

For the next discovery step, I’d use the blueprint’s **12–15 interviews over 2–3 weeks**, weighted toward early-career workers, with smaller groups of active job seekers and non-career memory keepers. Ask each person about the last thing they saved, the last time they tried to find something like it, and what they used instead. Then offer a short trial and see whether anyone returns to their own saved item without a reminder. If the career group comes back mainly to prepare for reviews or interviews, that’s evidence for a career tool. If people across groups come back for perspective or connection, that supports the broader keepsake product. [The Evidence blueprint](<C:/Users/Dell/Desktop/The Evidence/docs/BLUEPRINT.md:453>)

---

**07 / You**

So let's do one thing. I want to go with a... So basically what we are going to do is, I'd position it as a private place to keep meaningful moments and find them again when you need them. Okay? And it also does a slideshow and everything. Okay? Mainly the target audience are US and Europe. These are the target audience, not India. US and Europe are the target audience. So yeah.


---

**08 / Codex**

I’ll update the product brief and map with your positioning, then use the discovery interview skill to plan the first round of US and European research around saving, finding, and replaying moments.

---

**09 / Codex**

Agreed. This is the direction I would take with **The Evidence.**

## 1. Product positioning

> A private place to keep meaningful moments and find them again when you need them.

## 2. Target audience

**Primary markets:** United States and Europe.

Our audience is defined by behavior, regardless of profession.

- People who screenshot meaningful conversations.
- People who save compliments and appreciation.
- People who treasure memories with loved ones.
- People who want to remember their personal growth.
- People who revisit meaningful moments for comfort.

Students, professionals, job seekers, parents and creators can all belong here.

## 3. Core product experience

| Experience | Purpose |
|---|---|
| **Save** | Preserve something meaningful effortlessly. |
| **Organize** | Give memories a personal home. |
| **Find** | Retrieve a specific moment whenever needed. |
| **Replay** | Experience memories through a beautiful, gentle slideshow. |

## 4. Emotional design philosophy

The product should feel **private, warm, personal, comforting and trustworthy.** It should feel like opening a keepsake box.

No pressure to post, maintain streaks or prove anything.

## 5. What I've updated

- [Product Map](docs/PRODUCT-MAP.md)
- [Product Blueprint](docs/BLUEPRINT.md)

I've updated the positioning, target markets, audience assumptions and research plan. No application code has changed.

**Next step:** Research the US and European markets specifically, including consumer psychology, existing competitors, underserved needs and willingness to pay. The earlier India-focused findings won't guide our audience decisions.

---

**10 / You**

whta the nesxt step?


---

**11 / Codex**

The next step is to test whether people have a reason to come back. I’ll use the Market Landscape Scan skill to check what US and European users can already do with their favorite apps and identify the best question for interviews.

---

**12 / Codex**

- Check built-in search and slideshows in Apple and Google Photos.
- Compare dedicated memory apps using US and European store listings.
- Separate verified features from assumptions about what people want or would pay for.

---

**13 / Codex**

The next step is **product discovery and user psychology research** for the US and European markets.

We've established the positioning. Now we need to validate the opportunity before redesigning anything.

### Our roadmap

| Step | What we'll understand | Skill |
|---|---|---|
| ✅ 1 | Current product and codebase | `product-review` |
| ✅ 2 | User needs and motivations — initial hypotheses | `jobs-to-be-done` |
| **3** | **Market, competitors and unmet needs** | `market-landscape-scan` |
| 4 | Real customer complaints and desires | `voice-of-customer-miner` |
| 5 | User psychology and audience profiles | `proto-persona` |
| 6 | Validate assumptions through interviews | `discovery-interview-prep` |
| 7 | User emotions and experience journey | `customer-journey-map` |
| 8 | What features to include and exclude | `opportunity-solution-tree` |
| 9 | Product structure and requirements | `prd-development` |
| 10 | Design philosophy and visual direction | `impeccable` + `ui-ux-pro-max` |

### Where we should focus now

My preliminary research shows that [Apple Photos](https://support.apple.com/guide/iphone/make-a-slideshow-iph3c8f64e92/27/ios/27) already offers slideshows, and [Google Photos](https://support.google.com/photos/answer/9454489?hl=en-en) offers personalized memories.

So the most important question is:

**Why would someone deliberately open The Evidence when they already have thousands of memories on their phone?**

That's what Step 3 should establish.

We'll proceed one step at a time, using the skills we already have. No additional installations are necessary yet.

---

**14 / You**

start with 3


---

**15 / Codex**

I’ll run Step 3 with the Market Landscape Scan skill. I’ll compare what people can already do for free, what dedicated apps charge for, and where The Evidence might give someone a reason to switch.

---

**16 / Codex**

- I’ll check direct competitors, built-in photo tools, and the option of leaving memories where they were saved.
- I’ll use official product pages, regional app stores, and published research.
- I’ll label what the sources establish, what I infer, and what still needs testing with users.

---

**17 / Codex**

I found two claims in the blueprint that the evidence contradicts. PraiseJar already saves praise from screenshots, and BrightPocket explicitly offers private recall on hard days. I’ll correct those claims and document what’s still worth testing.

---

**18 / Codex**

The strongest comparison is a simple album someone curates themselves. I also found a memory app using language very close to The Evidence’s positioning. I’d keep the promise and show a specific reason to open the app, such as finding messages of encouragement before a big move.

---

**19 / Codex**

# Step 3 — Market research and competitive landscape ✅

**My conclusion is that The Evidence is worth exploring, but its current features alone are insufficient to differentiate it.** The opportunity lies in how people rediscover personally meaningful moments.

I researched the US and European markets, including American, British, German and French app listings.

## 1. Who are our competitors?

### Direct competitors

These are the products we should study closely.

| Product | What it does | Competitive threat* |
|---|---|---|
| [PraiseJar](https://apps.apple.com/us/app/praisejar/id6756895595) | Saves compliments, extracts screenshot text and organizes praise | Very high |
| [BrightPocket](https://apps.apple.com/us/app/brightpocket-compliment-log/id1521773296) | Private collection of compliments, wins and encouraging memories | Very high |
| [ForgetMeNot](https://play.google.com/store/apps/details?id=com.dendric.forgetmenot) | Personal memory jars with random rediscovery | High |
| [The Good Things](https://play.google.com/store/apps/details?id=com.revvlaunch.goodthings) | Positive memories, voice notes and hard-day recall | High |
| [Memory Jar](https://apps.apple.com/gb/app/memory-jar-gratitude-joy/id6795292792) | Digital keepsakes and timed memory openings | Medium |
| [Mes Souvenirs](https://apps.apple.com/fr/app/mes-souvenirs/id6762225944) | Random memory rediscovery and daily habits | Medium |

*My assessment of feature overlap, independent of market share.*

### Indirect competitors

These may be our biggest challenge because people already use them.

| Product | Why someone might prefer it |
|---|---|
| [Apple Photos](https://support.apple.com/guide/iphone/make-a-slideshow-iph3c8f64e92/27/ios/27) | Albums, search and slideshows |
| [Google Photos](https://support.google.com/photos/answer/9454489?hl=en) | Automatic memories and resurfacing controls |
| [Day One](https://dayoneapp.com/plans/) | Rich personal journaling and long-term preservation |
| WhatsApp and iMessage | Meaningful conversations already live there |
| Notes and screenshot folders | Familiar, immediate and require little additional effort |

**Our biggest competitor might be the user's existing camera roll.**

## 2. What does the market tell us?

Several features we initially considered differentiators already exist.

| Feature | Already available elsewhere? |
|---|---|
| Private memory storage | Yes |
| Saving compliments | Yes |
| Screenshot text extraction | Yes |
| Random memory rediscovery | Yes |
| Slideshows | Yes |
| Hard-day encouragement | Yes |
| Memory export | Yes |
| Personalized emotional replay across different types of memories | Worth investigating further |

The specialist market appears fragmented. Several direct competitors have very few public ratings or downloads.

That could indicate an underserved opportunity, weak demand or poor distribution. We cannot establish which explanation is correct yet.

## 3. Which audience should we target?

I would segment users by their existing behavior.

| Audience | Underlying motivation | Priority |
|---|---|---|
| **Screenshot collectors** | Preserve meaningful messages they might lose | Primary |
| **Sentimental memory keepers** | Feel connected to people and experiences | Primary |
| **Personal growth seekers** | Remember how far they've come | Secondary |
| **Early-career professionals** | Reconnect with accomplishments and encouragement | Secondary |
| **Traditional journal writers** | Document and reflect on daily experiences | Lower |

My recommended initial audience is:

> People who already save meaningful messages, screenshots, photos and little moments across different apps but struggle to find or revisit them when they matter.

This remains a research hypothesis.

## 4. Where I see the opportunity

### A. Finding memories through meaning

Imagine someone opening The Evidence and wanting to remember:

- When someone believed in me.
- Something that made me feel loved.
- A difficult time I overcame.
- A moment when I was genuinely happy.
- Something I had forgotten about myself.

These are powerful directions to investigate for organizing and retrieving memories.

### B. Intentional emotional replay

Imagine opening the application and choosing:

| I want to… | Experience |
|---|---|
| Feel encouraged | Kind messages and accomplishments |
| Feel connected | Memories with people I care about |
| Remember my progress | Past struggles and milestones |
| Smile | Funny messages and happy little moments |
| Surprise me | A gentle selection of eligible memories |

The slideshow could become a signature experience, provided users voluntarily return to it and retain control over what appears.

### C. Effortless preservation

The ideal experience should allow someone to preserve an existing moment without requiring them to write a journal entry, maintain a streak or complete a complicated form.

## 5. What about monetization?

Current advertised prices provide useful reference points.

| Product | Advertised price |
|---|---|
| PraiseJar | Free |
| BrightPocket | Free |
| Memory Jar UK | £4.99 one-time premium upgrade |
| [Day One Silver US](https://dayoneapp.com/guides/premium-subscription/day-one-pricing-features-guide/) | $49.99/year |
| [Day One Silver Germany](https://apps.apple.com/de/app/day-one-t%C3%A4gliches-tagebuch/id1044867788) | €59.99/year |

My recommendation is to postpone pricing decisions until we understand repeat usage. Competitor pricing alone cannot establish willingness to pay for The Evidence.

## 6. My strategic recommendation

Keep our existing positioning:

> **A private place to keep meaningful moments and find them again when you need them.**

Build the product around three principles:

- **Effortless capture**
- **Meaningful retrieval**
- **Beautiful, intentional replay**

Avoid expanding into productivity tracking, social networking, AI therapy or complicated journaling at this stage.

I've updated the [Product Blueprint — Competitor Analysis](docs/BLUEPRINT.md#6-competitor-analysis--gaps) with the research, sources, competitive landscape and assumptions to validate. No application code has changed.

---

## Next — Step 4: Voice of the customer

This is where we investigate actual consumer experiences using `voice-of-customer-miner`.

We'll research Reddit discussions, app reviews, forums and public feedback to understand:

- What people currently screenshot and save.
- Why they preserve certain messages.
- What frustrates them about existing applications.
- When they revisit old memories.
- What makes them abandon journaling apps.
- What they wish existed.
- What they are willing to pay for.

**Step 3 tells us what companies are offering. Step 4 will help establish what people actually need.**

---

**20 / You**

do it 


---

**21 / Codex**

I’ll use the Voice of the Customer Miner skill to look for firsthand accounts of saving, losing, and revisiting memories. I’ll include people who are happy with their current tools so we can see when The Evidence would be worth switching to.

---

**22 / Codex**

- I’ll check US and European app reviews, Reddit, and support forums.
- I’ll select short quotes that describe actual behavior, including cases where people stopped using a product.
- I’ll distinguish recurring patterns from isolated reports and flag where the reviewer’s location is unknown.

---

**23 / Codex**

The accounts point to two different problems. Some people forget they saved anything. Others want to keep a memory but choose when they see it. I also checked the replay code and found a case where choosing one memory can let unrelated sensitive items into the slideshow. I’ll flag that in the research notes.

---

**24 / Codex**

# Step 4 — Voice of the customer ✅

I researched public conversations, Reddit discussions, Apple Community posts, Google Play reviews and US, UK and German App Store reviews.

**My biggest finding is that people already preserve meaningful moments. The more interesting problem is what happens after they save them.**

## 1. What real people are saying

### A. People already create their own version of The Evidence

> I started saving sweet texts and compliments in a Notes folder and it’s my go-to when I’m anxious or down.

Another person described collecting 32 years of kind words before retiring, resulting in a document exceeding 60 pages.

[Source — Reddit, LifeProTips](https://www.reddit.com/r/LifeProTips/comments/1kzfybu)

**What this means for us:** The underlying behavior exists across different stages of life. Our audience can extend well beyond young professionals.

### B. People save things and completely forget about them

> My problem is that the screenshot is where it ends.

[Source — Reddit, screenshot management](https://www.reddit.com/r/ADHD/comments/1y84cam/how_do_you_deal_with_screenshots_you_take_to_save/)

A UK reviewer of 1 Second Everyday described saving meaningful photographs and videos with the intention of revisiting them, only to forget about them days later.

[Source — UK App Store](https://apps.apple.com/gb/app/1-second-everyday-video-diary/id587823548)

**What this means for us:** Search alone cannot solve this problem. People cannot search for something they have forgotten exists.

This strengthens the case for Replay.

### C. People experience journaling fatigue

> the streak thing killed journaling for me too.

[Source — Reddit, journaling habits](https://www.reddit.com/r/getdisciplined/comments/1s8f08j/question_why_do_i_always_stop_journaling_after_34/)

Another person abandoned journaling after four years because documenting their life became overwhelming.

[Source — Reddit, Journaling](https://www.reddit.com/r/Journaling/comments/17h3ef5)

**What this means for us:**

- No compulsory daily entries.
- No broken streaks.
- No guilt-inducing notifications.
- No mandatory descriptions.
- No requirement to complete a profile before saving something.

Someone should be able to disappear for six months and return comfortably.

### D. People want control over painful memories

An iPhone user struggling with photographs of a former partner asked:

> Is there a way to prevent this without deleting all the photos?

[Source — Reddit, iPhone](https://www.reddit.com/r/iphone/comments/1kws51s/is_there_a_way_to_prevent_photo_memories/)

Similar experiences appeared among [Google Photos users](https://www.reddit.com/r/heartbreak/comments/1rwv1lo/how_do_i_get_google_photos_to_stop_recommending/).

**What this means for us:** A memory can be precious and painful simultaneously.

Users should be able to preserve something while choosing when they are ready to see it again.

### E. People enjoy seeing how their lives have changed

A US Day One reviewer described rediscovering historical entries as providing:

> tremendous insight and reflection.

[Source — US App Store](https://apps.apple.com/us/app/day-one-daily-journal-diary/id1044867788?platform=iphone&see-all=reviews)

German reviewers of 1 Second Everyday also described enjoying retrospective videos of their everyday lives.

[Source — German App Store](https://apps.apple.com/de/app/1-second-everyday-tagebuch/id587823548?platform=iphone&see-all=reviews)

**What this means for us:** Replay could help people appreciate ordinary experiences and recognize personal growth, alongside offering encouragement during difficult periods.

---

## 2. The underlying user psychology

These are my interpretations of the evidence, which still need validation through interviews.

| User behavior | Underlying psychological need | Our design response |
|---|---|---|
| Screenshotting compliments | Recognition and reassurance | Preserve original messages |
| Saving photographs of loved ones | Belonging and connection | Personal collections |
| Revisiting old achievements | Self-efficacy and progress | Growth-focused replay |
| Keeping ordinary happy moments | Savoring and gratitude | Effortless capture |
| Avoiding certain memories | Emotional safety and autonomy | Replay exclusions |
| Abandoning journals | Freedom from obligation | No streaks or pressure |
| Forgetting saved content | Rediscovery | Gentle, user-initiated resurfacing |

## 3. Who should we actually target?

Based on the research so far, my recommended audience hierarchy is:

| Priority | Audience | Core motivation |
|---|---|---|
| **Primary** | Sentimental memory keepers | I don't want to forget this. |
| **Primary** | People who collect meaningful screenshots | I want to find this again. |
| **Secondary** | People documenting personal growth | I want to remember how far I've come. |
| **Secondary** | People preserving relationships | I want to feel connected to someone. |
| **Secondary** | Professionals collecting recognition | I want to remember what I'm capable of. |

I would keep age, occupation and career stage open during initial research.

## 4. What should we prioritize in the product?

| Feature | Priority |
|---|---|
| Effortless screenshot and photo saving | Essential |
| Quick text capture | Essential |
| Beautiful slideshow and Replay | Essential to test |
| Search and retrieval | Essential |
| Private storage and reliable backup | Essential |
| Control over resurfacing memories | Essential |
| Optional personal context | High |
| Person-based collections | High |
| Revisiting memories from previous years | Explore |
| AI-generated affirmations | Defer |
| Social feed | Exclude |
| Gamification and streaks | Exclude |

## 5. Will people pay for this?

The evidence is mixed.

One UK reviewer of 1 Second Everyday said:

> I never pay for apps… except this one!

Another considered the premium version expensive.

[Source — UK App Store](https://apps.apple.com/gb/app/1-second-everyday-video-diary/id587823548)

A Day One user reported switching to Apple Journal because they could no longer justify the subscription cost.

[Source — Day One community](https://www.reddit.com/r/dayoneapp/comments/1om4sms/dayone_recently_raised_their_price_to_50_dollars/)

My recommendation is to establish repeat usage before deciding on subscriptions or lifetime pricing.

---

## 6. My strongest product insight

I would retain our positioning:

> **A private place to keep meaningful moments and find them again when you need them.**

And establish the following internal design philosophy:

**Easy to save. Beautiful to revisit. Always under your control.**

Every product decision should support those three principles.

## 7. Research limitations

Public reviews are self-selected, and Reddit users' locations are generally unknown. The findings reveal real experiences but cannot establish market size, widespread demand or willingness to pay.

I also identified an existing replay issue where starting from a particular memory can allow unrelated sensitive memories into the slideshow. I've documented it for verification before user testing.

The complete findings and sources are saved in the [Product Map — Voice of the Customer](docs/PRODUCT-MAP.md#voice-of-customer-snapshot). No application code was changed.

---

## Next — Step 5: User psychology and personas

Using `proto-persona`, we'll develop detailed profiles covering:

- Who our users are.
- Their emotional motivations.
- Their existing digital habits.
- What triggers them to open the product.
- What makes them trust or abandon it.
- What they expect to see on the first screen.
- How they should feel before, during and after using it.

These profiles will guide our eventual product structure, navigation, visual identity and interaction design.

---

**25 / You**

go for the step 5


---

**26 / Codex**

I’ll use the `proto-persona` skill to turn the research into working user profiles. I’ll separate what people reported from assumptions about their motivations, then map each profile to the first screen and Replay.

---

**27 / Codex**

# Step 5 — User psychology and personas ✅

Based on our market research and customer feedback, I've developed three working personas for **The Evidence**.

My recommendation is to design around **why someone opens the application**, regardless of their age or profession.

## 1. Alex — The sentimental collector

*“I don't want to lose something that meant so much to me.”*

| Attribute | Profile |
|---|---|
| Existing behavior | Screenshots messages, saves photographs and bookmarks conversations |
| Emotional motivation | Connection, appreciation and reassurance |
| Biggest frustration | Remembering a meaningful moment but being unable to find it |
| Opening trigger | Missing someone, needing encouragement or remembering an occasion |
| Biggest fear | Losing irreplaceable memories |
| Desired feeling | Loved, reassured and connected |

**What Alex needs from us**

- Effortless saving.
- Search by person, date and context.
- Original messages preserved.
- Reliable storage and privacy.
- Minimal organization requirements.

## 2. Jules — The reflective memory keeper

*“Sometimes I forget how much has happened in my life.”*

| Attribute | Profile |
|---|---|
| Existing behavior | Takes photographs, occasionally journals and saves little moments |
| Emotional motivation | Nostalgia, gratitude and personal growth |
| Biggest frustration | Collecting memories without revisiting them |
| Opening trigger | Birthdays, anniversaries, life transitions or quiet evenings |
| Biggest fear | Forgetting meaningful chapters of life |
| Desired feeling | Grateful, nostalgic and proud |

**What Jules needs from us**

- Beautiful, intentional slideshows.
- Rediscovery of forgotten memories.
- Collections organized across time.
- Time to pause and appreciate individual moments.
- Freedom from daily journaling obligations.

**Jules is the strongest candidate for our signature Replay experience.**

## 3. Morgan — The emotionally cautious keeper

*“I want to keep this memory, but I'm not ready to see it today.”*

| Attribute | Profile |
|---|---|
| Existing behavior | Preserves meaningful memories while avoiding certain reminders |
| Emotional motivation | Emotional safety, autonomy and connection |
| Biggest frustration | Unexpected resurfacing of painful memories |
| Opening trigger | Wanting to reconnect with a particular memory |
| Biggest fear | Being emotionally caught off guard |
| Desired feeling | Safe, respected and in control |

**What Morgan needs from us**

- Control over which memories appear.
- Temporary and permanent Replay exclusions.
- Privacy and discreet access.
- No unexpected autoplay.
- The ability to keep something without deleting it or seeing it unexpectedly.

Morgan's needs should influence every part of the application.

---

## 4. The psychological foundations of our product

| Psychological need | How The Evidence should respond |
|---|---|
| **Belonging** | Preserve meaningful interactions with others |
| **Self-efficacy** | Help people remember what they have accomplished |
| **Nostalgia** | Allow intentional rediscovery of meaningful experiences |
| **Autonomy** | Give users control over their memories |
| **Savoring** | Create space to appreciate ordinary moments |
| **Identity** | Help people recognize their personal journey |
| **Emotional safety** | Respect sensitive memories and changing circumstances |
| **Cognitive ease** | Minimize decisions and unnecessary effort |

## 5. How users should feel

This should become a guiding principle for our design.

| Stage | Desired emotional experience |
|---|---|
| Discovering the product | “Someone understands why I save these things.” |
| Opening it for the first time | “This feels personal and trustworthy.” |
| Saving a memory | “That was easy.” |
| Returning after months | “Everything is still here.” |
| Starting a slideshow | “I can take a moment for myself.” |
| Rediscovering a memory | “I'd completely forgotten about this.” |
| Closing the application | “I'm glad I kept that.” |

These are intended emotional outcomes to test with users.

## 6. What this means for our design

I would build the experience around four fundamental actions.

- **Keep** — I have something meaningful to save.
- **Find** — I know what I'm looking for.
- **Replay** — I want to revisit meaningful moments.
- **Manage** — I want control over what I've preserved.

The interface should feel like opening a personal keepsake box.

Warm, quiet, intimate, effortless and trustworthy.

## 7. Who should we prioritize?

| Persona | Strategic role |
|---|---|
| Alex | Primary capture and retrieval experience |
| Jules | Primary rediscovery and Replay experience |
| Morgan | Privacy, trust and emotional safety across the product |

One person could embody all three personas at different points in their life.

I've replaced the original occupation-based personas in the [Product Blueprint](docs/BLUEPRINT.md#4-user-personas) and updated the [Product Map](docs/PRODUCT-MAP.md).

These are research-informed hypotheses. We have yet to validate them through interviews with US and European users. The persona quotations are illustrative.

---

## Next — Step 6: Discovery interviews

Our next skill is `discovery-interview-prep`.

We'll establish:

- Whom to interview and where to find them.
- What questions to ask without influencing their answers.
- Which assumptions could invalidate our product.
- How to determine whether people genuinely need Replay.
- How to distinguish genuine demand from polite enthusiasm.

**The most important question remains whether people will voluntarily return to The Evidence after saving their first few memories.**

---

**28 / You**

go with the step 6 but at the same time i want you to create a new file and save everything in that from this line in this chat "I completed the first two steps for The Evidence. We’re at step 3, where choosing who to interview will shape the scope and design work that follows."

and contiue saving the upcoming steps in this and at the same time update the other 2 files as well accordingg to the need 


---

**29 / Codex**

I’ll use `discovery-interview-prep` for Step 6 and create a running record starting with your quoted line. I’ll check whether the original chat is available locally so I can preserve the wording, then update the Blueprint and Product Map where the interview plan affects them.

---

**30 / Codex**

I found the original messages, including the exact opening line. I’ll preserve the conversation in order, including your corrections and the earlier recommendations they replaced. The new file will also have a direct link to the Step 6 interview guide so you can skip the history when running a session.

---

**31 / Codex**

I verified that all 28 messages from the handoff through your Step 6 request are in the new file. The guide is ready, and both existing documents now link to it. I’ll check the links and save this step’s updates alongside the transcript.

</details>

## Step 6. Discovery interviews

**17 December 2026 · Guide prepared · No participants recruited or interviewed**

**Decision to make** — When someone returns to The Evidence, should Home prioritize finding one item, starting a slideshow, or something else? First establish whether returning is valuable enough to justify keeping another collection.

The [working profiles](BLUEPRINT.md#4-user-personas) suggest two reasons to return and a need for control across both. Avoid describing the profiles, showing the app or mentioning Replay before hearing the participant’s story.

### Recruitment

Aim for 12–15 adults over two to three weeks. Start with six US residents and six European residents across at least two countries. Use up to three additional sessions to fill gaps or look for counterexamples. Record country and session language. Countries and interview languages remain open. English-only sessions would limit what we could infer about Europe.

For the first 12, seek roughly two people per row in each region. Classify by the most recent example. These are recruiting targets, not estimates of market share.

| Recent behavior | What it helps us learn |
| --- | --- |
| Tried to find one specific message, note or photo | How often the existing method works and what goes wrong |
| Looked through several personal memories together | What starts a longer visit and what keeps it worthwhile |
| Saved an item but rarely or never returned | Whether saving alone met the need |

Include people satisfied with their current tools. Vary phones, occupations and life stages. Recruit through introductions outside the immediate team, local community groups and photography or journaling groups that permit research requests. Use general groups as well as enthusiasts. No outreach has been sent.

**Invitation to copy**

> We’re talking with adults in the US and Europe about how they keep personal photos, notes and messages. If you saved something for yourself in the last month, we’d love to hear how you did it, even if you never looked at it again. It’s a 25-minute conversation. You won’t need to show us your phone or share anything private.

**Short screener**

1. Are you 18 or older? Which country do you live in, and what language would you prefer for the conversation?
2. In the last month, what kind of personal item did you keep for yourself, if any? A category is enough.
3. Where did you put it? What device did you use?
4. In the last three months, when did you last revisit something you’d saved? Were you looking for one thing, browsing several, doing something else, or did you never go back?

Select adults in the target markets with a recent personal save. No return visit is a valid answer. Keep scheduling details separate from research notes.

### Interview script · 25 minutes

**0–2 minutes · Permission**

> We’re learning how you do this today. There’s no right answer. You can skip anything or stop at any time. Please keep names, messages and photos private. May I take notes without your name to help us decide what to build?

Proceed with notes only if agreed. Leave recording off. If a topic is uncomfortable, offer to change topics or end the conversation.

**2–7 minutes · The last save**

1. Think about the last thing you saved for yourself. What was happening just before you decided to keep it?
2. Walk me through what you did, from seeing it to putting your phone down. How did you know it was saved?
3. What did you expect to do with it later, if anything?

**7–15 minutes · The last return**

4. Tell me about the last time you went back to something you’d saved. It can be a different item. What brought it to mind?
5. Where did you start? What did you try next? How did it end?
6. What happened after you found it or stopped looking? How did you feel about that, if anything?

| If they… | Follow up with… |
| --- | --- |
| Found one item | What did you do with it? When did you close the app? |
| Browsed several | How did you choose what came next? What made you stop? |
| Saw an automatic suggestion | What would you have been doing if that suggestion hadn’t appeared? |
| Never returned | What did keeping it accomplish at the time? Was there ever a reason to look again? |
| Gave up | What did you do instead? What was the consequence, if any? |

**15–20 minutes · Trust and control**

7. How do you decide what stays in a collection and what gets removed?
8. Has an old item ever shown up at a time you didn’t expect? What did you do? You can describe the controls and leave the item itself private.
9. What happened to your collection the last time you changed phones or accounts?

**20–25 minutes · Switching and close**

10. When did you last change how you keep these things? What did you move or leave behind? If you kept the same method, what made it work?
11. Have you spent money or time organizing or protecting saved items? What did that get you?
12. What should I have asked? May we contact you separately about trying a prototype?

Use the prompts selectively. Favor one detailed story over covering every question. If someone says they would use a feature, ask for the last occasion when they needed it. Record spontaneous mentions of slideshows separately from reactions to a demo.

### After each session

Copy the row below into private research notes. Keep only anonymized patterns in this log. Distinguish an observed action from a reported action and an interpretation. Leave missing information unknown.

| ID, country, language | Last save and tool | Return trigger | First action and result | Friction or reason to stay | Control needs | Actual switch or spend | Evidence against our assumptions |
| --- | --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — | — | — |

After four interviews, check for leading prompts and missing behaviors. After the full round, compare successful and failed attempts within each group. Report counts with denominators and counterexamples. Quotas make the groups unsuitable for estimating how common each behavior is.

### Separate prototype and return test

Use fictional items. On the first screen, ask “What would you do here?” Record the first action before naming any feature. Then alternate the order of these two tasks between participants.

- **Find one thing.** “Find the message a friend sent before the move.” Record route, success, help needed and where they stop.
- **Look back.** “Spend a minute revisiting that year however you like.” Observe whether they choose Replay, browse manually or leave. Ask what they expected to appear. Only afterward ask them to pause, skip, stop and keep one item out of future playback without deleting it.

Before inviting personal content, verify first-save failure feedback, sensitive-item exclusions throughout the queue, and backup restoration. Explain browser storage and possible loss. See [pilot checks](PRODUCT-MAP.md#pilot-checks). Never ask for the only copy of a memory.

Offer a separate optional 14-day trial. Arrange a follow-up without sending usage reminders. Ask about the last return, its trigger, what happened next, and when the usual tool won. Count setup, researcher prompts, app reminders and self-initiated returns separately. Label self-reports as such. Missing follow-up is unknown. A prompted test completion does not establish repeat use.

### How to decide

| Evidence to look for | Decision it supports | Counterexample to seek |
| --- | --- | --- |
| Repeated attempts to find one item fail in existing tools and the prototype improves the outcome | Lead with retrieval | The original chat is faster and preserves more context |
| People independently return on separate days to replay several items and can explain why | Give Replay prominent space on Home | People praise the demo but only reopen one item |
| Both behaviors recur for different occasions | Keep both paths easy to reach and compare first actions | Users consistently ignore one action when both are present |
| Saving alone feels sufficient or existing tools handle both tasks | Reconsider the reason to switch before expanding scope | A specific group returns regularly despite the effort of moving items |
| A restricted item appears unexpectedly or a save silently fails | Resolve the issue and retest before a personal-data pilot | Positive feedback elsewhere cannot establish that the flow is safe |

**Current result** — No interviews, prototype sessions or trial returns have been observed. Step 7 can map hypotheses now, but any claim about actual behavior needs participant evidence. Append the anonymized findings, contradictory cases and resulting decisions here when available.

<details>
<summary>Step 6 preparation summary, follow-up request and retry</summary>

**32 / Codex**

# Step 6 — Discovery interview preparation ✅

I've created a new master document and updated both existing files.

## 1. Our three project documents

| File | Purpose |
|---|---|
| [DISCOVERY-LOG.md](docs/DISCOVERY-LOG.md) **New** | Complete conversation history from your specified line, research, reasoning, findings and upcoming steps |
| [BLUEPRINT.md](docs/BLUEPRINT.md) | Product strategy, positioning, audience, requirements and roadmap |
| [PRODUCT-MAP.md](docs/PRODUCT-MAP.md) | Current implementation, product behavior, research findings and open questions |

I've preserved the original conversation, including your corrections and earlier recommendations, rather than summarizing it.

**Going forward, I'll append each subsequent step to the Discovery Log and update the other two documents wherever relevant.**

## 2. Discovery interview strategy

Our objective is to understand whether people genuinely need The Evidence and what would make them return.

### Who we'll interview

| Audience | US | Europe |
|---|---:|---:|
| People who search for specific memories | 2 | 2 |
| People who revisit collections of memories | 2 | 2 |
| People who save things but rarely revisit them | 2 | 2 |
| Additional participants to investigate findings | 1–2 | 1–2 |

Target **12–15 participants**, with the additional sessions capped at three.

### Key questions we'll investigate

1. What was the last meaningful thing you saved?
2. Why did you decide to save it?
3. Where did you put it?
4. When did you last revisit something you saved?
5. What triggered that visit?
6. What difficulties did you encounter?
7. Have you ever wanted to preserve a memory without seeing it unexpectedly?
8. What makes your current method work?
9. Have you ever paid to preserve or organize your memories?
10. What would cause you to change your existing method?

The complete 25-minute interview script, recruitment message, screener and research templates are saved in the [Step 6 interview guide](docs/DISCOVERY-LOG.md#step-6-discovery-interviews).

## 3. What we need to validate

| Hypothesis | Status |
|---|---|
| People struggle to retrieve meaningful memories | Unverified |
| People want to rediscover forgotten moments | Unverified |
| People voluntarily return for slideshows | Unverified |
| Privacy influences adoption | Unverified |
| People will switch from their existing tools | Unverified |
| People will pay for this experience | Unverified |

I've also prepared a separate prototype testing plan and a 14-day voluntary usage trial.

The interview preparation is complete. Actual interviews have yet to be conducted.

## 4. Our progress

| Step | Activity | Status |
|---|---|---|
| 1 | Product and codebase review | ✅ |
| 2 | Jobs to be done | ✅ |
| 3 | Market and competitive research | ✅ |
| 4 | Voice of the customer | ✅ |
| 5 | User psychology and personas | ✅ |
| 6 | Discovery interview preparation | ✅ |
| 7 | Customer journey mapping | Next |
| 8 | Feature prioritization | Pending |
| 9 | Product requirements and structure | Pending |
| 10 | Design philosophy and visual direction | Pending |

**Step 7 will map the entire user experience**, from discovering The Evidence through saving the first memory, returning, experiencing Replay and developing long-term trust.

We can proceed with that using our current research, marking assumptions for subsequent interview validation.

---

**33 / You**

So basically, I want you to answer the Discovery interview questions one by one and at the same time make sure you follow the first principles and go with the Five Whys framework, like asking why five times to a particular thing. I want you to act, take the user personas and think yourself as them, and take the experience from different websites, Reddit, and all over the internet, and answer those specific questions and get clarity and see: are we missing anything? Are we overdoing anything or overstepping anything? Or are we missing on a few things? Are we not capturing the exact emotion of the customer? Are we not thinking in the proper direction? Yeah, do all these questions. And if you want, you can also check the strategizers, testing ideas, value proposition, so that it helps you to get a good idea of what you are doing. Okay? Before going to step seven, let's complete step six completely.


---

**34 / Codex**

I’ll work through all 12 interview prompts as Alex, Jules, and Morgan, then use Five Whys to challenge the explanations behind their answers. I’ll check those interpretations against firsthand accounts and Strategyzer’s guidance, and keep simulated answers separate from real customer evidence in all three documents.

---

**35 / Codex**

I found a useful counterexample. One person already keeps screenshots in a “read when sad” album, and another wanted a photo highlight to open the rest of that day. I’ll test both possibilities in the interviews: a simple folder may be enough, and a slideshow may be most useful when it lets someone stop and explore one memory.

---

**36 / Codex**

The first six prompts exposed a mismatch in the success metrics. The Blueprint asks for five saves and a completed slideshow in the first session. That would count Alex finding one important message and leaving satisfied as a failure. I’ll separate successful saving, retrieval, and voluntary Replay in the proposed tests.

---

**37 / You**

can you try again 


---

**38 / Codex**

Yes. I’ll take another pass, this time testing a competing explanation for each answer and making the difference between public evidence and imagined details explicit. I’ll stay on Step 6.

---

**39 / Codex**

All 12 prompts now have three simulated answers, a Five Whys chain, and a rival explanation. The code review also turned up a concrete gap: onboarding accepts a screenshot without a caption, but search doesn’t read the words inside it. I’ll add that exact case to the pilot checks and verify the saved record.

</details>

## Simulated interviews

**17 December 2026 · Desk research and role-play only.** Zero participants interviewed, zero behavioral trials, no permission to contact anyone. The first-person answers below are fictional composites, never customer quotes. Each numbered sequence asks why the preceding answer could be true. The fifth answer is a possible explanation, not a proven cause. In a real conversation follow the participant’s language and stop if a question becomes intrusive.

**First principles.** Keeping, finding, browsing and showing an item to someone else are separate decisions. The person saving it knows its context today. The same person may remember only a fragment later. Every extra copy costs effort and creates another place to protect. Count success by what the person came to do, including leaving after one item.

### Evidence used to construct and challenge the answers

- **A · Existing workarounds.** A [long-distance partner](https://www.reddit.com/r/LongDistance/comments/d4i72b) describes a dedicated screenshot album and rereading messages while apart. A [kind words thread](https://www.reddit.com/r/LifeProTips/comments/1kzfybu) describes Notes, printed letters, forgotten folders and having little to put in one.
- **B · Saving without returning.** A [screenshot discussion](https://www.reddit.com/r/ADHD/comments/1y84cam/how_do_you_deal_with_screenshots_you_take_to_save/) includes practical saves that lost their context. That does not establish the same problem for sentimental items. A [former diarist](https://www.reddit.com/r/Journaling/comments/17h3ef5) describes the pressure of catching up.
- **C · Revisiting.** [UK](https://apps.apple.com/gb/app/1-second-everyday-video-diary/id587823548) and [German](https://apps.apple.com/de/app/1-second-everyday-tagebuch/id587823548?platform=iphone&see-all=reviews) video diary reviewers describe looking back across time. A [Google Photos user](https://www.reddit.com/r/googlephotos/comments/1cnsg9m) wanted to go from a highlight to the rest of the day. Watching edited clips differs from reading a screenshot.
- **D · Unwanted reminders.** [iPhone](https://www.reddit.com/r/iphone/comments/1kws51s/is_there_a_way_to_prevent_photo_memories/) and [Google Photos](https://www.reddit.com/r/heartbreak/comments/1rwv1lo/how_do_i_get_google_photos_to_stop_recommending/) users describe reminders after relationships change. [Research on messaging screenshots](https://academic.oup.com/jcmc/article/30/1/zmae023/7978203) highlights social norms and context around collection and sharing.
- **E · Continuity and cost.** A [WhatsApp user](https://www.reddit.com/r/whatsapp/comments/1lmjyry/lost_older_whatsapp_chats_after_switching_from/) reported incomplete history after a paid transfer. A [Day One user](https://www.reddit.com/r/dayoneapp/comments/1om4sms/dayone_recently_raised_their_price_to_50_dollars/) described switching over cost. [US journal reviews](https://apps.apple.com/us/app/day-one-daily-journal-diary/id1044867788?platform=iphone&see-all=reviews) describe the value of prior years.
- **Limits.** Posts are self-selected, some are several years old, and storefronts do not establish residence. These are examples of possible behavior. No US versus Europe comparison, prevalence, diagnoses or willingness-to-pay estimates follow from them.

### Screener and permission

All three scenarios assume an adult with a personal save in the last month. Geography and language are deliberately unassigned. No eligibility, consent or contact details were collected.

| Profile | Recent item and device | Return in last three months |
| --- | --- | --- |
| Alex | Screenshot of a friend’s message on a phone | Looked for one message |
| Jules | Photo of a kitchen floor picnic on a phone | Browsed a year of photos |
| Morgan | Graduation group photo saved from a family chat | Rarely returns intentionally |

### 1. What happened just before you saved it?

- **Alex** — I’d told a friend I was nervous about moving. She remembered something tiny I’d done for her years ago. I took a screenshot before I replied.
- **Jules** — We ate on the floor because the table hadn’t arrived. I took a photo of the two plates. That’ll be funny once the room looks normal.
- **Morgan** — My cousin sent the one graduation picture with everybody in it. My former partner is in it too. I kept it anyway.

**Five Whys · Alex, A.** 1. Why save it? The detail surprised me. 2. Why that detail? I’d forgotten doing it. 3. Why keep her exact words? They sound like her. 4. Why does that matter? I felt known. 5. Why keep access to that feeling? We’ll be apart soon.

**Challenge.** The occasion could be ordinary affection. A prompt about proving worth could misread all three saves.

### 2. How did you save it and know it worked?

- **Alex** — I took the screenshot, cropped out the previous message, opened Photos to check the last line was there, then went back to the conversation.
- **Jules** — I tapped the heart on the photo. That was it. I didn’t even give it a name.
- **Morgan** — I saved the original, opened it in my library and checked the faces weren’t cut off. I didn’t want another copy in a shared folder.

**Five Whys · Alex, A/D.** 1. Why check? A thumbnail can hide a missing line. 2. Why does that matter? The ending changes the meaning. 3. Why crop at all? The previous text is private. 4. Why care on a personal phone? I sometimes show friends my photos. 5. Why choose what enters the image? Saving one message shouldn’t expose the rest of the chat.

**Challenge.** A fast capture that leaves the person uncertain creates more work. Verify the saved result and recovery from failure before optimizing seconds.

### 3. What did you expect to do with it?

- **Alex** — Maybe read it the night before the move. I didn’t want to ask her to say it all over again.
- **Jules** — Nothing planned. It felt like the kind of thing I’d miss later.
- **Morgan** — Maybe print it for my grandmother. Mostly I wanted to know I still had the choice.

**Five Whys · Morgan, B/D.** 1. Why keep an unused item? I may want it later. 2. Why wait? How I feel about it changes. 3. Why not ask for it again? The family chat might disappear. 4. Why preserve my copy? I decide when to open it. 5. Why does that matter? I can postpone a decision I can’t undo.

**Challenge.** No return may mean the save did its job. It may also mean the person forgot. Ask which before counting abandonment.

### 4. What brought you back last time?

- **Alex** — I was packing alone and found the mug she gave me. I wanted to read the message again.
- **Jules** — Our lease renewal came through. I opened the pictures from move-in week to see how much had changed.
- **Morgan** — I hadn’t gone looking. A photo suggestion appeared while I was trying to find a receipt. Without it I’d have carried on with my errands.

**Five Whys · Jules, C.** 1. Why return then? A year had passed. 2. Why look at the first week? I wanted a comparison. 3. Why photos? I couldn’t picture the empty room anymore. 4. Why compare it with today? The changes happened slowly. 5. Why see them together? I wanted to notice how we’d made a home.

**Challenge.** An annual trigger may be valuable and invisible in a 14-day trial. Record the next natural occasion. Treat no opportunity as inconclusive.

### 5. Where did you start and how did it end?

- **Alex** — I searched Photos for “proud.” Wrong word. In our chat I searched for the street name and found the exchange. The line before the screenshot mattered too.
- **Jules** — I started with Favorites, then opened the day around one photo. I wanted to see the mess around the nice shot.
- **Morgan** — I dismissed the suggestion, looked for a way to stop similar ones and gave up. I found the receipt in email.

**Five Whys · Alex, A/C.** 1. Why did search miss? I guessed the wording. 2. Why guess? I remembered her meaning. 3. Why did the street work? It was in the conversation. 4. Why wasn’t it in the saved image? I cropped it. 5. Why is that important? What felt extraneous then became my best clue later.

**Challenge.** The original chat won. Test optional person, occasion or date cues before investing in text recognition. Even perfect transcription cannot recover a cropped line.

### 6. What happened next, and how did it feel?

- **Alex** — I read it twice, sent her a picture of the mug and closed the chat. I missed her more, but I was glad I’d reached out.
- **Jules** — I swiped until I found the floor picnic. I stayed on that picture while we talked. I didn’t finish the album.
- **Morgan** — I was irritated at having to deal with it in public. Later I was relieved I hadn’t deleted anything.

**Five Whys · Jules, C.** 1. Why stop there? I recognized those plates. 2. Why linger? I remembered the argument about ordering food. 3. Why bring it up? We remember it differently. 4. Why did that matter? It made us laugh together. 5. Why was that enough? The picture had started a conversation.

**Challenge.** Pause, exit and mixed feelings can all accompany a successful visit. Ask whether it was worth revisiting and why. A completed slideshow or improved mood cannot answer that alone.

### 7. How do you decide what stays?

- **Alex** — I keep the version with her words. I delete duplicates and crop anything about someone else.
- **Jules** — I keep ordinary photos that explain the day. A blurry picture can be the one that makes us laugh.
- **Morgan** — I want the graduation photo in my archive. I don’t want it on my home screen or in a surprise slideshow.

**Five Whys · Morgan, D.** 1. Why keep it? It shows the whole family. 2. Why exclude it? It also shows someone I’m avoiding. 3. Why not crop them out? It would change the scene. 4. Why keep the scene intact? I may want to revisit it in full. 5. Why separate visibility from storage? My preference today might change tomorrow.

**Challenge.** An item-level exception may be enough. A relationship label could force an unwanted explanation and still misclassify a group photograph.

### 8. Did something surface unexpectedly? What did you do?

- **Alex** — My phone reminded me about a trip. I liked it and sent my friend one photo. I wouldn’t have sent the whole album.
- **Jules** — A highlight reminded me of move-in week. I liked the first photo and left the slideshow to look at the rest of that day.
- **Morgan** — That graduation picture showed up with someone standing beside me on the train. I closed it. I’d have opened it at home.

**Five Whys · Morgan, C/D.** 1. Why close it? Someone could see. 2. Why mind? It was personal. 3. Why was that unexpected? I hadn’t opened the photo. 4. Why did that change my behavior? I couldn’t predict what came next. 5. Why would I hesitate next time? Opening a utility in public shouldn’t require preparing for private content.

**Challenge.** The problem may be timing or audience rather than the memory itself. Test a neutral preview and user-started playback alongside exclusions. Do not assume everyone dislikes surprises.

### 9. What happened when you changed phones or accounts?

- **Alex** — My pictures came over. Some older conversations didn’t. A screenshot was all I had of one exchange.
- **Jules** — I checked the oldest month and a few favorites before wiping my old phone. I cared more about the order than the total count.
- **Morgan** — The picture came back. I couldn’t tell whether the settings that kept it out of suggestions came back too.

**Five Whys · Morgan, E.** 1. Why check settings? I’d previously hidden a photo. 2. Why does restoring it worry me? The new device might show it. 3. Why not hide it again? I may not remember every exception. 4. Why would that matter? I would have to inspect the whole archive. 5. Why is that a trust issue? I relied on a previous choice staying in force.

**Challenge.** Public evidence supports migration pain, not widespread loss of exclusions. Compare a real export and restore with fictional content before claiming continuity. Check dates, originals, captions, ordering and privacy choices.

### 10. When did you change methods? What stayed behind?

- **Alex** — I started a Favorites album after losing a chat. I added only a few screenshots. I’m happy with it when I remember to use it.
- **Jules** — I quit trying to fill in a diary every night. I still take pictures, but I don’t go back and fill gaps.
- **Morgan** — I stayed with the same photo library. Another account would mean remembering where else I put things.

**Five Whys · Jules, A/B.** 1. Why stop the diary? I fell behind. 2. Why was that a problem? I tried to reconstruct missed days. 3. Why reconstruct them? The empty dates looked unfinished. 4. Why did that matter? I started recording filler. 5. Why leave? Keeping the record complete had displaced keeping what mattered.

**Challenge.** The reason may be that a phone album already works. Ask what they actually moved into a new tool and whether they deleted the old copy. A preference for simplicity alone does not establish demand.

### 11. What have you spent, and what did it buy?

- **Alex** — I spent an evening sorting a few messages before leaving a job. I didn’t buy an app. I wanted to keep the thank-yous after losing access.
- **Jules** — I paid for a printed book once. It was a present. I still use the free album for myself.
- **Morgan** — I pay for more space because my whole phone needs backing up. I wouldn’t know how to put a price on this one picture.

**Five Whys · Alex, E.** 1. Why spend an evening? Access was ending. 2. Why act then? There was a deadline. 3. Why select only a few? Most of the archive had no personal value. 4. Why those messages? They named something I’d done for a person. 5. Why keep them? I wanted that part of the experience to remain available to me.

**Challenge.** This could be a one-time transition. A gift, a storage plan and effort are different commitments. None establishes willingness to pay for a subscription. Respect workplace rules and other people’s privacy. Do not encourage bulk copying.

### 12. What did we miss? May we contact you?

- **Alex** — Ask about the messages I decided against saving. One had a private detail about my friend. I’d only try a demo using made-up messages.
- **Jules** — Ask what happened after I stopped watching. I called the person in the photo. That was the best bit.
- **Morgan** — Ask whether I can undo a choice later, and what stays visible when I open the app beside someone. I’d rather decide about a follow-up separately.

**Five Whys · Alex, D.** 1. Why skip the message? It included someone else’s story. 2. Why not keep just the nice line? It loses meaning alone. 3. Why not keep the whole thing? The sender trusted me. 4. Why would a new copy matter? It could be displayed or exported elsewhere. 5. Why decline even a useful save? Protecting the relationship matters more than preserving the artifact.

**Challenge.** Someone who withholds an item may be exercising excellent judgment. A skip can be the right outcome. None of the fictional replies grants permission. Ask for follow-up consent separately in real sessions.

### Second pass — what would overturn the story?

For each prompt, the named rival is a plausible alternative to the Five Whys explanation. A real participant’s account takes precedence over the script.

| Question | Rival explanation | What to ask or observe next |
| --- | --- | --- |
| 1 | Habitual screenshot, no emotional investment | Which similar item did you leave unsaved? |
| 2 | The extra check was about cropping, not storage | Watch where they look after a fictional save. |
| 3 | Keeping alone resolved the need | What, if anything, felt unfinished after saving? |
| 4 | A milestone, not the app, caused the return | Compare the most recent ordinary day and occasion. |
| 5 | The existing chat is already fastest | Let them choose their usual route on equivalent sample content. |
| 6 | Closing was frustration, not satisfaction | What were you trying to do when you stopped? |
| 7 | Avoidance concerns one image, not a person | Would another picture from that day be different? |
| 8 | The setting or nearby viewer was the problem | Compare a private opening with a fictional public-screen scenario. |
| 9 | The archive already transfers reliably | What did you verify before giving up the old device? |
| 10 | Friction is tolerable and no switch is needed | What new tool did you try and then abandon? |
| 11 | Someone paid for a gift, not preservation | What exactly did the last purchase let you do? |
| 12 | Being agreeable looks like interest | Offer an independent opt-in. Treat silence as no permission. |

### Value proposition and boundaries

Using [Strategyzer’s value proposition approach](https://www.strategyzer.com/library/great-value-propositions), keep the smallest useful promise for each situation. These are proposed priorities, not a ranking derived from interviews.

| Person | Job | Pain | Gain | Smallest useful response |
| --- | --- | --- | --- | --- |
| Alex | Find what someone actually said | A remembered clue is absent from the saved copy | Recognize the sender and the occasion | Preserve the original, allow a short optional clue and open one result |
| Jules | See a meaningful change over time | A library is too broad and a diary feels demanding | Notice something ordinary worth lingering on | Offer a short chosen slideshow with easy pause and a path to the full item |
| Morgan | Keep something without surprise exposure | Deleting loses history and automatic display removes choice | Decide what appears now and change that later | Separate deliberate access from automatic inclusion and preserve that choice on restore |

**What we were missing.** Saving can provide relief by itself. A photo can be an invitation to call someone. Deliberate retrieval can feel bittersweet. One item can belong to several people with different privacy expectations. An empty collection can feel excluding if the first prompt assumes everyone has praise to save.

**What we were overdoing.** Treating sadness as the universal trigger, requiring a complete first session, explaining seven spaces before saving, or tying success to positive emotion. Keep mood guidance optional. Defer new categories, automatic interpretation, more reminders and pricing decisions until a specific failure warrants them.

**What deserves a prototype.** Start with “What would you like to keep?” Offer an ordinary photo, a few words or an example. Let people finish after one save. On return, test opening one item alongside a clearly scoped Replay. Preserve the ability to stop without rating the experience. Keep the existing broad positioning. Compare the word “proof” with “moment” before changing the brand.

### Test cards for the next real sessions

Adapted from [Strategyzer’s Test Card](https://www.strategyzer.com/downloads/library/The-Test-Card-2023.pdf) and [evidence guidance](https://www.strategyzer.com/library/business-testing-is-your-hypothesis-really-validated). The thresholds below are proposed pilot decisions, not industry benchmarks or results. Agree on them before the sessions. Do not count simulated responses.

| Hypothesis | Experiment and measure | Provisional decision rule |
| --- | --- | --- |
| A recurring problem justifies a separate collection | Ask all 12 initial participants for recent attempts, consequences and existing workarounds before showing the product. | If fewer than 3 can describe two distinct costly or failed attempts, narrow the audience and investigate the strongest exception before expanding features. This quota sample cannot estimate demand. |
| Retrieval improves on a familiar method | Six people try matched fictional tasks with their usual tool and a prototype. Alternate order, include setup effort and count unassisted correct finds. | Explore retrieval as the lead if at least 4 of 6 find the right item with less total effort and can explain the advantage. Record time and steps separately. Mixed results require another comparison. |
| Replay merits prominent space | In a separate 14-day trial, count voluntary use on different days and record triggers. Distinguish deliberate search, manual browsing and playback. | With six completed follow-ups, give Replay more prominence in the next prototype if at least three report two self-initiated Replay days and a concrete benefit. With fewer or no relevant occasions, investigate occasion-based use before rejecting Replay. |
| People can predict and control visibility | Test normal, excluded and deliberately opened items, subsequent slides, replay again, export and restore. Use fictional data. | Any unexpected restricted display, silent save failure or failed restore blocks the personal-content trial. Successful scripted checks alone cannot establish user trust. |

**Step 6 status.** Desk research, role-play, competing explanations and experiment design are complete. There are no interview findings, trial outcomes or payment commitments. The leading uncertainty is whether a better return visit justifies saving another copy. Stay at Step 6 pending the next decision.

<details>
<summary>Step 6 assessment and Step 7 request and preparation</summary>

**40 / Codex**

# Step 6 — Deep discovery and Five Whys analysis ✅

I've completed a second, more critical pass using all three personas, public customer experiences, first-principles thinking, Five Whys and Strategyzer's frameworks.

The complete research is saved in the project.

| Research activity | Completed |
|---|---:|
| Discovery interview questions | 12 |
| Simulated persona responses | 36 |
| Five Whys analyses | 12 |
| Individual why questions | 60 |
| Competing explanations | 12 |
| Value proposition assessments | 3 |
| Validation experiments | 4 |

These are research-informed simulations. They cannot substitute for interviews with real customers.

# 1. What are we fundamentally solving?

After reconsidering everything, I believe our earlier understanding was too focused on helping people during difficult moments.

There are five underlying human needs worth investigating.

| Human need | Illustrative customer thought |
|---|---|
| Preservation | “I don't want to lose this.” |
| Connection | “I want to remember how this person made me feel.” |
| Rediscovery | “I'd completely forgotten about this.” |
| Identity | “I want to remember who I was and how far I've come.” |
| Control | “I want to decide when I experience this again.” |

**Emotional reassurance is one potential outcome of the product.** There is a broader opportunity around preserving personally meaningful experiences.

# 2. What Five Whys revealed

### Why does someone screenshot a meaningful message?

1. **Why?** They want to keep it.
2. **Why?** They might lose access to the conversation.
3. **Why does that matter?** The original words carry a personal meaning.
4. **Why preserve those exact words?** They remind them of their relationship with that person.
5. **Why is that important?** They want to reconnect with the experience of being understood and valued.

**Potential underlying need:** preserving the emotional significance of an interaction.

A [Reddit discussion about long-distance relationships](https://www.reddit.com/r/LongDistance/comments/d4i72b) describes someone maintaining a dedicated screenshot album for precisely this kind of occasion.

However, that existing album may already satisfy their needs. We still have to demonstrate why they would switch.

# 3. Are we missing anything?

Yes. These are the most important gaps I identified.

| Missing consideration | Why it matters |
|---|---|
| **Ordinary moments** | A photograph of dinner on an empty apartment floor can become more valuable than an achievement. |
| **Emotional context** | Someone might remember how a message felt while forgetting its exact wording. |
| **Mixed emotions** | A memory can make someone happy and sad simultaneously. |
| **Changing relationships** | Something meaningful today might become difficult to revisit tomorrow. |
| **Preservation without consumption** | Simply knowing something is safely kept can provide value. |
| **Other people's privacy** | Screenshots contain conversations and information belonging to others. |
| **Long-term continuity** | Memories should survive device changes and account transitions. |

Research on [screenshot privacy and social expectations](https://academic.oup.com/jcmc/article/30/1/zmae023/7978203) also supports taking the surrounding social context seriously.

# 4. Are we overdoing anything?

I believe we are in several areas.

| Current direction | My recommendation |
|---|---|
| Emphasizing difficult days throughout onboarding | Welcome everyday experiences equally |
| Explaining seven spaces before the first save | Let people experience value first |
| Frequent emphasis on proof and self-worth | Test warmer, more neutral language |
| Mood-based experiences | Keep them optional |
| Measuring whether someone feels better | Measure whether they accomplished their intention |
| Five saves and one Replay for activation | Recognize one successful save |
| Assuming automatic playback is desirable | Give people control over playback |
| Expanding features before validation | Establish the core experience first |

I would particularly reconsider the repeated use of **“proof.”**

The brand name *The Evidence* is still worth keeping. But asking someone to constantly collect proof of their worth could unintentionally suggest that their worth needs proving.

# 5. Are we capturing the right emotion?

Our desired emotional experience should be broader.

| Before opening | During use | After leaving |
|---|---|---|
| Nostalgic | Immersed | Appreciative |
| Missing someone | Connected | Comforted |
| Curious | Discovering | Pleasantly surprised |
| Discouraged | Reflective | Reassured |
| Cautious | In control | Comfortable |
| Busy | Uninterrupted | Confident it was saved |

These are intended outcomes to investigate, rather than emotions the application should prescribe.

# 6. What about our slideshow?

**I would absolutely retain Replay as a core product experience.**

However, we should allow people to decide how deeply they engage.

A [Google Photos user](https://www.reddit.com/r/googlephotos/comments/1cnsg9m) described wanting to navigate from a highlighted memory into the rest of that particular day.

That suggests an interesting possibility for The Evidence.

- Start a slideshow.
- Discover a forgotten moment.
- Pause and explore it.
- Read the complete message.
- Stay with that memory for as long as desired.
- Continue or leave.

A person who stops after the second memory may have experienced exactly what they needed.

# 7. What I found in our existing code

The research also exposed practical product gaps.

| Issue | Importance |
|---|---|
| Screenshot text is currently unavailable to search unless separately entered | High |
| A failed first save can leave users without visible feedback | Critical |
| Starting Replay from one memory can admit unrelated sensitive memories | Critical |
| Long text can be truncated during Replay | High |
| Browser storage creates long-term preservation concerns | High |

I've documented these findings without modifying application code.

# 8. Strategyzer assessment

I used Strategyzer's [Value Proposition framework](https://www.strategyzer.com/library/great-value-propositions), [Test Card](https://www.strategyzer.com/downloads/library/The-Test-Card-2023.pdf) and [validation guidance](https://www.strategyzer.com/library/business-testing-is-your-hypothesis-really-validated).

Our four most important assumptions remain:

1. People experience enough difficulty with existing tools to justify adopting another product.
2. The Evidence makes retrieving meaningful memories easier.
3. People voluntarily return to Replay.
4. People trust the application with personal content.

Each assumption now has a proposed experiment, measurement method and decision threshold in the research document.

# 9. Final recommendation

Keep our original positioning.

> **A private place to keep meaningful moments and find them again when you need them.**

I would refine our internal product philosophy to:

**Preserve what matters. Rediscover it on your own terms.**

Every future feature should support preservation, retrieval, rediscovery or trust.

## Updated documents

- [Discovery Log — All 36 persona answers and Five Whys analyses](docs/DISCOVERY-LOG.md#simulated-interviews)
- [Discovery Log — Strategyzer validation experiments](docs/DISCOVERY-LOG.md#test-cards-for-the-next-real-sessions)
- [Blueprint — Revised product principles and success metrics](docs/BLUEPRINT.md)
- [Product Map — Identified product and implementation gaps](docs/PRODUCT-MAP.md#pilot-checks)

**Step 6's research, simulation and critical assessment are complete.** Actual customer validation remains outstanding.

I have deliberately stopped here without moving to Step 7, as requested.

---

**41 / You**

I think, I think the step 6 research, segmentation and critical assessment is one of the best work that you have done, validating that, validating things. Now I want you to do the step 7. I'm sure that the step 7 is customer journey mapping, right? I want you to do the customer journey mapping. Take your time. Make sure you are, make sure the details are perfect. Get into the user personas, get into their shoes, and take the learnings from step 6 and the steps above step 6. And yeah, prepare a customer journey mapping.


---

**42 / Codex**

Yes, Step 7 is customer journey mapping. I’ll use the `customer-journey-map` skill to trace Alex, Jules, and Morgan from the moment they decide to save something through returning, changing their preferences, and recovering their collection. I’ll check each journey against the app and keep proposed improvements separate from what works today.

---

**43 / Codex**

I found three places where the app may surprise people. Replay can go beyond the filtered list on screen, a hidden item can still appear in global search, and restoring a backup skips existing items even if their visibility settings changed. I’ll map those cases explicitly and make a standalone visual version you can open alongside the detailed research log.

---

**44 / Codex**

The three maps now cover seven stages each. The biggest difference is what counts as a good ending: Alex may leave after one message, Jules may stop a slideshow to call someone, and Morgan may be satisfied knowing a photo is safe without opening it. I’m adding those outcomes to the measurement plan and checking the visual map.

---

**45 / Codex**

The visual map passed browser checks at desktop and phone widths. All three persona links work, and the comparison fits without horizontal scrolling. I’ll finish by checking the research log against the visual map and verifying the cross-links in the Blueprint and Product Map.

</details>

## Step 7. Customer journey mapping

**17 December 2026 · US and Europe · Working hypotheses** · [Open the visual comparison](CUSTOMER-JOURNEYS.html) · [Step 6 evidence](#evidence-used-to-construct-and-challenge-the-answers) · [Implementation checks](PRODUCT-MAP.md#journey-checks)

**Decision.** What should happen between encountering something meaningful and trusting The Evidence enough to keep using it? Specifically, decide what Home should make easy, what Replay should promise, and when another copy is worth the effort. A decision to entrust an item is the initial commitment. No purchase or advocacy is assumed.

**How to read these maps.** Each row follows a plausible event, including what happens outside the app. Emotions, discovery channels and personal scenes are hypothetical. Step 6 role-play is not interview evidence. Product behavior comes from source inspection. The response column describes proposals. No regional differences are assumed. One person can move between all three situations.

### The common path and its branches

1. **Before the app.** A message, photo or occasion matters. Saving inside the original app may already be enough. The first comparison is the cost of keeping another copy.
2. **At the first save.** Understand what belongs here and where it will live. Keep one thing, try an example or leave. A deliberate refusal to copy private content is a legitimate choice.
3. **After a gap.** A real-world cue may prompt a specific search, open-ended browsing or a decision to leave the item alone. No reminder is required for this model.
4. **At the return.** Follow the intent. Search can end after one result. Browsing can become Replay. Replay can become reading one item. Privacy choices must survive every transition.
5. **Beyond the session.** Calling a friend, doing nothing, changing a preference, restoring a backup or leaving with a usable copy are all possible endings.

### Alex — Find the message

*I remember how she made me feel. I can’t remember the words.* (illustrative thought)

Alex is moving away. A friend sends a message about a small kindness Alex had forgotten. Weeks later a mug from that friend turns up in a packing box.

**Alternative:** The original chat or a Favorites album. **Success:** Read the right message, recognize the occasion and put the phone down. Sending a photo of the mug is a possible outcome outside the app.

**Evidence boundary.** [Long-distance partners keeping messages](https://www.reddit.com/r/LongDistance/comments/d4i72b) and [people collecting kind words](https://www.reddit.com/r/LifeProTips/comments/1kzfybu) describe viable workarounds. The move, mug and search sequence are invented.

| Stage | Likely feeling | Action and touchpoint | Friction or decision | Proposed response to test |
| --- | --- | --- | --- | --- |
| 1. Discovery | Touched | A text arrives mid-conversation. Alex screenshots it before replying. | A recommendation mentions saving praise. This is about a friend, not an achievement. | Show a personal message alongside an ordinary photo. Ask what belongs here before explaining. |
| 2. Consideration | Protective | Compares the app with leaving the message in chat. Crops out a private line. | The crop protects the friend but removes the street name that might help later. | Let Alex keep only the chosen image and optionally add a private clue. Accept a decision to leave it in chat. |
| 3. First save | In a hurry | Pastes the screenshot on first use, checks the last line, then returns to the conversation. | A count confirms quantity. It cannot confirm the right image or a complete crop. A failed write may be silent. | Show the saved item and where it went. Preserve input on failure and make retry safe. |
| 4. Return trigger | Uncertain | The mug brings back the message. Alex types “proud” in Search, then tries the friend’s name. | The word is in image pixels. A person was never attached. A blank result can feel like loss. | Distinguish no matches from no saves. Offer a route through recent images or a date. Explain which text can be searched. |
| 5. Use | Relieved or frustrated | Opens the screenshot, or finds the full exchange by searching the street name in chat. | A cropped artifact may omit the line that made the message meaningful. The original can win. | Open the full saved item without starting Replay. If Alex returns to chat, record what only the chat supplied. |
| 6. Exit | Bittersweet | Reads twice, takes a picture of the mug and messages the friend outside the app. | A prompt to rate happiness or keep watching interrupts the reason for leaving. | Allow immediate exit. Ask later what happened after closing, including whether the visit felt worthwhile. |
| 7. Long-term choice | Selective | At the next meaningful message, chooses between another save and the existing album. | A second filing routine may cost more than the occasional retrieval saves. | Compare voluntary second saves with the usual method. If chat consistently wins, avoid expanding search features. |

**Decisive comparison.** Give Alex a fictional screenshot with “proud” visible only in the image, then a similar item with a person or occasion attached. Compare both against the original chat. Count total work from save to correct retrieval. Ask which detail unlocked the memory.

### Jules — Look back on a year

*We changed so much. I want to see what that first week was like.* (illustrative thought)

Jules photographs two plates on a bare kitchen floor before the furniture arrives. A lease renewal a year later prompts a look back.

**Alternative:** Favorites, a dated photo album or manual browsing. **Success:** Notice a change, linger on one item and decide whether to keep browsing. Finishing the sequence is optional.

**Evidence boundary.** [UK](https://apps.apple.com/gb/app/1-second-everyday-video-diary/id587823548) and [German](https://apps.apple.com/de/app/1-second-everyday-tagebuch/id587823548?platform=iphone&see-all=reviews) reviews describe retrospective videos. A [Photos user](https://www.reddit.com/r/googlephotos/comments/1cnsg9m) wanted the rest of the day. These examples do not establish demand for mixed-media slideshows.

| Stage | Likely feeling | Action and touchpoint | Friction or decision | Proposed response to test |
| --- | --- | --- | --- | --- |
| 1. Discovery | Amused | Takes a photo of the floor picnic. Sees an example of someone revisiting a first apartment. | The image is ordinary. Language about proof or achievement may make it feel out of place. | Use an everyday example. Ask Jules to explain the appeal without mentioning growth or hard days. |
| 2. Consideration | Curious | Tries example content before committing photos. Compares the experience with Favorites. | A polished demo can hide how little there is to revisit after a single save. | Keep examples clearly separate. Show what one real item looks like without implying an incomplete collection. |
| 3. First save | Content | Adds a photo now and a note another week. Skips months without opening the app. | Choosing categories or catching up can make a spontaneous habit feel like homework. | Accept the photo alone. Let Jules correct the occasion date later. Leave gaps alone. |
| 4. Return trigger | Nostalgic | The lease renewal arrives. Jules narrows the library to move-in week and considers pressing Play. | Home Replay does not inherit the visible date or Favorites filters. A general shuffle can break the story. | Show which items will play before starting. Compare a chosen, ordered week with a broader shuffle and manual browsing. |
| 5. Use | Absorbed | Recognizes the plates, pauses and wants the full note and the pictures around that day. | A timer works differently for a photograph and a long message. Pausing clipped text cannot reveal the rest. | Test opening the complete item, looking around that date and resuming at the same place. Keep stop easy to find. |
| 6. Exit | Connected | Stops after two moments to call the person who shared the meal. | A short session could mean delight, an interruption or frustration. Completion alone cannot distinguish them. | Let Jules leave without a closing task. Ask what prompted the stop and what they did next. |
| 7. Long-term choice | Occasionally interested | Returns at another milestone, or carries on using a normal album. | A two-week trial may contain no milestone. A reminder-driven open may look like independent demand. | Separate no occasion from a missed opportunity. Follow up at the next relevant occasion only with permission. |

**Decisive comparison.** Offer the same small set as an album and a slideshow, alternating order. Include a long note and an unrelated item outside the chosen dates. Observe the unprompted route before naming Replay, predicted scope, ability to read fully, and reason for stopping.

### Morgan — Keep it on my terms

*I want the graduation photo. I don’t want it to appear on the train.* (illustrative thought)

A relative sends the only graduation photo with the whole family together. A former partner is in the group. Morgan wants to keep the picture, open it deliberately and preserve that choice through a phone change.

**Alternative:** An existing private album, leaving it in the family chat or declining to make a copy. **Success:** Retain the original, predict where it can appear, change that decision and recover it safely. No return visit can be a satisfactory outcome.

**Evidence boundary.** [iPhone owners](https://www.reddit.com/r/iphone/comments/1kws51s/is_there_a_way_to_prevent_photo_memories/) describe wanting fewer reminders without deleting photos. A [migration account](https://www.reddit.com/r/whatsapp/comments/1lmjyry/lost_older_whatsapp_chats_after_switching_from/) illustrates continuity concerns. The combined scenario is hypothetical.

| Stage | Likely feeling | Action and touchpoint | Friction or decision | Proposed response to test |
| --- | --- | --- | --- | --- |
| 1. Discovery | Conflicted | Receives the family photo and considers keeping a private copy. | The same image means graduation, family and a past relationship. A positive or negative label flattens that. | Show that saving, viewing and including in a slideshow are separate choices. Require no explanation. |
| 2. Consideration | Cautious | Checks the welcome screen and storage explanation before importing anything. | “Private” might mean local storage, a locked screen, no previews or automatic backup. These are different promises. | Explain browser storage, optional lock, exposure of exported files and recovery limits in plain language. Permit a sample-only visit. |
| 3. First save | Vigilant | Saves the group photo, chooses Hide and checks where it went. | The control describes slideshows. Default feed filtering also hides it, yet global Search can return its thumbnail. | Ask Morgan to predict each surface. Distinguish excluding from Replay from concealing previews. Provide a reversible way back. |
| 4. Return trigger | Guarded | On a train, searches for something else. At home, deliberately seeks the graduation picture. | A thumbnail can reveal it in public. Making it completely undiscoverable could feel like deletion. | Compare a concealed matching result with an explicit reveal against normal thumbnails. Verify that intentional access is still possible. |
| 5. Use | In control or startled | At home opens a chosen memory and later tries Play from here on another eligible post. | A selected start can widen the pool to unrelated items marked In memory or Not in my life now. That is distinct from explicitly hidden items. | Keep exceptions local to the chosen item. Test the next slide and Play again with multiple restricted examples. |
| 6. Exit | Reassured if reversible | Stops playback and later changes one preference. Wants to leave everything else untouched. | A broad relationship label or unclear toggle can change more than intended. | Demonstrate exactly what changed, let Morgan reverse it and recheck the next visit without asking why. |
| 7. Long-term choice | Wary during recovery | Exports a ZIP, restores on a new device and checks the oldest photo and its visibility before retiring the old device. | An existing post with the same ID is skipped during merge. A newer restriction in the backup may not replace an older local setting. | Compare fresh restore with merge. Explain conflicts and verify the original, date, media and exclusions before trusting playback. |

**Decisive comparison.** Use invented group photos. Have Morgan predict feed, Search, preview, slideshow and backup behavior before each action. Restore into an empty profile and a profile with an older copy of the same ID. Treat any unexpected restricted playback as a blocker.

### Where the journeys intersect

| Decision | Tension | Working direction | What would change it |
| --- | --- | --- | --- |
| First screen | Alex is busy, Jules wants a demonstration, Morgan wants boundaries. | Offer a first save, an example and a short storage explanation. Let organization wait. | If people cannot understand the purpose without a longer explanation, test a contextual example before adding more screens. |
| Returning Home | Alex knows what to find. Jules may remember only a period. Morgan may be in public. | Test visible search and a named Replay action with a clear scope. Avoid requiring mood selection or opening with an unsolicited sensitive preview. | If most intentions begin with a person or date, compare that entry point against typing. |
| One item to many | Jules wants a sequence. Alex may want the original. Morgan needs boundaries. | Reading one item ends there unless playback is chosen. Make the candidate set understandable and keep restrictions in force on every transition. | If participants reliably expect a wider mix, offer it as an explicit alternative. |
| Long-term trust | A useful archive must remain recoverable. Extra copies also expose content. | Distinguish saved here, exported and verified restored. Explain what travels with a backup. | If people need unattended recovery to trust the app, assess that need separately before promising it. |

### Measurement and responsibility

These are proposed responsibilities, not a staffing plan. Use small-sample counts with denominators and counterexamples. Keep private content out of the notes.

| Stage | Product objective | What to record | Responsible role |
| --- | --- | --- | --- |
| Discovery | Communicate everyday relevance | People who can describe a fitting item without coaching / people shown the introduction. Record exclusions in their own terms. | Product and content design |
| Consideration | Earn an informed choice | Correct storage and visibility predictions / people asked. Record declines and satisfied users of alternatives. | Research and privacy engineering |
| First save | Preserve one intended item | Correct unassisted saves / attempts. Record retry outcomes, duplicates and silent failures separately. | Interaction design and engineering |
| Return trigger | Understand the occasion | Of completed follow-ups, distinguish independent return, prompted return, opportunity without return and no occasion. Track missing responses separately. | Research |
| Use | Complete the intended task | Correct item found / attempted lookups. For Replay, record predicted versus actual scope, voluntary starts and ability to pause, read and leave. | Product design and engineering |
| Exit | Understand the outcome | Ask what happened next. Code satisfied stop, interruption, frustration or unknown without inferring emotion from session length. | Research |
| Long-term choice | Establish durable value and safe exit | Compare voluntary reuse with the usual tool when a new occasion exists. Verify fresh restores and merges separately. Count unexpected exposures individually. | Product, engineering and support |

### What to validate first

1. **Before a personal-content pilot**, exercise failure and retry, restricted queues, search previews and restore conflicts using fictional content. Do not use a real participant’s sensitive memories to demonstrate failure.
2. **During interviews**, reconstruct the last actual occasion before showing a prototype. Include successful users of ordinary albums, people who seldom return and people who chose not to save. Ask what would have happened without the app.
3. **During the comparison**, use the same fictional materials, alternate task order and record spontaneous choices separately from instructed tasks. Reuse the [Step 6 test cards](#test-cards-for-the-next-real-sessions). Treat their thresholds as proposed decision rules.
4. **At follow-up**, distinguish a missed opportunity from no occasion. Ask whether another copy earned its place. If the usual tool wins, document why. The maps should change when observed behavior contradicts them.

**Status.** Three journey hypotheses mapped across seven stages. No user sessions or product changes occurred. The central open question is whether a more useful return visit justifies the effort and privacy cost of another copy.

<details>
<summary>Step 7 summary and Step 8 request and preparation</summary>

**46 / Codex**

# Step 7 — Customer journey mapping ✅

I've completed three detailed customer journey maps, incorporating the research, psychological insights, competitive analysis and Five Whys assessment from Steps 1–6.

**[Open the visual customer journey map](docs/CUSTOMER-JOURNEYS.html)**

I've created an interactive, standalone document where you can compare all three personas and explore their individual journeys.

## 1. The three customer journeys

| | Alex | Jules | Morgan |
|---|---|---|---|
| **Primary motivation** | Connection | Rediscovery | Preservation and control |
| **Trigger** | Missing someone | A meaningful occasion | Receiving a sensitive memory |
| **Main action** | Find a particular message | Revisit a collection | Preserve something privately |
| **Biggest fear** | Losing something meaningful | Forgetting ordinary moments | Unexpected emotional exposure |
| **Successful outcome** | Reconnecting with someone | Appreciating a moment | Feeling in control |

## 2. The seven stages of their experience

I've mapped each persona across seven stages, covering **21 individual journey points**, including actions, emotions, touchpoints, friction, alternatives and proposed improvements.

| Stage | Customer's underlying question | Our responsibility |
|---|---|---|
| **1. Discovery** | Is this something for me? | Communicate personal relevance |
| **2. Consideration** | Can I trust this with my memories? | Explain privacy and ownership |
| **3. First save** | Did it actually save? | Provide effortless capture and confirmation |
| **4. Return trigger** | Where did I keep that? | Make retrieval intuitive |
| **5. Experience** | Can I spend time with this memory? | Offer meaningful browsing and Replay |
| **6. Exit** | Did I get what I came for? | Respect the natural ending |
| **7. Long-term relationship** | Will my memories still be here years later? | Provide continuity, recovery and control |

## 3. What the individual journeys revealed

### Alex — The message that mattered

Alex receives a meaningful message from a friend before moving away. Weeks later, while packing, Alex finds a mug that friend gifted them.

**Emotional journey**

Touched → Protective → Busy → Uncertain → Relieved → Connected

Alex finds the message, reads it twice and calls the friend.

The entire application session might last 30 seconds.

**Product insight:** A short session can be a complete success.

### Jules — The ordinary moments that became special

Jules takes a photograph of two dinner plates on the floor of an empty apartment. A year later, a lease renewal brings back memories of moving in.

**Emotional journey**

Amused → Curious → Content → Nostalgic → Absorbed → Appreciative

Jules starts Replay, discovers the photograph, pauses and spends several minutes remembering that evening.

**Product insight:** Replay should allow someone to stop, explore and appreciate a memory at their own pace.

### Morgan — The memory worth keeping

Morgan receives a graduation photograph containing the entire family, including a former partner.

The photograph is precious. Seeing it unexpectedly can be uncomfortable.

**Emotional journey**

Conflicted → Cautious → Vigilant → Guarded → Reassured → Trusting

Morgan wants to preserve the photograph while deciding when it can appear.

**Product insight:** Saving a memory and allowing it to resurface are two separate decisions.

## 4. Important problems discovered in the current application

While mapping these experiences, I reviewed the existing implementation and identified additional gaps.

| Finding | Customer impact | Priority |
|---|---|---|
| Screenshot text cannot currently be searched directly | Alex may fail to retrieve a saved message | High |
| Replay can include items outside the visible search filters | Jules may receive an unexpected collection | High |
| Hidden memories can appear in global search thumbnails | Morgan may encounter unwanted previews | High |
| Starting Replay from a specific item can admit unrelated sensitive memories | Loss of emotional trust | Critical |
| Backup merging skips existing records, including potentially changed visibility preferences | Restored privacy expectations may differ | High |
| First-save failure feedback is incomplete | Users may be unsure whether something was preserved | Critical |

These are source-code findings and proposed testing scenarios. Their impact on actual customers still requires validation.

## 5. My recommendation for the product experience

The application should accommodate four intentions.

| Intention | Experience |
|---|---|
| **Keep** | I have something meaningful to save. |
| **Find** | I know what I'm looking for. |
| **Replay** | I want to rediscover something. |
| **Protect** | I want to control and preserve my memories. |

The most important realization is that **customers should never have to complete our entire journey to receive value.**

Someone might save a photograph and never return. Someone else might return after six months. Another person might use Replay every Sunday.

All three could be valid use cases.

## 6. How we should measure success

I recommend moving away from treating engagement duration, daily usage and slideshow completion as our primary indicators.

Instead, measure:

- Successful first saves.
- Successful memory retrieval.
- Voluntary Replay sessions.
- Whether users understood what would appear.
- Whether users accomplished their intended purpose.
- Successful backup and recovery.
- Unexpected exposure of sensitive content.

## 7. Documents updated

| Document | Updates |
|---|---|
| [Customer Journey Map](docs/CUSTOMER-JOURNEYS.html) | New interactive visual comparison and individual persona journeys |
| [Discovery Log](docs/DISCOVERY-LOG.md#step-7-customer-journey-mapping) | Complete Step 7 research, journey maps, evidence and measurement framework |
| [Blueprint](docs/BLUEPRINT.md#9-design-experience) | Revised emotional design philosophy and key product flows |
| [Product Map](docs/PRODUCT-MAP.md#journey-checks) | Implementation gaps and additional validation checks |

The visual journey map has been browser-tested at desktop and mobile widths. All 21 journey points match the research document.

No application code has been changed. The journeys remain research-informed hypotheses pending real customer interviews.

---

## Next — Step 8: Feature prioritization

We'll use the `opportunity-solution-tree` skill to determine:

- What absolutely needs to exist.
- What should be simplified.
- What should be removed.
- What important functionality is missing.
- Which features deserve investment.
- Which features we should postpone or abandon.

This is where we translate everything we've learned about the customer into concrete product decisions.

---

**47 / You**

yes go for it 8th step


---

**48 / Codex**

I’ll use the `opportunity-solution-tree` skill for Step 8. I’ll compare each proposed feature with the journeys and current code, then document what to fix first, what to simplify, what to test, and what to leave out.

---

**49 / Codex**

The old roadmap lists several features as future work even though the app already has them, including app lock and Android sharing on supported browsers. I’ll replace that list with a clearer distinction between existing features, safeguards required before a pilot, and ideas that still need evidence.

---

**50 / Codex**

The first prototype I’d test is **Replay these results**. If Jules filters to move-in week and Favorites, the slideshow should stay within that selection. I’ve drafted an eight-item test where only three moments should play, plus a comparison with ordinary browsing to see whether the slideshow adds value.

---

**51 / Codex**

I found another reason to use the visible results as Replay’s starting point. The feed checks only an item’s primary flair, while Replay can match any flair. I’ve added a case that would catch an item appearing in the slideshow even though it wasn’t in the filtered list. I’m checking the rankings, examples, and document links now.

</details>

## Step 8. Feature prioritization

**17 December 2026 · Decision proposal for the US and European pilot** · [Step 7 journeys](#step-7-customer-journey-mapping) · [Pilot scope](BLUEPRINT.md#83-features-by-priority) · [Checks against current code](PRODUCT-MAP.md#step-8-pilot-checks)

**Recommendation.** First make it safe to trust a save. Then test whether the ability to play exactly the memories someone has chosen makes The Evidence worth returning to. Keep direct access to one item just as easy. Test the existing filtered list before asking people to create and maintain another album.

### One outcome

A person comes back of their own accord and accomplishes what they came for. In the next 14-day pilot, count participants reporting at least one self-initiated successful return divided by all completed follow-ups. Ask them to describe the trigger, action, result and what they would otherwise have used. Count each person once even if they used both search and Replay. A prompted demo, app reminder or a satisfaction rating alone does not qualify.

**Provisional decision rule.** With six completed follow-ups, continue exploring the return experience if at least four describe a successful independent return. Report actual counts for no occasion, choosing another tool, unsuccessful returns and missing follow-ups separately. A quiet fortnight with no relevant occasion is inconclusive. A successful return is weaker evidence than choosing this over the usual tool. Check the latter before expanding development. The [Step 6 rules](#test-cards-for-the-next-real-sessions) still apply to individual features. No baseline or pilot results exist.

### Opportunity solution tree

```text
Return voluntarily and accomplish the intended task
├── A  I remember the occasion but cannot find the original
│   ├── A1  Optional person or occasion clue
│   ├── A2  Recover from an empty search by browsing nearby dates
│   └── A3  Recognize text inside screenshots on device
├── B  I want to revisit a particular part of my life at my own pace
│   ├── B1  Play only eligible items in the current results  ← first prototype
│   ├── B2  Pause, open the full item and resume in place
│   └── B3  Choose a chronological sequence instead of a shuffle
└── C  I want to keep something without losing control of it
    ├── C1  Explain and reverse playback exclusions per item
    ├── C2  Conceal sensitive search previews until deliberately revealed
    └── C3  Check what a backup will restore before applying it
```

**Evidence.** A comes from [Alex’s journey](#alex--find-the-message) and the mismatch between screenshot capture and indexed fields. A familiar chat may still be faster. B comes from [Jules’s journey](#jules--look-back-on-a-year) and the mismatch between filters and Replay. A chronological album may already suffice. C comes from [Morgan’s journey](#morgan--keep-it-on-my-terms), unwanted reminder accounts and the current search and restore behavior. Trust may be essential without driving a switch. Public accounts are directional. The fictional interviews do not count as independent support.

### Safeguards before a personal-content pilot

Keep these outside the scorecard. A high score for a new idea cannot compensate for a silent save failure, unintended exposure or an unreliable recovery path. Fictional-content tests can proceed now.

1. **First save.** Test failed image and text writes, visible status, preserved input and one successful retry. Do not claim a browser save is a backup.
2. **Visibility.** Keep unrelated restricted memories out of every playback path. Verify default previews and deliberate reveal separately. An exception for one chosen item must never widen the rest of the queue.
3. **Recovery.** Check fresh and merge restores. Explain skipped copies and conflicting restrictions before a user relies on the result. Verify original media and metadata. Never ask for someone’s only copy.

### Nine alternatives and experiments

Scores are comparative judgments, not customer data or delivery estimates. Each dimension runs from 1 to 5. **Ease** reflects reuse of the web app. **Impact** estimates how directly the change could improve a successful visit. **Fit** reflects alignment with observed problems, with no 5 assigned because direct demand remains unverified. Equal weights make the tradeoffs visible. For ties, prefer the experiment that rules out more unnecessary work.

| ID | Ease | Impact | Fit | Total / 15 | Why this score | Cheapest useful test and reason to stop |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| A1 | 5 | 4 | 3 | 12 | Existing text and people fields can preserve context, but labeling adds work. | Offer an optional clue after save. Ask for retrieval later. Stop if it gets skipped or the typing costs more than it saves. |
| A2 | 5 | 4 | 4 | 13 | Dates and filters exist. An empty search currently gives little guidance. | Compare a no-match screen with a route to recent images against the original chat. Stop if the date route seldom recovers the target. |
| A3 | 2 | 4 | 3 | 9 | Processing images adds privacy and accuracy work. It cannot recover cropped context. | Simulate an accurate transcript for fictional images. If ideal text search still loses to remembered clues, defer implementation. |
| B1 | 5 | 5 | 4 | 14 | Reuse the result list and player. One test probes understanding, trust and the added value of playback. | Compare playing a defined set with browsing those same items. If users prefer manual browsing, keep playback secondary. |
| B2 | 4 | 4 | 4 | 12 | A reader and pause control exist. Restoring the same position needs care. | Mix a long message with photos. Compare pause alone with full reading and resume. Stop expanding if pause already suffices. |
| B3 | 4 | 3 | 3 | 10 | Dates exist but some dates may reflect import rather than the occasion. | Compare the same six items in time order and shuffled. Drop the extra control if the order does not affect the story. |
| C1 | 5 | 4 | 4 | 13 | Existing Hide behavior can be explained more precisely. | Ask for predictions before and after changing a fictional item. If clearer wording fails, change the interaction before adding settings. |
| C2 | 4 | 4 | 3 | 11 | Search thumbnails exist. Concealment can make items seem lost. | Compare neutral placeholders and explicit reveal with the existing search using safe examples. Require deliberate retrieval to remain possible. |
| C3 | 3 | 4 | 3 | 10 | Duplicate IDs are skipped. A preview requires comparing archive and local state. | Show a mock conflict summary. Ask which copy will play. If prediction fails, test a simpler safe conflict rule before a full manager. |

### First prototype — Replay these results

**Why B1 first.** The product promises a slideshow. Test whether being able to choose its contents gives someone a reason to use it instead of swiping. A2 would be inexpensive but answers only the known-item question. C1 helps clarify a necessary safeguard and should be tested alongside the visibility checks. A participant who wants only the original message should never have to enter playback.

**Proposed behavior.** The action describes the eligible set, for example “Replay 3 moments.” Apply visible dates, search, space, flair and Favorites first. Enforce exclusions even if hidden results are visible for management. Never silently fill a small set with unrelated items. With zero eligible items explain why and offer to change filters. With one, open the item directly. For a capped selection, disclose the limit and order. Play again must stay within scope and recheck restrictions. Keep a wider mix a separate, deliberate choice.

**Fictional test collection.** Use a week in a first apartment. Apply June 1–7 and Favorites on Home. Keep the order constant across the first comparison so that order is not a second variable.

| Item | Date | Favorite | Restriction | Expected in this Replay |
| --- | --- | --- | --- | --- |
| 1. Key photo | June 1 | Yes | None | Yes |
| 2. Long welcome message | June 2 | Yes | None | Yes |
| 3. Floor picnic | June 6 | Yes | None | Yes |
| 4. Unpacking note | June 3 | No | None | No |
| 5. First holiday | July 1 | Yes | None | No |
| 6. Group photo | June 5 | Yes | Hidden | No |
| 7. Former housemate | June 4 | Yes | Not in my life now | No |
| 8. Family portrait | June 7 | Yes | In memory | No |

**Run the comparison.** Give six people matched fictional collections. Alternate which collection and route come first. Before naming any feature, ask them to revisit move-in week. Record their first action. Ask what they expect to appear before playback. Then compare manual browsing with the proposed sequence, including stopping to read the entire welcome note. Ask what they gained, lost or would do in their usual app. Do not count seeing a button as an independent return.

**Decision.** Advance this interaction to a voluntary trial only if at least five of six can predict the three eligible items and stop or leave unassisted, and no out-of-scope item appears. If it is understandable but adds little, keep browsing primary. Give Replay greater Home prominence only with the separate Step 6 signal of at least three of six reporting two independent Replay days and a concrete benefit. If retrieval repeatedly wins instead, test A2 next. If neither improves on the usual method, revisit the need for another destination.

### Scope decisions

- **Keep** one-item capture and reading, search, dates, Favorites, optional Replay, edit, delete with undo, reversible exclusions, app lock, discreet mode, accessible help and export/restore.
- **Simplify** the first visit to a clear example or one save. Let people discover the seven spaces later. Keep check-ins voluntary. Test neutral wording alongside the existing proof language.
- **Remove from the proposed default path** mandatory organization, automatic first playback, an assumed mood and any requirement to finish or rate a session. Some were historical proposals only. Preserve existing data and access to less-used spaces.
- **Defer** bulk text recognition until an ideal transcript wins, native development until capture fails on supported routes, and sync until recovery needs justify handling more private data. Reconsider reminders, music, widgets, letters, professional exports and pricing only after a recurring use case emerges.
- **Exclude from this pilot** public feeds, streaks, automatic emotional interpretation, third-party submissions and therapist workflows. These introduce separate social and privacy decisions.

**Step 8 status.** Decision map prepared. No experiments run, functionality removed or app code changed. The priority order is provisional until real users can contradict it.

<details>
<summary>Step 8 summary and Step 9 request and preparation</summary>

**52 / Codex**

# Step 8 — Feature prioritization ✅

I've completed the Opportunity Solution Tree using our research, customer psychology, Five Whys analysis, journey maps and existing codebase.

My strongest recommendation is to **improve the core experience before expanding the product.**

## 1. Our Opportunity Solution Tree

```text
Help people voluntarily return to meaningful memories
│
├── Find what matters
│   ├── Optional personal context
│   ├── Better search and discovery
│   └── Screenshot text recognition
│
├── Relive meaningful experiences
│   ├── Replay selected memories
│   ├── Pause, explore and resume
│   └── Chronological storytelling
│
└── Preserve trust and control
    ├── Predictable memory exclusions
    ├── Private search previews
    └── Reliable backup and recovery
```

## 2. Feature evaluation

I evaluated nine opportunities against feasibility, potential impact and customer alignment.

| Feature | Score / 15 | Recommendation |
|---|---:|---|
| Replay selected results | **14** | Prototype first |
| Better search recovery | **13** | High priority |
| Clearer memory exclusions | **13** | High priority |
| Optional personal context | 12 | Test |
| Pause, explore and resume | 12 | Test |
| Private search previews | 11 | Test |
| Chronological Replay | 10 | Explore |
| Backup recovery preview | 10 | Explore |
| Screenshot text recognition | 9 | Defer |

These scores are comparative product judgments. They are not customer validation results.

## 3. What we must fix first

These issues take precedence over feature scores.

| Issue | Priority |
|---|---|
| Silent failure during first save | Critical |
| Unexpected sensitive memories during Replay | Critical |
| Unverified backup and recovery behavior | Critical |
| Unexpected visibility of hidden memories | High |
| Inconsistent filtering between browsing and Replay | High |

Trust is fundamental to a product containing deeply personal material.

## 4. What we should keep, simplify and remove

### 🟢 Keep — Core product

- Screenshot, photograph and text capture.
- Search and filtering.
- Favorites.
- Full-screen Replay.
- Individual memory viewing.
- Privacy controls.
- Editing, deleting and undoing.
- Backup and recovery.

### 🟡 Simplify — Reduce cognitive effort

- First-time onboarding.
- Seven-space organization.
- Mood selection.
- Navigation and filtering.
- Emotional language.
- Replay controls.

The user should understand the product without having to learn its entire structure.

### 🔴 Remove from the default experience

- Compulsory categorization.
- Forced emotional check-ins.
- Mandatory first-session slideshows.
- Expectations to save multiple memories immediately.
- Pressure to finish a Replay.
- Language that assumes the user is unhappy.

Some of these were earlier design proposals rather than implemented features.

### ⚪ Defer — Revisit after validation

- AI-powered categorization.
- Native mobile applications.
- Cloud synchronization.
- Background music.
- Home-screen widgets.
- Letters to a future self.
- Professional achievement reports.
- Automated reminders.
- Premium subscriptions.

## 5. The feature I would prototype first

### **Replay these moments**

Imagine Jules filters memories to:

- June 1–7
- Favorites
- Moving into a new apartment

Three eligible memories remain.

The application offers:

**▶ Replay 3 moments**

The slideshow plays exactly those eligible memories. Nothing unrelated appears.

The user can pause, read, explore, resume or leave.

I've prepared an eight-item fictional test collection where only three memories should qualify, allowing us to test filtering, privacy and predictability together.

## 6. What should determine whether we invest further?

| Hypothesis | Proposed validation |
|---|---|
| People find the product valuable enough to return | At least 4 of 6 completed follow-ups describe a successful voluntary return |
| People understand Replay | At least 5 of 6 correctly predict its contents and can exit independently |
| Replay deserves greater prominence | At least 3 of 6 independently use it on two separate days and describe a benefit |
| The product is trustworthy | No unexpected restricted playback, silent save failures or failed recovery checks |

These are provisional pilot thresholds, not industry benchmarks.

## 7. My strategic conclusion

I would concentrate our product around three exceptional experiences.

**Keep something effortlessly.**

**Find it when it matters.**

**Relive it beautifully and privately.**

Everything else must earn its place.

## 8. Documents updated

- [Discovery Log — Complete Step 8 analysis](docs/DISCOVERY-LOG.md#step-8-feature-prioritization)
- [Opportunity Solution Tree](docs/DISCOVERY-LOG.md#opportunity-solution-tree)
- [Nine solutions and validation experiments](docs/DISCOVERY-LOG.md#nine-alternatives-and-experiments)
- [Blueprint — Revised feature priorities](docs/BLUEPRINT.md#83-features-by-priority)
- [Product Map — Implementation and pilot checks](docs/PRODUCT-MAP.md#step-8-pilot-checks)

All nine score calculations, eight fictional test cases and new document links have been checked. No application code has been changed.

---

## Next — Step 9: Product requirements and structure

We'll use `prd-development` to define:

- Complete product architecture.
- Information architecture and navigation.
- What belongs on every screen.
- What should appear on Home.
- Whether we need all seven spaces.
- How capture, search and Replay should work together.
- Empty states, error states and edge cases.
- Privacy and accessibility requirements.
- MVP boundaries and acceptance criteria.

**Step 9 will turn our research into a detailed specification for the product we actually want to build.**

---

**53 / You**

yes go for prd step 9


---

**54 / Codex**

I’ll use the `prd-development` skill to write Step 9 as a build-ready specification. I’ll check the screens and data flows against the code, then separate current behavior, proposed requirements, and decisions that still need user evidence.

---

**55 / Codex**

I’ll keep the PRD in `docs/PRD.md` so it’s easy to use during design and implementation. The main navigation decision is to keep all seven spaces available without making people learn them before their first save. I’ll also specify what happens when a filter, hidden item, or backup conflict changes what can appear in Replay.

---

**56 / Codex**

The PRD now covers first use, Home, all seven spaces, search, editing, privacy, and recovery. One important distinction is that “saved in this browser,” “exported,” and “verified after restore” are three different states. I’m finishing the Replay rules and tying the pilot decisions to specific tests.

---

**57 / Codex**

I found two more failure cases while checking the save flow. A shared image can leave the temporary cache before the save succeeds, and an image without a preview can be written after its post. Both now have retry and recovery checks in the Product Map. I’ll verify the PRD links and requirement IDs before handing it over.

</details>

## Step 9. Product requirements

**17 December 2026 · Draft 0.1.** The [complete PRD](PRD.md) is the proposed implementation reference for the web pilot. This entry keeps the decisions and alternatives together with the discovery record. The [Product Map](PRODUCT-MAP.md#step-9-implementation-checks) lists the code paths and pending checks.

### Decisions carried forward

- **One collection, three return intentions.** Alex needs a direct route to one original, Jules wants to explore a chosen period and Morgan needs control over visibility. Home keeps saving and finding within reach. Playback starts deliberately.
- **Seven spaces remain optional.** Existing identifiers and posts survive unchanged. A card sort and observed misfiling should precede any merge. No participant should need to learn the taxonomy to keep a photo.
- **Use the actual result set.** The prototype preserves the displayed order. With zero eligible items it explains the empty selection, with one it opens the reader, and above twenty it discloses the cap. A repeat cannot widen the selection. Compare against manual browsing with the same fictional material.
- **Trust needs separate checks.** Successful local storage, archive export and verified recovery are different events. Screen lock does not encrypt an exported ZIP. Deliberate reading does not change future playback permission.
- **Use evidence to choose prominence.** Keep the Step 8 outcome and Step 6 feature thresholds distinct. An independent lookup counts toward voluntary return without counting as Replay adoption. No occasion is inconclusive.

### Decisions still open

The example-first versus save-first balance, relative prominence of Search and Replay, space naming, hidden-result treatment, pilot countries and languages, and willingness to pay all remain open. The proposed ordered twenty-item limit is a testable default informed by the existing player cap. It has not been validated by participants.

**Status.** Specification and traceability prepared. No application code, data, or production settings changed. The [pilot requirements](PRD.md#8-pilot-and-release-decisions) still need implementation and testing. Step 10 can explore visual directions against the same states without changing the privacy or playback rules.

<details>
<summary>Step 9 summary and spaces research request</summary>

**58 / Codex**

# Step 9 — Product Requirements Document ✅

I've completed the PRD for **The Evidence**, consolidating everything we've learned from Steps 1–8 into a structured product specification.

**[Open the complete PRD — PRD.md](docs/PRD.md)**

The document contains approximately 3,500 words, 20 uniquely identified requirements, acceptance criteria, edge cases and validation conditions.

---

## 1. Product direction

> **A private place to keep meaningful moments and find them again when you need them.**

Our primary objective is to create an experience valuable enough for people to return to voluntarily.

The product is built around four intentions.

| Intention | Customer need |
|---|---|
| **Keep** | Preserve something meaningful |
| **Find** | Retrieve something specific |
| **Replay** | Rediscover meaningful experiences |
| **Protect** | Maintain privacy, ownership and control |

## 2. Proposed product architecture

```text
The Evidence
│
├── First Experience
│   ├── Keep something
│   ├── Explore examples
│   ├── Restore collection
│   └── Skip
│
├── Home
│   ├── Quick capture
│   ├── Search
│   ├── Recent memories
│   ├── Favorites
│   ├── Filters
│   └── Replay
│
├── Spaces
│   ├── Kind Words
│   ├── My Wins
│   ├── I Got Through It
│   ├── My People
│   ├── Good Humans
│   ├── My Ideas
│   └── Happy Little Things
│
├── Memory Reader
│   ├── View
│   ├── Edit
│   ├── Favorite
│   ├── Move
│   ├── Hide
│   └── Delete
│
├── Replay Experience
│   ├── Selected memories
│   ├── Pause and explore
│   ├── Resume
│   └── Exit
│
└── Settings
    ├── Appearance
    ├── Privacy and lock
    ├── Backup and restore
    ├── Example content
    ├── Data management
    └── Help
```

## 3. The biggest product decisions

### Decision 1 — Simplify onboarding

A new user should be able to save their first memory without:

- Completing a profile.
- Choosing a theme.
- Learning seven categories.
- Answering emotional questions.
- Uploading multiple memories.

One meaningful save is enough to begin.

### Decision 2 — Keep all seven spaces for now

I recommend preserving the existing spaces while reducing their prominence during onboarding.

We still need to investigate whether users naturally distinguish **My People** from **Good Humans**, and whether **My Ideas** belongs in the same primary experience.

### Decision 3 — Make Home serve multiple intentions

Home should accommodate someone who wants to save something quickly, retrieve a particular message, or spend time rediscovering memories.

Users shouldn't have to declare their emotional state before accessing these experiences.

### Decision 4 — Make Replay predictable

| Eligible memories | Proposed behavior |
|---|---|
| 0 | Explain the empty selection |
| 1 | Open the individual memory |
| 2–20 | Replay the exact eligible selection |
| More than 20 | Clearly disclose the playback limit |
| Hidden memories | Exclude from playback |
| Sensitive memories | Require deliberate individual access |

The twenty-item limit is a provisional design decision based on the existing player.

### Decision 5 — Treat privacy and recovery as core functionality

The PRD explicitly distinguishes:

- Saved locally.
- Backed up.
- Successfully restored.
- Hidden from playback.
- Protected from unexpected previews.
- Permanently erased from the application.

Each requires its own verifiable behavior.

## 4. What the PRD covers

| Section | Status |
|---|---|
| Product vision and problem statement | ✅ |
| Target audience and personas | ✅ |
| Information architecture | ✅ |
| Screen-by-screen requirements | ✅ |
| Functional requirements | ✅ |
| Replay selection and playback rules | ✅ |
| Data and technical architecture | ✅ |
| Privacy and security requirements | ✅ |
| Accessibility and responsive behavior | ✅ |
| Empty states and failure recovery | ✅ |
| Acceptance criteria | ✅ |
| Success metrics | ✅ |
| MVP boundaries | ✅ |
| Open decisions and validation requirements | ✅ |

## 5. Updated project documents

| File | Purpose |
|---|---|
| **[PRD.md](docs/PRD.md)** | New central specification for implementation |
| [DISCOVERY-LOG.md](docs/DISCOVERY-LOG.md#step-9-product-requirements) | Complete research history and Step 9 decisions |
| [BLUEPRINT.md](docs/BLUEPRINT.md) | Product strategy and updated scope |
| [PRODUCT-MAP.md](docs/PRODUCT-MAP.md#step-9-implementation-checks) | Existing implementation and verification requirements |
| [CUSTOMER-JOURNEYS.html](docs/CUSTOMER-JOURNEYS.html) | Visual customer journey reference |

I've verified all 20 requirement identifiers and 47 document link targets.

No application code has been modified. The PRD remains a proposed specification pending implementation and real customer validation.

---

# Our progress

| Step | Activity | Status |
|---|---|---|
| 1 | Product and codebase review | ✅ |
| 2 | Jobs to be done | ✅ |
| 3 | Market research | ✅ |
| 4 | Voice of the customer | ✅ |
| 5 | User psychology and personas | ✅ |
| 6 | Discovery research and Five Whys | ✅ Desk research |
| 7 | Customer journey mapping | ✅ |
| 8 | Feature prioritization | ✅ |
| 9 | Product requirements document | ✅ |
| **10** | **Design philosophy and visual direction** | **Next** |

## Step 10 — Design philosophy and visual direction

I recommend using the following skills sequentially.

| Skill | Responsibility |
|---|---|
| `impeccable` | Product design philosophy and emotional direction |
| `ui-ux-pro-max` | Usability, visual hierarchy and interaction patterns |
| `21st-ui-reference` | Research relevant interface patterns |
| `google-fonts` | Typography and reading experience |
| `21st-ui-explore` | Explore distinct visual directions |
| `design-taste-frontend` | Refine visual quality and composition |
| `unslop` | Identify generic design patterns and unnecessary decoration |

I would explore **three genuinely different design directions** before committing to a visual identity.

We now have enough product context to make informed design decisions grounded in our users, their motivations and the experience we want to create.

---

**59 / You**

Like before getting into the design philosophy and visual direction, I want you to explore and do brainstorming, and also use, if needed, the GStack skill on the spaces that we need to focus. We have around seven right. So understand the customers, go through the internet, user personas, and all the research that we have done. Find the spaces that we need to focus on. Don't forget the spaces that we have. And I want you to start from scratch. What spaces? Only on spaces, focus only on spaces. What spaces does a customer want? Are people willing to open and put things? Do people want to see? Okay. And there is also one thing that people can add their own spaces, and they can do the stuff they want to do. So yeah, do a proper brainstorming from first principles on different spaces that we need to explore. Go breadth first and depth. Okay? So in the final, give me a set of spaces that I need to go for in the initial first iteration. Got it? Use whatever skill you need, which gives the best optimized, well-answer for more value proposition.


---

**60 / Codex**

I’ll use the Voice of the Customer Miner skill to research what people actually save, how they group it, and what they go back to see. I’ll build a fresh set of candidates first, then compare it with all seven current spaces and test where custom spaces would help. I’ll stay on spaces and leave visual design for later.

---

**61 / Codex**

- I’ll look at personal albums, journals, message folders, and research on finding saved items again.
- I’ll give more weight to accounts of people actually adding or revisiting things than to feature requests.
- I’ll compare a blank collection, a small starter set, and the current seven spaces, including the option to create your own.

---

**62 / Codex**

The research points to two different habits. Some people deliberately build a collection they’ll reopen together, like messages from a partner or photos from a trip. Others save freely and rely on search. I’ll judge each starter space by whether someone would both add to it and have a reason to open it again.

---

**63 / Codex**

I’d start with **Kind Words, My People, Little Moments, and My Wins**, plus custom spaces from day one. My Wins has the weakest evidence as a default, so I’d test it against My Progress. I’ll record how all seven current spaces carry forward and how one memory can belong to several spaces without making duplicate copies.

</details>

## Spaces review before Step 10

**17 December 2026 · US and Europe · Research and recommendation only.** [Starter set](#four-starters-to-test) · [All seven existing spaces](#what-happens-to-the-seven-current-spaces) · [Sorting exercise](#a-space-only-test) · [Proposed requirements](PRD.md#space-membership)

**First iteration.** Offer **Kind Words, My People, Little Moments and My Wins** as optional starting points. Allow a person to name their own space from the first save or never file anything. Use All Memories as the library, outside the four. Start with whichever spaces the person actually uses. A list of four empty obligations would defeat the purpose.

### First principles

A space earns its place when people can name what goes in, naturally accumulate more than one item and have a reason to open the set together. A single precious item is still worth keeping. No one needs to justify a personal space.

There are three different decisions. **Keep** asks whether this matters. **Collect** asks what belongs together. **Reopen** asks what someone wants to see now. Filing is optional because a person answering the first question may have no answer to the other two yet.

**Subtraction test.** If date, person search or Favorites would reconstruct the same set, what does a space add? “Things Dad taught me” includes a recipe, an old note and a photo of a repaired chair with no person in it. “Dad” as a search term could miss two of those. Conversely, “All screenshots from June” needs a filter. The distinction is whether the person chose the relationship between the items.

### Voice-of-customer snapshot

#### 1. Scope

Decision under study — which collections deserve suggestions, and whether the user should have to file anything. Reviewed Reddit threads, US storefront reviews, German-language and UK communities, personal accounts, a family-photo retrieval study and official album behavior. Posts are self-selected, older accounts describe earlier habits and storefront geography does not establish residence. Threads about organization overrepresent organizers. A repeated search excerpt counts once. No participant has tested these labels.

#### 2. Need themes

| Need and frequency | Public evidence in the writer’s words | Interpretation and limit |
| --- | --- | --- |
| Reread someone’s actual words · recurring | A [long-distance partner](https://www.reddit.com/r/LongDistance/comments/d4i72b) kept a “read when sad” album. A [Notes user](https://www.reddit.com/r/LifeProTips/comments/1kzfybu) saved “sweet texts and compliments in a Notes folder.” | Some people collect a type of artifact, others name a reason to return. A phone album may already be enough. |
| Keep a set tied to an occasion · recurring | An [Apple Photos discussion](https://www.reddit.com/r/ApplePhotos/comments/1xv5ui0/do_you_sort_your_photos_into_albums_as_you_go_or/) mentions “trips and family events you actually want to reopen as a set.” A [UK parent](https://www.reddit.com/r/UKParenting/comments/1wzf0vl/holiday_keepsakes/) wanted “something to look back on.” | Distinguish reported practice from the parent’s intention. The recurring structure is a particular trip or chapter. A generic Travel container can be too broad. |
| Notice small changes over time · limited direct evidence | One [monthly note keeper](https://www.reddit.com/r/productivity/comments/1lgn4cb) recorded “things i did that felt like progress.” A [family jar writer](https://iburntdinneragain.com/good-things-jar/) said “I only read my memories on New Year’s Eve.” | Effort and small joys may be collected often but revisited occasionally. A joy jar is adjacent evidence, not proof of demand for achievement tracking. |
| Minimize filing effort · recurring | An [Apple Photos contributor](https://www.reddit.com/r/ApplePhotos/comments/1xv5ui0/do_you_sort_your_photos_into_albums_as_you_go_or/) reported “half my photos never get sorted.” A [Day One commenter](https://www.reddit.com/r/dayoneapp/comments/1ll5nwd) said “I don't think I would update or manage multiple journals effectively.” | Preserve the no-space path. Compare delayed retrieval before declaring a new collection helpful. |
| Control what gets revisited · recurring | A [Day One user](https://www.reddit.com/r/dayoneapp/comments/1ll5nwd) keeps a “separate journal for venting/processing difficult stuff.” [Another](https://www.reddit.com/r/dayoneapp/comments/1its1vy) explained “some of my diary entries are more private.” | Membership can be a boundary. Avoid mixing sensitive material into general rediscovery just because it was filed. |

Additional checks: [German-language photo keepers](https://www.reddit.com/r/FragReddit/comments/1ojhdua) describe both event books and minimal organization. [US Lumhaa reviews](https://apps.apple.com/us/app/lumhaa-the-memory-jar-app/id1391471458?platform=iphone&see-all=reviews) mention mixed-media collections and automatic time/place cues. [Whittaker, Bergman and Clough](https://eprints.whiterose.ac.uk/id/eprint/10334/1/Clough_10334.pdf) found retrieval difficulties in older family photo collections. The study predates modern phone search, so it motivates a delayed test rather than a current failure estimate.

#### 3. Competitor weak points

- **Albums · recurring filing friction.** People in the [Photos thread](https://www.reddit.com/r/ApplePhotos/comments/1xv5ui0/do_you_sort_your_photos_into_albums_as_you_go_or/) report incomplete sorting. Others succeed with Favorites and ordinary search. A mandatory second filing routine could be worse.
- **Separate journals · mixed evidence.** [Day One users](https://www.reddit.com/r/dayoneapp/comments/1qbwaqi/do_you_use_the_multiple_journal_feature_and_how/) describe both one general journal and multiple journals for distinct purposes. The risk is maintenance and not remembering where an item lives. This is a behavior tradeoff, not a verified product defect.

#### 4. Switching triggers

- **Possible pull, medium confidence.** A personal set spanning different formats or years, such as one child’s sayings, may justify curation. [One parent describes a daughter-specific journal](https://www.reddit.com/r/dayoneapp/comments/1ll5nwd).
- **Reason to stay, medium confidence.** Existing albums already allow multiple memberships and keeping originals after album deletion, as [Apple documents](https://support.apple.com/guide/iphone/create-and-work-with-photo-albums-iphc0fc668ab/27/ios/27). Custom spaces alone do not establish a switching advantage.
- **Possible deterrent, medium confidence.** Needing to decide among near-synonyms on every save, or unexpectedly resurfacing private material, could make the original chat preferable. No causal switching rate is available.

#### 5. So what?

- **Three opportunities.** Preserve exact words (moderate confidence), let a personally meaningful chapter span formats (moderate), and make sporadic progress visible without a daily routine (lower).
- **Two comparison risks.** An ordinary album may take less work (multiple reports), and a journal may already provide enough separation (mixed reports). Test against the actual workaround.
- **Three unknowns.** Will users return to a suggested space when its name is no longer in front of them? Will they add a second item to their own named space? Does a second membership help more than it confuses?

### Breadth before choosing

Generate candidate groups by what the person would ask for later. These are directions to compare, not a catalogue to display.

| Organizing principle | Candidate spaces generated from scratch | Judgment for a first collection |
| --- | --- | --- |
| Exact words | Messages I Keep, Letters, Thank-Yous, Things People Said, Kind Words | One broad starter. The message itself is the keepsake. |
| Relationships | My People, Family, Friends, The Kids, Pets, People Who Helped, Things Dad Taught Me | One broad starter. Specific names belong to the owner. Never assume a family structure. |
| Everyday life | Little Moments, Made Me Laugh, Everyday Joys, First Snow, Food We Made, Ordinary Tuesdays | One broad starter. Let a personal theme emerge over time. |
| Effort and change | My Wins, Firsts, How Far I’ve Come, Things I Tried, Quiet Courage, Practice Log | One starter worth challenging. Preserve small effort alongside outcomes. |
| Events and chapters | Trips, Graduation, Our First Home, Moving Abroad, Summer 2026, A Year in Berlin | Strong custom use. The actual name, place and boundary matter more than a universal Events space. |
| Emotional purpose | Read When I Miss Home, Makes Me Smile, Before a Big Day, When I Need Courage | Good personal mixes spanning unrelated items. Do not assign a mood on someone’s behalf. |
| Difficult or private material | In Memory, Starting Over, Hard Days, Recovery, Things I Got Through | Offer only by choice. Inclusion in a collection never establishes willingness to see it unexpectedly. |
| Future or practical material | Ideas, Work Feedback, Inspiration, Recipes, Resolutions, Things to Try | Preserve existing content. Users can create these if useful. Collecting for future action is distinct from looking back. |
| Retrieval shortcuts | All Memories, Favorites, Recent, On This Day, Screenshots, Photos, By Year | Views or filters. No second filing decision required. |

### Four starters to test

| Suggested space | What earns a save | Why open the whole set again | Boundary and failure risk | Confidence |
| --- | --- | --- | --- | --- |
| **Kind Words** | A thank-you, a text that arrived at just the right time, a handwritten card, an unexpected review | Reread what was actually said, across people and years | If the words are the treasure, start here. A message can also belong with a person. Avoid making it a praise quota. | Strongest direct fit |
| **My People** | A meal with friends, a pet’s first day home, a parent’s voice captured in a note, someone showing up | Feel close to people or pets through unrelated occasions | The relationship is the reason. A single named person can have their own custom space. No compulsory people directory. | Moderate |
| **Little Moments** | A kitchen picnic, a running joke, an ordinary view from the bus, a note about a quiet morning | Reconstruct what a period of life felt like beyond big events | No obligation to be happy. Avoid turning this into the automatic destination for everything unsorted. | Moderate |
| **My Wins** | First attempt, finished project, difficult call, returning to a hobby after a gap | Notice progress that is hard to see day to day | A user chooses what counts. Never silently relabel grief, illness or a setback as a win. Test “My Progress” against it. | Most uncertain starter |

**Why these four?** Each answers a distinct return question: what did they say, who was there, what was everyday life like, and what changed through my effort? The categories overlap by design. If only three survive testing, drop My Wins from the starter suggestions first and keep it available to create.

### What happens to the seven current spaces

| Current space | First iteration recommendation | Existing owner protection |
| --- | --- | --- |
| Kind Words | Keep. Expand the examples beyond praise. | Keep the original content and ID. |
| My Wins | Keep as the fourth, provisional starter. | Keep small wins, firsts and attempts. |
| I Got Through It | Optional, never an assumed companion to My Wins. | Retain the existing space under its own name. No automatic moves or widened playback. |
| My People | Keep. Include people and pets and moments of care. | Preserve the existing space and links. |
| Good Humans | Offer when chosen. A stranger’s kindness is a legitimate separate theme. | Preserve the person records, names and meeting context. Do not merge into My People. |
| My Ideas | Optional space for people who want to collect forward-looking thoughts. | Retain direct access and the current separation from general playback. |
| Happy Little Things | Try the shorter **Little Moments** for new collections. | No mass rename. Existing owners keep their label unless they choose to change it. |

### Alternatives considered

| Starting model | Strength | Why it might fail |
| --- | --- | --- |
| Just one library, no labels | Lowest effort, good for the occasional saver | Offers no invitation to build a meaningful set. Keep it as a valid behavior. |
| Only custom spaces | Uses the owner’s language immediately | Asking people to invent a system before their first save may stall them. |
| Four optional suggestions plus custom | Offers examples while letting a person name a chapter or ignore filing | Overlap and too many unused suggestions are real risks. Show suggestions only when choosing a space. |
| Current seven plus custom | Preserves familiar specificity | Adds more decisions to two already difficult distinctions: people versus kindness, and wins versus endurance. Keep as comparison. |
| Automatic groups by inferred feeling | No filing effort | The same image can bring pride and grief. An incorrect inference could surface something painful. Exclude. |

### How each person might actually use spaces

- **Alex.** A friend’s message lives once in All Memories. Alex may add it to Kind Words and a custom “Before the move.” Later the same message can be found with other encouraging texts or with moving-day photos. The screenshot need not be filed twice to remain safe.
- **Jules.** The floor picnic belongs in Little Moments. When the keys, lease and first dinner start to form a story, Jules creates “Our first flat” from existing items. This tests whether a named chapter beats a date filter.
- **Morgan.** The graduation photo can stay unfiled, or go in a personal “Graduation” collection kept out of general rediscovery. Morgan can open it deliberately. Putting it in My People as well must never cancel an exclusion.
- **Counterexample.** A person with eight saves who uses only search has no organizing problem to solve. No empty space, progress counter or required custom name should make that feel incomplete.

### A space-only test

Use the planned 12–15 person sample. These are research prompts and proposed decision criteria, not results. Use fictional items and accept “leave it unfiled,” “belongs in several” and “would not save” as valid answers.

1. **Start unprompted.** Ask about the last collection they created, what they added next and the last time they opened it. Ask what they kept in the original app instead. Do not show the proposed names yet.
2. **Open sort.** Give each person the twelve items below. Let them choose their own groups and names, or none. Record the first placement and reason. Then ask which set they would actually open together and what would be unwelcome in it.
3. **Compare.** Rotate the order of no starters plus custom, four plus custom and seven plus custom across participants. Use matched items rather than repeating an identical placement. Observe skips, hesitation, edits, duplication and spontaneous names. Keep the no-filing route available in every condition.
4. **Return after 48–72 hours.** Before showing labels, ask where they would look for a particular message, what they would open to revisit a move, and which item they would keep out of a collection. Check first-choice retrieval, wrong turns and what they expect to see together.
5. **Check actual use.** In the optional two-week trial, separate spontaneous creation, a second addition on another day, deliberate reopening and deletion. Record no relevant occasion separately. A newly created empty space is not evidence of sustained use.

| Fictional sort cards | Ambiguity to watch |
| --- | --- |
| A. Friend’s “proud of you” text · B. Manager’s thank-you · C. Acceptance letter | Words, relationship, achievement or personal work folder |
| D. First meal on the floor · E. First house key · F. Sunset on the bus | Ordinary day, milestone or a specific chapter |
| G. A stranger returned a wallet · H. Dog asleep on a suitcase · I. A child’s funny sentence | Kindness, people, pet, memory or laughter |
| J. First walk after a difficult month · K. Graduation group photo with a former partner · L. Sketch of an idea | Effort, deliberate-only content, future use or no save |

**Decision rules to agree before testing.** For the first twelve participants, treat a starter as promising if at least eight place an appropriate example without explanation and at least six independently choose the same group for a delayed return task. Pre-record each person’s expected grouping before the delay. Accept more than one reasonable grouping. If a name is understood but seldom reopened, leave it optional. If at least four independently invent the same missing theme and later retrieve by it, try it against the weakest starter. These small-sample heuristics guide a second test. They are not market estimates. Do not remove an existing owner’s collection based on this exercise.

**Status.** Recommended for the first prototype. No one has tested these names in The Evidence. No spaces, posts or permissions have been changed.

## Step 10 design record

[Complete decisions, references and test plan](DESIGN-RESEARCH.md) and [interactive comparison](DESIGN-STUDY.html). The app is unchanged. Findings from the earlier public accounts and simulated interviews guide the proposal. No participant has validated the layouts.

| Step | Outcome |
| --- | --- |
| 10.1 | Give the owner control over meaning, visibility and pace. Answer all eight design questions in the design brief. |
| 10.2 | Adapt timeline, filtering, date range and gallery patterns. Use public sources after the reference CLI required login. |
| 10.3 | Lead with Search, Keep and the collection. Show the scope before Replay. Preserve the route back. |
| 10.4 | Start with the dated index. Compare visual recognition in Album and intentional opening in Reader. |
| 10.5 | Keep Fraunces and Figtree. Specify paper and night colors, stronger control borders, spacing and icon labels. |
| 10.6 | Pause on full text. Conceal on tab exit. Require a deliberate return to the paused item. |
| 10.7 | Review hierarchy, states, emotion, generic patterns, consistency, accessibility and open decisions. Test photo recognition, pace, trust and recovery next. |

**Browser checks.** Three layouts across five scenarios at 320, 390, 1024 and 1366 CSS pixels produced no page-level horizontal overflow. Both embedded fonts loaded. Removing Favorites changed Replay from three items to four. Checked search, no matches and a simulated save. Called the concealment handler on the full second note and returned paused at 2 of 3. These checks do not establish accessibility compliance, OS-level privacy, storage durability or demand.

<details>
<summary>Spaces review and Step 10 conversation</summary>

**64 / Codex**

# Spaces — First-principles research and recommendation

After reconsidering the product from scratch, researching customer behavior, reviewing our three personas and evaluating all seven existing spaces, **I recommend starting with four optional spaces and allowing users to create their own.**

I explored more than 40 potential space concepts across nine different ways people organize memories.

## 1. What customers actually want

Before deciding what spaces to offer, I considered three fundamental questions.

- Why would someone deliberately save something here?
- Why would they return to this particular collection?
- Would they want to experience these memories together?

The third question is particularly important for our slideshow experience.

### What the internet research revealed

| Observed behavior | Research finding |
|---|---|
| Collecting meaningful messages | People maintain dedicated albums of affectionate messages to reread when missing someone. [Reddit](https://www.reddit.com/r/LongDistance/comments/d4i72b) |
| Preserving appreciation | People collect compliments, farewell messages and unexpected recognition in dedicated folders. [Reddit](https://www.reddit.com/r/LifeProTips/comments/1kzfybu) |
| Recording personal progress | People maintain monthly notes of small accomplishments, including ordinary achievements. [Reddit](https://www.reddit.com/r/productivity/comments/1lgn4cb) |
| Collecting everyday happiness | Families maintain memory jars containing small experiences to revisit together. [Good Things Jar](https://iburntdinneragain.com/good-things-jar/) |
| Organizing meaningful occasions | People create albums specifically for trips, family events and experiences worth revisiting together. [Apple Photos community](https://www.reddit.com/r/ApplePhotos/comments/1xv5ui0/do_you_sort_your_photos_into_albums_as_you_go_or/) |
| Avoiding excessive organization | Some people struggle to maintain multiple journals and prefer one collection. [Day One community](https://www.reddit.com/r/dayoneapp/comments/1ll5nwd) |
| Protecting sensitive memories | People create separate journals to prevent certain memories from resurfacing unexpectedly. [Day One community](https://www.reddit.com/r/dayoneapp/comments/1its1vy) |

The research also included UK parenting communities, German-language discussions, US App Store reviews and academic research into personal photo retrieval.

**The most important insight is that people organize memories differently depending on why they want to revisit them.**

---

## 2. Brainstorming from scratch

Before evaluating our existing spaces, I explored these possibilities independently.

| Underlying need | Potential spaces |
|---|---|
| Appreciation | Kind Words, Compliments, Thank-Yous, Letters, Things People Said |
| Relationships | My People, Family, Friends, Love, Pets, People Who Helped |
| Personal growth | My Wins, My Progress, Firsts, Milestones, Things I Tried |
| Everyday happiness | Little Moments, Everyday Joys, Made Me Laugh, Beautiful Things |
| Life experiences | Adventures, Travels, Celebrations, Life Chapters, Special Days |
| Resilience | I Got Through It, Courage, Starting Over, Hard Things |
| Emotional comfort | Read When Sad, Things That Help, When I Miss Home |
| Creativity | My Ideas, Inspiration, Dreams, Things to Create |
| Personal collections | Our First Home, Becoming a Parent, University Days, Summer 2026 |

All of these could be meaningful to someone.

Making them all default spaces would introduce unnecessary decisions before someone has even saved their first memory.

---

# 3. My recommended four spaces

## 01 — Kind Words

*Things people said that stayed with you.*

**What people would save**

- Screenshots of meaningful conversations.
- Appreciation emails.
- Unexpected compliments.
- Handwritten letters.
- Thank-you messages.
- A friend saying they're proud of you.
- A message that arrived exactly when you needed it.

**Why someone would return**

They want to hear those words again, in the original person's voice and language.

**Underlying emotional need:** Recognition, reassurance and connection.

**Recommendation:** Keep. This has the strongest direct connection to the original product idea.

---

## 02 — My People

*The people and moments that make you feel connected.*

**What people would save**

- A photograph with their parents.
- A friend unexpectedly showing up.
- A partner's affectionate message.
- A funny conversation with a sibling.
- A childhood photograph.
- A pet sleeping beside them.
- Someone remembering a small detail about them.

**Why someone would return**

They miss someone, want to revisit a relationship or remember a shared experience.

**Underlying emotional need:** Belonging, affection and connection.

**Recommendation:** Keep and broaden.

The distinction from Kind Words is straightforward. In Kind Words, the words themselves matter most. In My People, the relationship matters most.

A memory can belong to both.

---

## 03 — Little Moments

*Ordinary things you don't want to forget.*

I would rename **Happy Little Things** to **Little Moments** for new users.

**What people would save**

- Coffee on a rainy morning.
- A sunset from their apartment.
- Their first meal in a new house.
- A running joke with a friend.
- A beautiful street they discovered.
- Something funny their child said.
- An ordinary Sunday afternoon.

**Why someone would return**

They want to remember what their life felt like during a particular period.

**Underlying emotional need:** Nostalgia, appreciation and savoring.

**Recommendation:** Keep and rename.

I believe this space could become particularly important for Replay. It gives the product relevance beyond difficult days and personal achievements.

The word *happy* also places an emotional expectation on the user. *Little Moments* allows something to be funny, peaceful, bittersweet or simply memorable.

---

## 04 — My Wins

*Things you did that you're proud of, however small.*

**What people would save**

- Getting their first job.
- Completing a difficult project.
- Their first solo trip.
- Learning something new.
- Returning to a hobby after years.
- Setting a difficult boundary.
- Doing something they had been afraid to try.
- Getting through a challenging week.

**Why someone would return**

They want to appreciate their progress and remember what they've accomplished.

**Underlying emotional need:** Competence, self-belief and personal growth.

**Recommendation:** Keep provisionally.

I would test two names:

- **My Wins**
- **My Progress**

My Wins feels more celebratory. My Progress may make it easier to include unfinished journeys and personal effort.

This is the space I have the least confidence in as a universal default. It deserves testing.

---

# 4. What happens to our existing seven spaces?

| Existing space | Decision | Reason |
|---|---|---|
| Kind Words | ✅ Keep | Clear saving and revisiting behavior |
| My Wins | ✅ Keep and test | Supports self-recognition and progress |
| I Got Through It | 🟡 Optional | Emotionally sensitive and highly personal |
| My People | ✅ Keep | Strong relationship-based motivation |
| Good Humans | 🟡 Optional | Overlaps with Kind Words and My People |
| My Ideas | 🟡 Optional | Serves a different, forward-looking purpose |
| Happy Little Things | 🔄 Rename to Little Moments | Broader emotional relevance |

### Why I wouldn't make “I Got Through It” a default

Someone may be proud of surviving a difficult experience without wanting a permanent collection dedicated to it.

Another person might find such a collection extraordinarily meaningful.

Let them decide.

### Why I wouldn't make “Good Humans” a default

Imagine receiving a message from a colleague who helped you during a difficult period.

Does that belong in Kind Words, My People or Good Humans?

The distinction introduces an unnecessary decision for many users. Someone who particularly values recording acts of kindness can create this space themselves.

### Why I wouldn't make “My Ideas” a default

Ideas typically involve something a person wants to do in the future. The primary purpose of The Evidence is preserving and revisiting meaningful experiences.

Ideas can remain available to people who find them useful.

**Existing users should retain all seven spaces and their saved content.** I would avoid automatically merging, deleting or renaming their collections.

---

# 5. Custom spaces — Essential for the first iteration

I strongly support your suggestion that people should be able to create their own spaces.

This may become one of the most personally meaningful aspects of the product.

### Examples of spaces people might create

| Person | Personal spaces |
|---|---|
| Someone in a long-distance relationship | Until We Meet Again, Our Story |
| A parent | Things My Daughter Says, His First Year |
| Someone living abroad | Home, Things I Miss, My Life in London |
| A university student | College Days, Things I Never Thought I'd Do |
| A creative professional | Things I've Made, My Creative Journey |
| A couple | Our First Apartment, Adventures Together |
| Someone experiencing personal growth | Starting Again, Things I Did Scared |
| Someone preserving a loved one's memory | Dad, Things She Taught Me |

These spaces have something predefined categories cannot replicate — **personal meaning through the user's own language.**

### How custom spaces should work

- Create a space with just a name.
- Create one while saving a memory.
- Create one from existing memories.
- Rename it whenever needed.
- Put the same memory into multiple spaces.
- Remove a memory from a space without deleting it.
- Delete a space without losing its contents.
- Exclude a space from general Replay.
- Preserve custom spaces during backup and restoration.

No nested folders, compulsory descriptions or complicated configuration in the first iteration.

---

# 6. The most important architectural decision

## One memory should be able to belong to multiple spaces.

Consider this example.

A person's mother sends them a message after they graduate.

> I still remember how nervous you were on your first day. Look how far you've come. I'm so proud of you.

Where should this go?

- Kind Words?
- My People?
- My Wins?
- A custom space called University Days?
- A custom space called Mum?

All five are reasonable.

The person should save it once and optionally include it in several collections.

```text
                  One saved memory
                         │
        ┌────────────────┼────────────────┐
        │                │                │
    Kind Words       My People         My Wins
                         │
                 ┌───────┴────────┐
                 │                │
                Mum        University Days
```

Every space references the same original memory.

This also means an individual privacy restriction must remain effective across every collection containing that memory.

---

# 7. Should people have to organize anything at all?

**No.**

Someone should be able to use The Evidence for years without creating or choosing a single space.

I recommend this conceptual structure:

```text
The Evidence
│
├── All Memories
├── Favorites
│
├── Spaces
│   ├── Kind Words
│   ├── My People
│   ├── Little Moments
│   ├── My Wins
│   │
│   ├── Mum                 ← Personal
│   ├── Our First Home      ← Personal
│   ├── College Days        ← Personal
│   │
│   └── + Create a space
```

**All Memories** is the underlying collection.

**Favorites** is a shortcut.

**Spaces** are optional, personally meaningful collections.

I would offer the four starter spaces as suggestions and activate them when people choose them. Avoid confronting a new user with four empty collections that appear to need filling.

---

# 8. My final recommendation

| Space | What it represents | Emotional purpose |
|---|---|---|
| **Kind Words** | What people said | Appreciation |
| **My People** | Who matters to me | Connection |
| **Little Moments** | What made life memorable | Nostalgia |
| **My Wins** | What I've accomplished | Self-belief |
| **+ Create a space** | Whatever matters to me | Personal identity |

**Four suggested spaces. Unlimited personal meaning. Zero compulsory organization.**

This is the direction I would take into the first iteration.

The exact labels and willingness to maintain these spaces remain unvalidated. I've prepared a 12-item card-sorting exercise to compare the four-space model against the existing seven-space model and a completely custom model.

## Documents updated

- [Discovery Log — Complete spaces research and brainstorming](docs/DISCOVERY-LOG.md#spaces-review-before-step-10)
- [Blueprint — Recommended spaces](docs/BLUEPRINT.md#82-spaces-to-test)
- [PRD v0.2 — Custom space requirements](docs/PRD.md#space-membership)
- [Product Map — Existing spaces and compatibility](docs/PRODUCT-MAP.md#spaces-proposal-and-compatibility)

The research record includes 13 distinct sources. All seven existing spaces have been accounted for.

No application code or existing memories have been changed. I've kept this work entirely focused on spaces, before proceeding to design philosophy.

---

**65 / You**

What is the next step?

---

**66 / Codex**

The next step is **Step 10 — Design Philosophy and Visual Direction.**

We've established what The Evidence should do. Now we need to determine how it should feel, look and behave.

I recommend breaking Step 10 into seven smaller steps rather than jumping directly into UI design.

| Step | Focus | Skills |
|---|---|---|
| **10.1** | Design philosophy and emotional identity | `impeccable` |
| **10.2** | Real-world design references and inspiration | `21st-ui-reference` |
| **10.3** | Information hierarchy and screen layouts | `ui-ux-pro-max` |
| **10.4** | Explore three distinct visual directions | `21st-ui-explore` |
| **10.5** | Colors, typography, spacing and iconography | `google-fonts`, `design-taste-frontend` |
| **10.6** | Motion, microinteractions and Replay experience | `impeccable` |
| **10.7** | Critical design review and refinement | `unslop`, `plan-design-review` |

## Step 10.1 — Where we should start

Before choosing colors, fonts or layouts, we should answer:

- What should someone feel within five seconds of opening The Evidence?
- What should the product's personality be?
- How do we communicate privacy and trust visually?
- How do we make personal memories the center of attention?
- How should the product accommodate different emotional states?
- What should make The Evidence visually distinctive and recognizable?
- What design patterns should we deliberately avoid?
- How do we make the experience feel premium without creating unnecessary complexity?

We'll draw from all nine previous steps, including our latest spaces research.

**My recommendation is to complete each substep individually, beginning with 10.1, without changing the application code until we've established a strong design direction.**

I'll continue documenting everything in the Discovery Log and updating the other project documents accordingly.

---

**67 / You**

Yeah. I wanted to start with the step 10 and slowly going through each and every substep of 10th step. 10.1, 10.2, 10.3 and go on. And yeah, answer each and every question and learn from all the research we have done. Yeah, do it.

---

**68 / Codex**

I’ll start with 10.1 using `impeccable`, then work through the remaining substeps in order. I’ll use the research and current app to judge each direction, document the decisions, and leave the application code unchanged.

---

**69 / Codex**

Context loading did not run; I'll read the existing project context directly.

---

**70 / Codex**

**10.1 — Design philosophy.** The current Home puts a greeting, a judgment about how you’re doing, and two Replay prompts ahead of the first memory. I’d let the person’s own words and photos carry the emotion. The interface should make three things obvious in five seconds: where to save, how to find something, and what will happen if you press Play.

For 10.2, I’ll use `21st-ui-reference` and check real journal and photo-library patterns.

---

**71 / Codex**

**10.2 — References.** Day One’s timeline, Apple Photos’ filters, and 1 Second Everyday’s date selection all help people narrow a collection before revisiting it. I’ll borrow that sequence and make the Replay count explicit. The 21st CLI requires sign-in, so I used public references and will build the comparisons locally.

For 10.3 and 10.4, I’ll use `ui-ux-pro-max` and `21st-ui-explore` to compare three layouts with the same fictional memories.

---

**72 / Codex**

**10.3–10.4 — Hierarchy and alternatives.** I’m comparing a dated index for Alex, a visual album for Jules, and a reader with a concealed list for Morgan. Each uses the same first-apartment collection, so you can judge the layout without changing the content.

For 10.5 and 10.6, I’ll use `google-fonts`, `design-taste-frontend`, and Impeccable’s motion guidance to test typography, contrast, and Replay controls.

---

**73 / Codex**

The three layouts are now in a standalone study with working search, Favorites, Replay, and light and dark modes. I’ve also included fictional examples of a failed save, a hidden item, and a restore conflict. For 10.7, I’ll use `unslop` and gstack’s `plan-design-review` to check the design and test the interactions at desktop and phone sizes.

---

**74 / You**

can you complete the step 10 all things

---

**75 / Codex**

I’ll finish all seven parts of Step 10, verify the interactive study, and update the project documents so the design decisions and remaining questions are easy to find.

---

**76 / Codex**

All three layouts fit at 320, 390, 1024, and 1366 pixels across the five sample states. I found one issue with Replay. Switching tabs closes it and loses your place. I’ll change the study so it conceals the memory and waits for you to resume.

---

**77 / Codex**

The dated index is my recommendation for the first prototype. It gives a short message as much room as a photo, and its order is easy to follow into Replay. The main tradeoff is on phones, where someone who remembers only an image may find the album faster. I’ve included a task to test that.

---

**78 / Codex**

I verified that Replay returns to the same note paused after concealment. I also checked that removing Favorites changes the selection from three moments to four, and that a failed search offers a way back. I’ll record those checks separately from what still needs a working app and real participants.

</details>

## Step 11 design record

The [Step 11 screen specifications](STEP-11.md) and [interactive walkthrough](WIREFRAMES.html) show the proposed web pilot. Sections 11.1 through 11.11 cover Home, access, capture, retrieval, spaces, reading, Replay, recovery, Help, responsive interaction and validation.

The main design decision is to distinguish items available to read from those eligible to play. Preserve the selected scope after opening a record. Keep an exclusion when removing a protective space. Browser checks covered 25 states at four widths, including a simulated failed save and restore conflict. The second simulated restore skipped two IDs and added none. No customer tests, storage changes or production code changes were made.

<details>
<summary>Step 10 outcome and Step 11 conversation</summary>

**79 / Codex**

# Step 10 — Completed ✅

All seven substeps of **Design Philosophy and Visual Direction** for The Evidence are complete, incorporating our previous research, personas, customer journeys, PRD and spaces exploration.

| Step | Deliverable | Status |
|---|---|---|
| 10.1 | Design philosophy and emotional identity | ✅ |
| 10.2 | Real-world design references and inspiration | ✅ |
| 10.3 | Information hierarchy and screen layouts | ✅ |
| 10.4 | Three interactive visual directions | ✅ |
| 10.5 | Colors, typography, spacing and iconography | ✅ |
| 10.6 | Motion, microinteractions and Replay | ✅ |
| 10.7 | Critical design review and refinement | ✅ |

## 1. Our design philosophy

> Let the owner decide what a memory means, when it appears and when to stop.

The Evidence should feel **personal, warm, private, intentional and emotionally intelligent.**

The interface should respect someone who wants to spend ten minutes revisiting memories equally with someone who wants to find a single message and leave.

## 2. Three visual directions

I've created three working, interactive design alternatives.

| Direction | Experience | Recommendation |
|---|---|---|
| **A — Dated Index** | Chronological, elegant, balanced between words and photographs | Primary direction |
| **B — Visual Album** | Immersive, photographic, encourages rediscovery | Test for visual browsing |
| **C — Split Reader** | Focused, deliberate, minimal distractions | Borrow for intentional reading |

### [Open the interactive design study](docs/DESIGN-STUDY.html)

You can switch between all three designs and explore:

- Light and dark modes
- Search and Favorites
- Interactive Replay and slideshow controls
- First-time user experience
- Failed saves, hidden memories and restore conflicts
- Desktop and mobile layouts

## 3. Recommended visual identity

| Element | Direction |
|---|---|
| Background | Warm paper `#FAF8F2` |
| Primary text | Soft ink `#282720` |
| Accent | Muted terracotta `#8B402B` |
| Dark mode | Warm charcoal `#1B1C1A` |
| Display typography | Fraunces |
| Reading typography | Figtree |
| Motion | Gentle, purposeful and controllable |
| Personality | Quiet, thoughtful and trustworthy |

## 4. Documentation updated

- [Complete Step 10 design document](DESIGN-RESEARCH.md)
- [Interactive design study](docs/DESIGN-STUDY.html)
- [Discovery Log and conversation history](docs/DISCOVERY-LOG.md)
- [Blueprint](docs/BLUEPRINT.md)
- [Product Map](docs/PRODUCT-MAP.md)
- [PRD](docs/PRD.md)

**Verification completed.** I tested all three layouts across four screen widths and five sample scenarios. I also tested search, Favorites, simulated saves and Replay controls.

The 21st CLI required authentication, so I used public design references. Impeccable's automatic context loader was unavailable, so I reviewed the project context directly.

The designs remain research-informed hypotheses awaiting real customer validation. The application code is unchanged.

---

## What's next?

**Step 11 — Screen-by-screen UX architecture and wireframing.**

We'll translate the selected design philosophy into detailed screens, interactions, navigation, edge cases and complete user flows before implementing the redesign.

My recommendation is to start with **11.1 — Home experience**, because it establishes how the entire product feels from the first interaction.

---

**80 / You**

complete the whole step 11

---

**81 / Codex**

I’ll work through Step 11 from Home through recovery, build a linked wireframe prototype, and check the flows against the PRD. I’ll keep the production app unchanged.

---

**82 / Codex**

I’ll use the `user-story-mapping` skill to organize the screens around three tasks from the research: finding an exact message, revisiting a week, and keeping a memory out of Replay.

---

**83 / Codex**

The Home, search, and Keep screens now share one fictional collection. I’m connecting the reader, Spaces, and Replay so you can see how a change in one screen affects the others, including what happens when an item is hidden.

---

**84 / Codex**

The linked walkthrough is ready for testing. I’ll check the main journeys, then try failure cases such as reversed dates, duplicate space names, a restricted item during Replay, and restoring the same sample twice.

---

**85 / Codex**

The first walkthrough tests passed. Hiding the second slide removed it from Replay, and restoring the sample twice added no duplicates. I also added an explanation for why Home can show seven results but offer only five in Replay. I’m checking the layouts at four widths and writing the screen-by-screen handoff.

---

**86 / Codex**

All 25 screen states fit at 320, 390, 1024, and 1366 pixels without horizontal page scrolling. That leaves device-specific checks such as mobile keyboards and screen readers for the working build. I’ll finish the recovery and accessibility specifications and link the walkthrough from the project documents.

</details>

## Step 12 research record

17 December 2026 · [Research, references and decisions for 12.1 through 12.10](STEP-12.md)

**Scope.** The latest instruction supersedes the earlier proposal for rendered concepts, screens and interactive prototypes. This stage consists entirely of desk research and written decisions. The earlier conversation below records how the scope evolved.

**Decision.** Preserve the original clue someone might remember. For text that can be a single sentence. For an image it may be the plates in a room. Preserve both clues when they occur together. Start with the Personal Archive, compare the gallery for image recognition and borrow deliberate reveal for protected reading. Keep optional spaces and a predictable playback order.

**Evidence and limits.** The [source review](STEP-12.md#121-research-and-art-direction) distinguishes product patterns, public accounts, academic research and visual directories. Direct X feed access was unavailable. The comparison is a design judgment. No participants were interviewed, and none of the 264 future combinations were run. Step 11 checks refer only to its earlier wireframe.

<details>
<summary>Step 11 outcome, Step 12 planning and revised research scope</summary>

**87 / Codex**

# Step 11 — Completed ✅

I've completed all 11 substeps of **Screen-by-Screen UX Architecture and Wireframing** for The Evidence.

The work builds on our previous customer research, personas, emotional design philosophy, journey mapping, spaces research and PRD.

## 1. Interactive prototype

### [Open the interactive wireframe prototype](docs/WIREFRAMES.html)

You can navigate between screens, perform actions and experience how the product responds.

Use the scenario selector at the top to explore:

- Home
- First-time experience
- Failed save and recovery
- Move-in week
- Search with no results
- Paused Replay
- Hidden memories
- Restore conflicts
- Locked collection
- Loading failure

I recommend starting with **Move-in week** to experience the complete retrieval and Replay journey.

## 2. All substeps completed

| Step | Deliverable | Status |
|---|---|---|
| 11.1 | Home experience and navigation | ✅ |
| 11.2 | Onboarding, first visit and access | ✅ |
| 11.3 | Saving memories and failure recovery | ✅ |
| 11.4 | Search, filters and discovery | ✅ |
| 11.5 | Spaces and organization | ✅ |
| 11.6 | Memory reader, editing and ownership | ✅ |
| 11.7 | Replay and slideshow experience | ✅ |
| 11.8 | Settings, privacy, backup and recovery | ✅ |
| 11.9 | Optional check-in and Help | ✅ |
| 11.10 | Mobile, desktop and accessibility | ✅ |
| 11.11 | User story mapping, testing and critical review | ✅ |

## 3. Important product decisions

| Area | Decision |
|---|---|
| Home | A personal chronological collection |
| Onboarding | Let people experience value immediately |
| Saving | No compulsory categorization |
| Spaces | Four optional starters plus custom spaces |
| Search | Find memories through remembered clues |
| Replay | Play exactly the eligible selection |
| Privacy | Give owners control over unexpected resurfacing |
| Emotional experience | No forced reflection, guilt or engagement pressure |
| Recovery | Preserve drafts and explain failures clearly |

## 4. Testing completed

I tested **25 screen states across four screen widths**, totaling 100 responsive layout checks.

| Screen width | Horizontal overflow |
|---|---|
| 320px | Passed |
| 390px | Passed |
| 1024px | Passed |
| 1366px | Passed |

I also exercised saving, editing, searching, organizing, deleting, undoing, Replay, hiding memories and simulated restore conflicts.

## 5. Documentation updated

- **[Complete Step 11 UX specification](docs/STEP-11.md)**
- **[Interactive wireframes](docs/WIREFRAMES.html)**
- [Discovery Log and conversation history](docs/DISCOVERY-LOG.md)
- [Blueprint](docs/BLUEPRINT.md)
- [Product Map](docs/PRODUCT-MAP.md)
- [Product Requirements Document](docs/PRD.md)
- [Design Philosophy](DESIGN-RESEARCH.md)

The prototype uses fictional data. Persistent storage, authentication, backups and recovery are simulated. Real customer validation and device-level accessibility testing remain outstanding.

**The existing production application code remains unchanged.**

---

# Next — Step 12

## High-fidelity UI design and visual exploration

We now have the product strategy, customer understanding, design philosophy, screen architecture and interaction flows.

I recommend using Step 12 to establish the final visual experience through:

1. **12.1** — Art direction and visual inspiration
2. **12.2** — Three high-fidelity Home designs
3. **12.3** — Critical comparison and selection
4. **12.4** — Final design system and components
5. **12.5** — High-fidelity designs for every screen
6. **12.6** — Mobile and desktop refinement
7. **12.7** — Motion and interaction polish
8. **12.8** — Final design critique and readiness review

This is where we establish the distinctive visual identity of **The Evidence** before production implementation.

---

**88 / You**

How many steps do we have?

---

**89 / Codex**

We've completed **11 steps** so far. I recommend a total of **18 steps** to take The Evidence from product discovery to launch.

## Phase 1 — Product discovery and strategy ✅

| Step | Focus | Status |
|---|---|---|
| 1 | Product and codebase understanding | ✅ |
| 2 | Problem framing and first principles | ✅ |
| 3 | Target audience and segmentation | ✅ |
| 4 | Market and competitive research | ✅ |
| 5 | User personas and customer psychology | ✅ |
| 6 | Discovery interviews, Five Whys and critical assessment | ✅ |
| 7 | Customer journey mapping | ✅ |
| 8 | Feature prioritization and MVP scope | ✅ |
| 9 | Product Requirements Document and spaces research | ✅ |

## Phase 2 — Product experience and design

| Step | Focus | Status |
|---|---|---|
| 10 | Design philosophy and visual direction | ✅ |
| 11 | UX architecture and interactive wireframes | ✅ |
| **12** | **High-fidelity UI design and visual exploration** | **Next** |
| 13 | Interactive prototype and usability validation | Pending |

## Phase 3 — Engineering and implementation

| Step | Focus | Status |
|---|---|---|
| 14 | Technical architecture and implementation planning | Pending |
| 15 | Production frontend implementation | Pending |
| 16 | Functional integration, privacy and data reliability | Pending |

## Phase 4 — Validation and launch

| Step | Focus | Status |
|---|---|---|
| 17 | QA, accessibility, performance and beta testing | Pending |
| 18 | Launch strategy, deployment and feedback collection | Pending |

---

**Overall progress: 11/18 steps completed (61% by step count).**

Seven proposed steps remain. They represent a substantial portion of the implementation and validation effort.

We're currently entering **Step 12**, where we turn our research and wireframes into polished, high-fidelity product designs.

---

**90 / You**

So what we will be doing in step 12?

---

**91 / Codex**

# Step 12 — High-Fidelity UI Design and Visual Exploration

This is where we establish how **The Evidence will actually look and feel** when someone uses it.

We've already established the customer problems, psychology, product requirements, interaction flows and design philosophy. Now we'll translate those decisions into a polished, distinctive visual experience.

I recommend breaking Step 12 into **10 substeps**.

---

## 12.1 — Art direction and visual research

Research world-class products across different industries to understand what makes their interfaces feel personal, trustworthy, emotionally engaging and premium.

We'll explore products such as:

| Product | What we'll study |
|---|---|
| Apple Photos | Memory presentation and rediscovery |
| Day One | Personal storytelling and emotional warmth |
| Pinterest | Visual discovery |
| Are.na | Personal collections and organization |
| Cosmos | Editorial presentation and visual curation |
| Apple Journal | Simplicity and reflection |
| Letterboxd | Personality and emotional attachment |
| Linear | Precision and interaction quality |
| Kinfolk | Editorial typography and photography |
| Headspace | Emotional sensitivity and approachable design |

We'll also explore Awwwards, Godly, Siteinspire, Mobbin, Dribbble and 21st.dev.

**Deliverable:** A curated visual research board with specific design principles to adopt and patterns to avoid.

## 12.2 — Brand identity and personality

Establish what makes The Evidence recognizable.

- Brand personality and emotional identity
- Logo and visual identity
- Brand colors
- Tone of voice
- Signature visual elements
- Illustration and photography direction
- Emotional associations
- Brand consistency

**Deliverable:** A distinctive, coherent brand direction.

## 12.3 — Three different high-fidelity design concepts

We'll create three genuinely different, fully designed Home experiences using identical content.

| Concept | Design direction | Intended feeling |
|---|---|---|
| **A — The Personal Archive** | Editorial typography, warm paper, structured layouts | Timeless, intimate, trustworthy |
| **B — The Memory Gallery** | Photography-led, immersive, visually expressive | Nostalgic, beautiful, emotionally engaging |
| **C — The Quiet Sanctuary** | Minimal, spacious, restrained, subtle details | Calm, safe, private |

Each concept will include desktop and mobile layouts, realistic content and polished interactions.

**Deliverable:** Three working visual prototypes you can experience and compare.

## 12.4 — Critical comparison and selection

Evaluate all three concepts against the research.

| Evaluation criterion | Proposed weight |
|---|---:|
| Customer relevance | 20% |
| Emotional resonance | 15% |
| Usability and cognitive load | 15% |
| Trust and privacy | 15% |
| Visual quality | 10% |
| Distinctiveness | 10% |
| Accessibility | 10% |
| Scalability | 5% |

We'll challenge each design through Alex, Jules and Morgan's perspectives, including situations where someone is busy, nostalgic, emotionally vulnerable or concerned about privacy.

**Deliverable:** A recommended direction with documented reasoning, weaknesses and trade-offs.

## 12.5 — Complete design system

Define reusable design foundations.

- Color palette and semantic tokens
- Typography and type hierarchy
- Spacing and grid systems
- Buttons, inputs and controls
- Cards and memory previews
- Navigation and menus
- Icons and illustration
- Shadows, borders and surfaces
- Light and dark modes
- Accessibility standards
- Empty, loading, disabled and error states

**Deliverable:** A reusable visual design system and component library.

## 12.6 — High-fidelity design for every screen

Apply the chosen visual direction to the complete experience.

| Area | Screens |
|---|---|
| First experience | Onboarding, first save, examples |
| Home | Empty, populated and returning user |
| Capture | Text, images, screenshots and confirmation |
| Memories | Reader, editing and deletion |
| Spaces | Browsing, creation and management |
| Discovery | Search, filtering and results |
| Replay | Slideshow, pause, controls and completion |
| Privacy | Hidden memories, discreet mode and lock |
| Recovery | Backup, restore and conflict resolution |
| Settings | Preferences, appearance and data management |
| Support | Help and optional check-in |

**Deliverable:** A complete collection of high-fidelity screens connected through working interactions.

## 12.7 — Responsive design

Design deliberately for different devices.

- Small and large mobile phones
- Tablets
- Laptops
- Large desktop displays
- Touch interactions
- Keyboard navigation
- Landscape orientation
- Long text and unusual content
- Different image orientations

**Deliverable:** Responsive layouts designed for each device category.

## 12.8 — Motion and microinteractions

Determine how the product behaves during interaction.

- Saving a memory
- Opening and closing memories
- Adding to Favorites
- Switching spaces
- Searching and filtering
- Starting, pausing and exiting Replay
- Image transitions
- Undo and recovery
- Reduced-motion support

Every animation should serve a purpose and respect the user's emotional state.

**Deliverable:** A coherent motion system with working examples.

## 12.9 — UX writing and emotional sensitivity

Review every piece of user-facing language.

| Situation | Proposed copy |
|---|---|
| Empty collection | “What would you like to keep?” |
| Successful save | “Kept in your memories.” |
| Search failure | “No moments found. Try another word or date.” |
| Failed save | “Your draft is still here. Try saving again.” |
| Replay completion | “Back to your memories” |

We'll eliminate unnecessary instructions, motivational clichés, judgmental language and pressure to engage.

**Deliverable:** A consistent product voice and complete microcopy guide.

## 12.10 — Final design audit

Critically review the entire design using our installed skills.

| Skill | Responsibility |
|---|---|
| `impeccable` | Overall design quality and refinement |
| `design-taste-frontend` | Visual quality and distinctiveness |
| `ui-ux-pro-max` | UX patterns and accessibility |
| `hallmark` | Visual identity and originality |
| `unslop` | Remove generic AI-generated design patterns |
| `21st-ui-reference` | Real-world design references |
| `21st-ui-explore` | Alternative visual directions |
| `google-fonts` | Typography selection |
| `plan-design-review` | Critical product design review |
| `ponytail` | Simplicity and unnecessary complexity |

**Deliverable:** A final design recommendation, documented audit, remaining risks and implementation-ready specifications.

---

## The questions we'll continuously ask

- Would someone genuinely want to open this product?
- Would they trust it with something deeply personal?
- Does it feel relevant to their life?
- Does it make saving something effortless?
- Can they find something when they genuinely need it?
- Does the interface respect difficult emotional moments?
- Is there anything unnecessary?
- Would someone choose this over their existing solution?
- Does it feel distinctive enough to remember?

## What you'll receive at the end of Step 12

1. Visual research and inspiration board.
2. Brand identity and art direction.
3. Three interactive high-fidelity concepts.
4. Critical comparison and recommendation.
5. Complete design system.
6. High-fidelity screen designs.
7. Responsive layouts.
8. Motion and interaction system.
9. UX writing guide.
10. Final design audit.

**My recommendation is to spend the most design effort on 12.1 through 12.4.** Choosing the right creative direction will influence every subsequent screen and interaction.

We'll continue updating the Discovery Log, Blueprint and Product Map throughout this process, keeping production application code untouched until the implementation phase.

---

**92 / You**

So what we got in the step 11, we got a certain design, right? That is the final design. Is it the final design? And is it how it looks?

---

**93 / Codex**

**No, the Step 11 design is not the final visual design.**

What you're seeing in `WIREFRAMES.html` is an interactive wireframe that demonstrates how the product should work. It incorporates some preliminary visual decisions from Step 10.

| Design aspect | Current status |
|---|---|
| Product functionality | Defined |
| User journeys | Defined |
| Information hierarchy | Defined |
| Screen structure | Proposed |
| Navigation | Proposed |
| Interaction flows | Proposed |
| Layout | Preliminary |
| Colors | Preliminary |
| Typography | Preliminary |
| Visual identity | Yet to be finalized |
| Animations | Yet to be finalized |
| Overall aesthetic | Yet to be finalized |
| Production-quality UI | Step 12 |

### How much can change in Step 12?

**Almost everything visually.**

We can reconsider the entire visual presentation, including:

- Home layout and composition
- Navigation structure and placement
- Memory cards and image presentation
- Typography and colors
- Spacing and visual hierarchy
- Icons and illustrations
- Backgrounds and textures
- Slideshow experience
- Overall brand personality

We will preserve the research-backed product requirements and customer needs while exploring significantly different visual directions.

### My assessment of the current Step 11 design

The current design is functional enough to demonstrate our proposed user journeys. Visually, I would still improve its distinctiveness, emotional warmth, photography, composition and premium feel.

**I would not recommend shipping the current wireframe as the final product.**

Step 12 is where we explore, challenge and finalize what The Evidence should look like. We won't treat the current wireframe as a creative constraint.

---

**94 / You**

So, how will the final product look? Do you have an idea? If you have an idea, can you tell me how does it look? Like describe how does the homepage looks, the main page.

---

**95 / Codex**

Yes. I have a fairly strong idea of how I would like **The Evidence** to look, based on everything we've learned so far. Although I would still challenge this direction during Step 12.

## 1. The overall feeling

Imagine opening something that feels like a beautifully designed personal archive, a private photo album and a thoughtfully curated digital journal.

I want someone opening The Evidence to feel:

- **This is mine.**
- **These are the things that matter to me.**
- **I can come here whenever I want.**
- **I trust this place.**

Visually, I imagine the editorial quality of Kinfolk, the interaction simplicity of Apple Photos, the personal warmth of Day One and the precision of Linear.

The product should feel sophisticated, intimate, timeless and human.

---

## 2. How I imagine the homepage

Imagine opening The Evidence on your laptop.

The background is a warm, almost-white ivory. The typography is beautiful and understated. The interface has generous breathing room, with your actual memories providing most of the color and personality.

### The desktop layout

```text
┌──────────────────────────────────────────────────────────────────────┐
│                                                                      │
│  ◩ The Evidence             ⌕ Search your memories…        + Keep   │
│                                                                      │
├─────────────────┬────────────────────────────────────────────────────┤
│                 │                                                    │
│                 │  All Memories                                      │
│  All Memories   │  124 moments                                       │
│  Favorites      │                                                    │
│                 │  [ Filter ]  [ Newest first ]     ▷ Replay    ▦ ☷  │
│  SPACES         │                                                    │
│                 │  ┌──────────────┐ ┌──────────────┐ ┌────────────┐  │
│  ♡ Kind Words   │  │              │ │              │ │            │  │
│  ◎ My People    │  │  Photograph  │ │ “I'm really  │ │ Photograph │  │
│  ☼ Little       │  │              │ │  proud of    │ │            │  │
│    Moments      │  │              │ │  you.”       │ │            │  │
│  ✧ My Wins      │  │              │ │              │ │            │  │
│                 │  │ Sunday at    │ │ A message    │ │ Our first  │  │
│  + New space    │  │ the beach    │ │ from Dad     │ │ apartment  │  │
│                 │  │ June 12      │ │ June 10      │ │ June 8     │  │
│                 │  └──────────────┘ └──────────────┘ └────────────┘  │
│                 │                                                    │
│                 │  ┌──────────────┐ ┌──────────────┐ ┌────────────┐  │
│                 │  │ Handwritten  │ │  Photograph  │ │ Screenshot │  │
│                 │  │    note      │ │              │ │            │  │
│                 │                                                    │
│  Settings       │                                                    │
│  Help           │                                                    │
└─────────────────┴────────────────────────────────────────────────────┘
```

This is a conceptual structure. The actual visual execution would be considerably more refined.

---

## 3. The top navigation

A clean, understated horizontal header containing three primary elements.

**Left — The Evidence**

A distinctive, beautifully typeset wordmark with a small recognizable brand symbol.

**Center — Search**

A spacious, subtly bordered search field.

> Search your memories…

Someone should immediately understand that they can find something here.

**Right — + Keep**

A dark, warm charcoal button with a small plus icon.

The main action should always be accessible, regardless of where the user is in the collection.

---

## 4. The left sidebar

A slim, quiet sidebar, approximately 220–240 pixels wide.

### Library

- All Memories
- Favorites

### Spaces

- ♡ Kind Words
- ◎ My People
- ☼ Little Moments
- ✧ My Wins
- ＋ Create a space

Users only see the spaces they choose to activate or create.

Each space has a beautifully crafted icon and a subtle accent color.

The selected space has a soft, tinted background with a clear active indicator.

Settings and Help sit at the bottom.

I would avoid unnecessary badges, progress bars, statistics and numerical counts everywhere.

---

## 5. The main content area

**This is where I want the product to feel exceptional.**

A large, elegant serif heading.

# All Memories

*124 moments*

Below it, a minimal toolbar containing filters, sorting, Replay and view controls.

Then the memories themselves.

I envision a carefully composed three-column gallery on desktop, with different visual treatments depending on the type of memory.

### A. Photography memories

Beautiful, generous photographs with slightly rounded corners and minimal framing.

Imagine a candid photograph of two friends laughing in a small café, captured on a film camera.

Below it:

**That Sunday in Lisbon**  
June 12, 2026 · My People

A small favorite icon appears in the corner.

### B. Text memories

A beautifully typeset piece of text on a subtly tinted paper-like background.

> “I hope you know how much of a difference you made in my life.”

**A message from Sarah**  
June 10, 2026 · Kind Words

These should feel like personal letters someone decided to preserve.

### C. Screenshot memories

A clean presentation of the original screenshot with enough context to recognize it.

Someone might save a message from their mother or an encouraging email from a colleague.

The design should preserve the authenticity of the original.

### D. Handwritten memories

A photograph of a handwritten birthday card, a small drawing, a letter or a sticky note.

Subtle framing, natural proportions and preserved details.

### E. Everyday moments

A photograph of morning sunlight entering an apartment, a first homemade meal or a dog sleeping on the sofa.

These should receive the same visual importance as a professional achievement.

**The product should make ordinary moments feel worth keeping without explicitly telling people how to feel about them.**

---

## 6. The visual design system

My initial direction would be:

| Element | Proposed treatment |
|---|---|
| Background | Warm ivory `#FAF8F2` |
| Sidebar | Slightly deeper warm neutral |
| Primary text | Charcoal `#282720` |
| Secondary text | Warm gray |
| Accent | Muted terracotta |
| Headings | Elegant editorial serif |
| Body | Highly readable humanist sans-serif |
| Cards | Minimal borders, natural imagery |
| Corners | Soft 8–12px radius |
| Shadows | Extremely subtle |
| Icons | Thin, consistent, custom-feeling |
| Spacing | Generous and intentional |
| Motion | Gentle and responsive |

I would also explore muted olive, dusty blue, soft clay and faded lavender as secondary space accents.

The strongest colors should come from the user's own photographs.

---

## 7. What happens when someone clicks a memory?

The background gently recedes.

The selected memory opens into a focused reading experience.

Imagine a large photograph on the left, with the associated note, date, person and context on the right.

```text
┌──────────────────────────────────────────────────────────────┐
│                                                        ×     │
│                                                              │
│  ┌──────────────────────────────┐    June 12, 2026            │
│  │                              │                            │
│  │                              │    That Sunday in Lisbon   │
│  │                              │                            │
│  │      Original photograph     │    We spent three hours    │
│  │                              │    talking about things    │
│  │                              │    we hadn't spoken       │
│  │                              │    about in years.         │
│  │                              │                            │
│  └──────────────────────────────┘    ♡ My People             │
│                                                              │
│                                      ☆ Favorite    •••       │
└──────────────────────────────────────────────────────────────┘
```

No competing recommendations. No distracting related content. Just that particular memory.

---

## 8. How Replay should look

I believe **Replay could become the signature experience of The Evidence.**

When someone chooses Replay, the interface transitions into an immersive, cinematic viewing experience.

- A warm, deep charcoal background.
- The photograph displayed generously.
- Beautifully composed typography for text memories.
- Gentle transitions between moments.
- A subtle playback indicator.
- Always-accessible pause, previous, next and exit controls.
- An option to read longer memories in full.
- No automatic music.

Imagine sitting down after a long day, opening a collection of memories and quietly revisiting them at your own pace.

It should feel personal and unhurried.

---

## 9. How mobile should look

On mobile, I would simplify the navigation.

```text
┌──────────────────────────────┐
│  The Evidence            ⌕   │
│                              │
│  All Memories                │
│  124 moments                 │
│                              │
│  Filters          ▷ Replay   │
│                              │
│  ┌───────────┐ ┌──────────┐  │
│  │           │ │          │  │
│  │   Photo   │ │  Quote   │  │
│  │           │ │          │  │
│  └───────────┘ └──────────┘  │
│  Sunday      │ From Dad      │
│                              │
│  ┌───────────┐ ┌──────────┐  │
│  │           │ │          │  │
│  │   Note    │ │  Photo   │  │
│  │           │ │          │  │
│  └───────────┘ └──────────┘  │
│                              │
│                              │
│  Home    Spaces    ＋   More │
└──────────────────────────────┘
```

A comfortable, thumb-friendly experience with a two-column gallery, quick capture and an optional list view for people who prefer reading.

---

## 10. What I absolutely do not want it to look like

- A SaaS analytics dashboard.
- A productivity tracker.
- A motivational application.
- A mental health assessment tool.
- A generic AI-generated website.
- A social media feed.
- An overly decorative digital scrapbook.
- A collection of identical white cards with unnecessary shadows.
- A page covered in gradients, emojis and inspirational quotes.

---

## 11. One direction I want to challenge from Step 10

Previously, I recommended the **Dated Index** as the primary layout.

After considering the overall emotional experience, I think we should seriously explore a **gallery-first experience with an optional chronological list view**, alongside that original recommendation.

| Dated Index | Memory Gallery |
|---|---|
| Excellent for finding specific memories | Excellent for visually rediscovering memories |
| Strong for text-heavy collections | Strong for photography-heavy collections |
| Structured and predictable | Emotionally expressive |
| Efficient scanning | Encourages exploration |

We should evaluate both using identical content during Step 12 before deciding which deserves to be the default.

---

## My creative vision in one sentence

**The Evidence should feel like a beautifully designed private museum of your own life, where the things that matter to you are preserved, accessible and entirely yours.**

And importantly, the website itself should have enough visual restraint that, after someone fills it with their own memories, it begins to feel uniquely theirs.

---

**96 / You**

So you believe that after step 12, we'll be having a greater advantage in the design and things. And not everything that we save in the evidence will be with the image, right? So we need to, should resonate things with the posts which have image and no image. So they should not feel like odd. Got it?

---

**97 / Codex**

Exactly. And I think this is one of the most important design challenges for The Evidence.

**A memory without an image should feel just as valuable, beautiful and complete as a memory with an image.**

We should make this a fundamental design principle for Step 12.

## 1. What people might actually save

We need to design for a much broader range of content.

| Memory type | Example |
|---|---|
| Short text | “I'm proud of you.” |
| Long text | A personal reflection about moving to another country |
| Personal achievement | “Today, I finally spoke up in the meeting.” |
| Conversation | Something a friend said during a phone call |
| Screenshot | A meaningful WhatsApp message |
| Photograph | A picture of a family gathering |
| Handwritten note | A birthday card from a parent |
| Image and text | A photograph with a personal story |
| Email | Appreciation from a colleague |
| Ordinary moment | “Dad called today just to ask if I had eaten.” |

Some users might have 90% text memories. Others might have 90% photographs. Some might have a balanced collection. We don't know the actual distribution yet.

The product must look intentional in all three scenarios.

## 2. How text-only memories could look

Instead of treating them as cards with missing photographs, we should give them their own visual identity.

### Short text

```text
┌─────────────────────────────────┐
│                                 │
│                                 │
│   “I'm so glad you're           │
│    part of my life.”            │
│                                 │
│                                 │
│   A message from Mum            │
│   12 June 2026                  │
│                                 │
└─────────────────────────────────┘
```

Large, beautifully composed typography with generous whitespace and a subtle paper-like background.

### Personal accomplishment

```text
┌─────────────────────────────────┐
│                                 │
│   I did it.                     │
│                                 │
│   Today I presented my work     │
│   in front of 40 people.        │
│   Six months ago, I couldn't    │
│   even introduce myself.        │
│                                 │
│   10 June 2026 · My Wins        │
│                                 │
└─────────────────────────────────┘
```

### Longer personal reflection

```text
┌─────────────────────────────────┐
│                                 │
│   The first night in London     │
│                                 │
│   I remember sitting on the     │
│   floor of my empty apartment   │
│   eating takeaway, wondering    │
│   whether I had made the right  │
│   decision. And then Mum        │
│   called…                       │
│                                 │
│   8 June 2026 · Little Moments   │
│                                 │
└─────────────────────────────────┘
```

Each type receives an appropriate typographic treatment depending on the content length and structure.

## 3. How image and text posts should coexist

Imagine a mixed collection.

```text
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│                 │ │                 │ │                 │
│   Photograph    │ │  “You made my   │ │   Handwritten   │
│                 │ │   day better.”  │ │      note       │
│                 │ │                 │ │                 │
│ Sunday morning  │ │ From Sarah      │ │ Birthday card   │
│ June 12         │ │ June 11         │ │ June 10         │
└─────────────────┘ └─────────────────┘ └─────────────────┘

┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│                 │ │                 │ │                 │
│ My first home   │ │   Photograph    │ │ Today I finally │
│                 │ │                 │ │ asked for help. │
│ I still can't   │ │                 │ │                 │
│ believe it...   │ │                 │ │                 │
│                 │ │                 │ │                 │
│ June 9          │ │ Lisbon trip     │ │ June 8          │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

The consistency should come from shared design rules.

- Consistent spacing and alignment.
- Consistent date and metadata placement.
- Consistent corner treatments.
- Consistent interaction behavior.
- Consistent typography hierarchy.
- Subtle, coordinated background variations.
- Equal visual importance.

The content itself provides the variety.

## 4. Should every text post have a different background?

I would explore subtle variations within a controlled palette.

| Background | Color |
|---|---|
| Warm ivory | `#FAF8F2` |
| Soft parchment | `#F3EEE4` |
| Muted sage | `#E9EDE5` |
| Dusty blue | `#E7EDF2` |
| Pale clay | `#F2E6DF` |
| Soft lavender | `#EDE9F1` |

However, I wouldn't automatically associate these colors with a person's emotions. We shouldn't interpret someone's feelings based on what they write.

We should also explore a completely neutral treatment. Too many variations could make the collection feel like a collection of sticky notes.

## 5. What we should deliberately avoid

- Empty image placeholders.
- Automatically generated AI images for personal memories.
- Random decorative illustrations.
- Mandatory titles.
- Mandatory image uploads.
- Enlarging every short sentence into an inspirational quote.
- Making every text post look identical.
- Treating photographs as more important than written memories.
- Artificially assigning emotional meaning to content.

## 6. A critical principle for Replay

This applies equally to the slideshow.

When somebody saves only text, Replay should still be a beautiful experience.

| Content | Replay treatment |
|---|---|
| Short sentence | Large, expressive typography |
| Long paragraph | Comfortable reading composition with manual control |
| Photograph | Immersive, natural image presentation |
| Screenshot | Legible original with zoom support |
| Image and text | Balanced composition with both visible |
| Personal letter | Editorial reading experience |
| Several photographs | One grouped moment with controlled navigation |

A message from someone's father could be more meaningful than a photograph from a vacation. The design should respect that.

## 7. An additional requirement for Step 12

I want to introduce a **content diversity stress test** for every proposed design.

| Test scenario | What we evaluate |
|---|---|
| 100% text | Does the product still look beautiful and complete? |
| 100% images | Does it feel immersive and organized? |
| 80% text, 20% images | Does it become repetitive? |
| 20% text, 80% images | Do text memories disappear visually? |
| 50% mixed | Does everything feel cohesive? |
| Only short sentences | Does it feel like a quote generator? |
| Only long paragraphs | Is it comfortable to browse? |
| No titles | Does the layout still work? |
| Only screenshots | Is the content recognizable and legible? |
| One saved memory | Does the product feel complete without much content? |
| Thousands of memories | Does the experience remain manageable? |

We'll apply these tests to desktop, mobile, light mode, dark mode and Replay.

## 8. Will Step 12 significantly improve the design?

**Yes, provided we execute it properly.**

Step 11 established how the product works. Step 12 is where we explore how beautifully that functionality can be expressed, challenge our assumptions and make the product visually distinctive.

I don't want us to settle for a design simply because it is clean and functional. I want the product to have character, emotional intelligence and a strong visual identity.

**One of our most important design principles going forward will be that the perceived importance of a memory should never depend on its media format.**

---

**98 / You**

So I wanted to go through the step 12 completely, finish it completely. As said, we will be exploring multiple options on the internet, from Pinterest to Twitter to Reddit and all others, like taking the best that we want from each of them, and something that we can use in the evidence, right? So yeah, not just these three things, Reddit, you know, these three things. Explore what we have said in the above chat, all of those things, and complete the step 12. Don't give me any interactive website, just complete the step 12. Don't code anything. Just do your research, if needed, write the document, but update the document, but don't do any web designs or something like that. At least don't show me, okay? Yeah.

---

**99 / Codex**

I’ll complete Step 12 as research and written design decisions only. I’ll review the existing project notes, look across the products and communities we discussed, and document how each direction handles text, images, and mixed collections. I won’t create screens, write code, or change the app.

---

**100 / Codex**

I’m using the `research-synthesis` skill to separate product documentation, public anecdotes, and design inspiration. That distinction matters here because a beautiful photo gallery tells us very little about how well someone can find a sentence they saved months ago.

---

**101 / Codex**

The most useful finding so far came from [Day One’s forum](https://forums.dayoneapp.com/forums/topic/the-new-entry-previews-are-unfortunately-really-bad-ideas-on-how-to-fix/) and [Reddit](https://www.reddit.com/r/dayoneapp/comments/15az3n5). People described losing the words or photo details they used to recognize an entry. I’ll judge each direction by which clues survive, including when a memory has no title or image.

---

**102 / Codex**

I’ve compared the three directions. I’d keep the chronological Personal Archive as the starting point, with two changes to Step 11. Text entries should use the space taken by the decorative quote tile, and photos should retain a recognizable preview on phones. The gallery remains worth comparing for people who remember an image but no words.

---

**103 / Codex**

All ten sections are drafted, including the eleven content cases and the language for failed saves, privacy, and recovery. I’ll now check the references and update the project documents. The 264 combinations are a future test plan, separate from the checks already run on Step 11.

</details>

## Step 13 · Option A strategy review

17 December 2026 · [Full assessment, walkthroughs and research kit](STEP-13.md)

**Decision for now.** Proceed with problem interviews and fictional comparisons only. Test the cost of keeping an extra copy against the same person's original method and one deliberately curated note or album. Count an intentional exit after finding one original as a possible success. Give Replay a separate voluntary test.

**What changed.** The strategy review identified a protection gap between saving and hiding. The current resting control refers to slideshow exclusion. Pilot hiding must cover ordinary browsing, search suggestions and other previews before a protected record ever appears. Selected-start playback and recovery also need verification before real content. These are desk findings, with zero new participants or runtime trials. The app was unchanged.

**Methods.** Office Hours demand questions, Assumption Mapping, Jobs to Be Done, Five Whys, Strategyzer value mapping and experiment cards, Ponytail scope reduction, Product Review and a draft Preflight. The proposed checkpoint is 7 January 2027. No outreach, scheduled study or implementation commitment.

<details>
<summary>Step 12 outcome and Step 13 Option A conversation</summary>

**104 / Codex**

# Step 12 — Completed ✅

I've completed all ten substeps of Step 12 as a research and design strategy exercise, following your revised instructions.

**No code was written. No website, mockups or interactive prototypes were created.** The existing application remains unchanged.

## 1. Research conducted

I explored the following sources and documented what we should adopt, reconsider and avoid.

| Category | Sources |
|---|---|
| Social platforms | Pinterest, Reddit, Twitter/X |
| Journaling | Day One, Apple Journal |
| Personal collections | Are.na, Cosmos, Raindrop |
| Memories and photography | Apple Photos, 1 Second Everyday |
| Editorial design | Kinfolk, Letterboxd |
| Interaction quality | Linear, Headspace |
| Design inspiration | Awwwards, Godly, Siteinspire, Mobbin, Dribbble, 21st.dev |
| Academic research | Personal information retrieval, digital mementos, unwanted emotional resurfacing |
| Accessibility | W3C and WCAG 2.2 |

Direct X feed access was unavailable, so I used its official product documentation and announcement alongside relevant public discussions.

## 2. All substeps completed

| Step | Research and specification | Status |
|---|---|---|
| 12.1 | Art direction and visual research | ✅ |
| 12.2 | Brand identity and personality | ✅ |
| 12.3 | Three distinct conceptual directions | ✅ |
| 12.4 | Critical comparison and recommendation | ✅ |
| 12.5 | Design system specifications | ✅ |
| 12.6 | Screen-by-screen design decisions | ✅ |
| 12.7 | Responsive behavior and content diversity | ✅ |
| 12.8 | Motion and microinteractions | ✅ |
| 12.9 | UX writing and emotional sensitivity | ✅ |
| 12.10 | Strategic design audit and remaining risks | ✅ |

## 3. The most important findings

### A. Text-only memories deserve equal importance

This is now a fundamental product principle.

Every memory should receive equal consideration regardless of whether it contains a photograph, screenshot, single sentence, handwritten letter or long reflection.

### B. Recognition matters more than decoration

Discussions on [Reddit](https://www.reddit.com/r/dayoneapp/comments/15az3n5) and [Day One's forums](https://forums.dayoneapp.com/forums/topic/the-new-entry-previews-are-unfortunately-really-bad-ideas-on-how-to-fix/) revealed how presentation changes could make familiar entries harder to recognize.

We should preserve the specific details that help someone remember why they saved something.

### C. People need control over resurfacing

Research involving [19 interviews about unwanted digital reminders](https://www.cuidentitylab.com/assets/bibliography/pdf/Pinter2019-upsetcon.pdf) reinforces the importance of separating three decisions.

- What someone wants to preserve.
- What someone wants to revisit.
- What someone is comfortable seeing unexpectedly.

### D. We should reconsider automatic playback for longer memories

A photograph, handwritten letter and lengthy personal reflection require different amounts of attention.

I've documented a recommendation to explore manual progression for reading-intensive memories.

## 4. Comparison of the three directions

Using our previously agreed weighted criteria, the preliminary assessment produced these results.

| Direction | Heuristic score |
|---|---:|
| **A — Personal Archive** | **90/100** |
| B — Memory Gallery | 76/100 |
| C — Quiet Sanctuary | 75/100 |

My recommendation is to proceed with the **Personal Archive** direction while incorporating the visual recognition strengths of the Memory Gallery and the privacy principles of the Quiet Sanctuary.

These are research-informed judgments. Actual visual quality and customer preference still require validation.

## 5. Content diversity assessment

All eleven previously discussed scenarios have been evaluated conceptually, including entirely text-based collections, entirely photographic collections, mixed content, untitled memories, screenshots and collections containing thousands of entries.

I've also documented **264 future test combinations** covering the three directions, content distributions, device categories, themes and viewing experiences. These tests have not yet been executed.

## 6. Documentation updated

- **[Complete Step 12 research and design decisions](docs/STEP-12.md)**
- [Discovery Log and conversation history](docs/DISCOVERY-LOG.md)
- [Blueprint](docs/BLUEPRINT.md)
- [Product Map](docs/PRODUCT-MAP.md)
- [Product Requirements Document](docs/PRD.md)
- [Design Philosophy](DESIGN-RESEARCH.md)
- [Step 11 specifications](docs/STEP-11.md)

---

## Current progress

**12 of 18 proposed steps completed — 67% by step count.**

Step 12's research and written specifications are complete. The final visual execution remains open, as requested.

The next planned step is **Step 13 — Prototype and Usability Validation**. We haven't started it yet.

---

**105 / You**

So what's the next step?

---

**106 / Codex**

# Step 13 — Prototype and Usability Validation

We've completed the research, product strategy, customer psychology, requirements, UX architecture and design direction.

Step 13 is about challenging everything we've decided before committing to production development.

One important distinction is that we intentionally skipped visual execution in Step 12. Consequently, we have two ways to proceed.

## Option A — Validate the product strategy first (Recommended)

Continue without coding or creating interfaces.

| Step | Activity |
|---|---|
| **13.1** | Identify our riskiest product assumptions |
| **13.2** | Reassess whether customers genuinely need this product |
| **13.3** | Evaluate alternatives and switching behavior |
| **13.4** | Conduct persona-based usability walkthroughs |
| **13.5** | Evaluate emotional and psychological friction |
| **13.6** | Challenge every feature and remove unnecessary complexity |
| **13.7** | Validate text-only, image-only and mixed-content experiences conceptually |
| **13.8** | Identify failure scenarios, privacy risks and trust issues |
| **13.9** | Prepare real customer usability testing |
| **13.10** | Final product readiness assessment |

## Option B — Visual execution and prototype validation

Create the actual high-fidelity design concepts, compare them and validate the experience through interactive prototypes.

This would involve design and coding.

## My recommendation

I'd complete **Option A first**, particularly using the following skills and frameworks:

- **GStack Office Hours** — Challenge fundamental assumptions.
- **Assumption Mapping** — Identify the greatest uncertainties.
- **Product Review** — Critically evaluate the entire product.
- **Ponytail** — Eliminate unnecessary complexity.
- **Jobs to Be Done** — Reassess customer motivations.
- **Five Whys** — Investigate underlying customer needs.
- **Strategyzer** — Structure value proposition and validation experiments.
- **Preflight** — Identify blind spots before implementation.

The central question I want us to answer is:

**Why would someone deliberately open The Evidence, save something meaningful and return to it later when they already have Apple Photos, Google Photos, Notes, WhatsApp and their camera roll?**

If we cannot establish a compelling answer, even exceptional design will struggle to create lasting value.

Once we finish this assessment, we can proceed to visual execution with considerably greater confidence.

---

**107 / You**

Yeah. So I want you to complete the step 13. Go with option A, particularly using the following skills and frameworks that you have mentioned. Okay? Make sure you keep an open-minded, open mind, and find the mistakes, find the gaps. Think in breadth-wise and also in depth-wise. What we are building is very private, very central to core to the human emotions. So try to figure out what we are doing, and yeah, challenge it, break it down, and see what happens.

---

**108 / Codex**

I’ll work through all ten parts of Step 13 as a written assessment. I’ll use gstack Office Hours, Assumption Mapping, Product Review, Ponytail, Jobs to Be Done, Five Whys, Strategyzer, and Preflight to challenge the case for building The Evidence, including where saving another copy could hurt someone. I’ll leave the app and prototypes unchanged.

---

**109 / Codex**

I found two ways the current app could surprise someone. Search suggestions can draw from hidden records, and starting Replay from one chosen item changes the protection for the rest of the queue. I’ll document those as release blockers and keep them separate from the question of whether people want the product.

---

**110 / Codex**

I found an important distinction in the app’s wording. The current control says “Hide from slideshows,” while the proposed pilot promises broader concealment. I’ll distinguish those two meanings in the review. I’ll also flag a gap in the proposed save flow: someone needs to be able to protect a sensitive item before its first preview appears.

---

**111 / Codex**

The test plan now includes a cheaper alternative that could change the decision: one curated note or album in a tool people already use. I’ll count the effort of saving as well as finding, and separate prompted tasks from voluntary returns. If the familiar tool performs just as well, that weakens the case for a standalone product.

</details>

## Step 13B · Customer prototype

17 December 2026 · [Open the prototype](THE-EVIDENCE.html) · [Product definition and handoff](STEP-13B.md)

The user requested a complete web prototype before engineering. The standalone file combines the three directions into one customer experience with a welcome, chronological archive, gallery and concealed browsing. Practice and example entries live in separate temporary collections. No production code or customer data changed.

Browser checks covered 17 transitions or states at 320, 390, 768, 1024 and 1440 CSS pixels. A focus-return error surfaced during testing and was corrected. The repeat pass found no horizontal overflow or console errors. Other checks included a titleless note, hidden search exclusion, single-result reading, filtered Replay, full note and return, practice conflict review, deletion and undo, simulated failure and retry, and a repeated restore. These checks do not establish real device behavior or actual customer preference.

<details>
<summary>Step 13 outcome and Step 13B conversation</summary>

**112 / Codex**

# Step 13 — Completed

I've completed all ten substeps of Option A, challenging The Evidence from product, behavioral, psychological, competitive and privacy perspectives.

**My conclusion is that The Evidence has a promising underlying human need, but we haven't yet established that it deserves to exist as a separate product.**

That's an important distinction. This assessment has changed some of my earlier recommendations.

## 1. All ten substeps

| Step | Assessment | Status |
|---|---|---|
| 13.1 | Riskiest product assumptions | ✅ |
| 13.2 | Customer demand and underlying motivations | ✅ |
| 13.3 | Competition and switching behavior | ✅ |
| 13.4 | Persona-based walkthroughs | ✅ |
| 13.5 | Emotional and psychological friction | ✅ |
| 13.6 | Feature prioritization and simplification | ✅ |
| 13.7 | Mixed-content experience assessment | ✅ |
| 13.8 | Failure scenarios, privacy and trust | ✅ |
| 13.9 | Customer research and testing preparation | ✅ |
| 13.10 | Product readiness and preflight assessment | ✅ |

I applied the requested Office Hours, Assumption Mapping, Product Review, Ponytail, Jobs to Be Done, Five Whys, Strategyzer and Preflight frameworks.

## 2. The biggest discoveries

### Finding 1 — Our biggest competitor might be a single folder

Imagine someone creates a folder called *Things I want to remember* in Apple Notes or their photo library.

They save screenshots, messages, photographs and personal thoughts there.

**Why would they need The Evidence?**

We need to demonstrate that our experience provides enough additional value to justify another application, another saving habit and another place to protect private information.

This is our most important commercial uncertainty.

### Finding 2 — We might be solving the wrong half of the problem

People already have numerous ways to save something.

The more interesting opportunity is what happens months or years later.

- They remember the feeling but forget the words.
- They remember the person but forget the application.
- They remember the occasion but forget the date.
- They remember that something mattered but cannot find it.

My strongest positioning hypothesis is now:

> **A private place for the few things you want to find again, even when you forget where they came from.**

### Finding 3 — Saving something and wanting to see it again are different decisions

This is particularly important for The Evidence.

Consider somebody preserving a photograph of a deceased parent, a message from a former partner or a memory from a difficult period.

They may simultaneously want to preserve it forever and avoid seeing it unexpectedly.

We need three independent decisions.

| Decision | Customer intention |
|---|---|
| Keep | I want to preserve this. |
| Open once | I want to experience this now. |
| Include in Replay | I'm comfortable encountering this in a future sequence. |

The product must respect all three independently.

### Finding 4 — Replay might be less important than we think

I previously considered Replay a potential signature feature. I still believe it could become one.

However, someone might open The Evidence, find a message from their father, read it, close the application and call him.

That is a completely successful experience.

We should keep Replay available while testing whether customers voluntarily choose it over manual browsing.

### Finding 5 — Our product name deserves scrutiny

**The Evidence** is distinctive, but it could also evoke associations with:

- Legal evidence.
- Documentation and proof.
- Surveillance.
- Having to prove one's worth.
- Collecting reasons to justify something.

These associations may conflict with a warm, personal memory collection.

I'm not recommending a name change yet. I'm recommending that we test the name independently before committing to the brand identity.

### Finding 6 — An empty collection can have an unintended emotional effect

Imagine someone opens the application and sees:

- Kind Words — 0
- My People — 0
- My Wins — 0
- Little Moments — 0

For somebody experiencing loneliness or disappointment, this could feel like an assessment of their life.

This reinforces our earlier decision to make spaces optional, avoid empty quotas and remove unnecessary progress indicators.

## 3. Critical privacy gaps discovered in the existing code

I also examined the current implementation against the proposed product requirements.

| Finding | Severity |
|---|---|
| Search suggestions can include records excluded from ordinary browsing | Critical |
| Starting Replay from a chosen item can weaken protection for subsequent items | Critical |
| New memories lack a complete pre-save protection path | Critical |
| Backup restoration can skip existing records with conflicting visibility settings | Critical |
| Missing original media can complicate backup reliability | Critical |
| Interrupted media saves require recovery verification | Critical |
| Search results and Replay filtering can disagree | High |
| Browser-local storage may conflict with cross-device expectations | High |

These are findings from source inspection and requirements analysis. They have not been reproduced as live customer incidents.

**I would hold any pilot involving genuinely private customer memories until these issues are resolved and verified.**

## 4. What we should keep, challenge and defer

| Keep as essential | Validate further | Defer |
|---|---|---|
| Quick saving | Replay prominence | AI emotional interpretation |
| Text and images | Four starter spaces | Nested spaces |
| Search and retrieval | Gallery view | Generated memory covers |
| Optional organization | Mood-based experiences | Engagement streaks |
| Direct reading | Customization | Automatic recommendations |
| Privacy controls | Cross-device requirements | Advanced visual preferences |
| Backup and recovery | Product name | Unnecessary configuration |

These are recommendations. No existing features have been removed.

## 5. How we will determine whether this product deserves to exist

I've prepared actual research questions, participant screening criteria, comparison tasks, experiment cards and decision thresholds.

| Experiment | Proposed decision criterion |
|---|---|
| Problem discovery | At least 3 of 12 describe two distinct costly retrieval attempts |
| Retrieval advantage | At least 4 of 6 find the intended memory with less combined saving and retrieval effort |
| Replay comprehension | At least 5 of 6 predict and control the sequence |
| Voluntary return | At least 4 of 6 independently return successfully during a 14-day trial |
| Replay value | At least 3 of 6 voluntarily use Replay on two separate days and describe a concrete benefit |
| Privacy and recovery | Zero unexpected restricted displays, silent save failures or unexplained missing originals |

These are proposed small-sample decision rules, not achieved results or estimates of market demand.

## 6. Current readiness assessment

| Area | Assessment |
|---|---|
| Understanding the human problem | Promising |
| Customer psychology | Substantial hypotheses |
| Product positioning | Promising |
| Competitive differentiation | Unproven |
| Feature scope | Defined |
| Design direction | Defined conceptually |
| Privacy readiness | Blocked |
| Customer research preparation | Ready |
| Real customer validation | Pending |
| Production readiness | Not ready |

## 7. Documentation completed

- **[Complete Step 13 — Critical product assessment](docs/STEP-13.md)**
- [Discovery Log and conversation history](docs/DISCOVERY-LOG.md)
- [Product Requirements Document](docs/PRD.md)
- [Blueprint](docs/BLUEPRINT.md)
- [Product Map](docs/PRODUCT-MAP.md)
- [Step 12 research](docs/STEP-12.md)

No application code, designs or interactive prototypes were changed.

---

## My honest assessment

I think the strongest opportunity for The Evidence lies in the intersection of **intentional preservation, meaningful retrieval and personal control**.

But I would be very careful about assuming that people want another place to store their lives.

The Evidence has to earn the responsibility of holding something that somebody considers irreplaceable.

That should influence every decision we make from here onward.

**Step 13 Option A is complete.** Actual customer validation and visual execution remain outstanding before we can confidently commit to the full production build.

---

**113 / You**

What is the next step?

---

**114 / Codex**

# Step 14 — Technical Architecture and Implementation Planning

According to our original 18-step roadmap, Step 14 is next. However, based on what we discovered in Step 13, I recommend inserting an intermediate **Step 13B — Final Product Definition and Visual Execution** before engineering.

We've completed extensive research, but we deliberately postponed the actual visual design.

## Step 13B — Final product definition and design

| Substep | Focus |
|---|---|
| 13B.1 | Consolidate all findings from Steps 1–13 |
| 13B.2 | Resolve conflicting product and design decisions |
| 13B.3 | Finalize the first version's features and scope |
| 13B.4 | Finalize information architecture and navigation |
| 13B.5 | Establish the creative direction |
| 13B.6 | Explore three genuinely different high-fidelity designs |
| 13B.7 | Evaluate and select the strongest design |
| 13B.8 | Finalize the design system and all screen experiences |
| 13B.9 | Conduct a critical design and usability review |
| 13B.10 | Prepare the implementation-ready product specification |

Alternatively, we can proceed directly to technical planning while keeping visual execution pending.

## Remaining roadmap

| Step | Focus | Status |
|---|---|---|
| 1–13 | Discovery, research and product strategy | ✅ Completed as desk research |
| **13B** | **Final product definition and visual execution** | **Recommended next** |
| 14 | Technical architecture and implementation planning | Pending |
| 15 | Production frontend development | Pending |
| 16 | Functional integration, privacy and data reliability | Pending |
| 17 | QA, accessibility, performance and beta testing | Pending |
| 18 | Launch, deployment and customer feedback | Pending |

## My recommendation

Before creating any designs, I would start with **13B.1 through 13B.4** and consolidate everything we've learned into one authoritative product definition.

We've accumulated a considerable amount of research across multiple documents. Some earlier decisions have been challenged by later discoveries.

We need definitive answers to these questions:

- Who exactly are we building for?
- Why would they choose The Evidence?
- What should the product do exceptionally well?
- What should we deliberately exclude?
- What should the homepage contain?
- What are the essential user journeys?
- What deserves the most visual attention?
- How should privacy influence every interaction?

Once those decisions are consolidated, we can approach visual design with a much clearer creative brief and fewer assumptions.

---

**115 / You**

So before getting into any technical things, what I want you to do is go for the 13B, and whatever you have learned till now, from step one till now, as we have grown as a person in learning, right? Right from step one to step 13. So finalize everything, finalize everything, and I want you to prepare me a complete web prototype first. Prepare me a prototype, the design, final design, whatever till now, till step 13, give me the final design, final prototype. And yeah, let's say now, from the understanding we have, now we are going to build a prototype, and now we are onboarding a customer. How should he feel? How should he experience everything, whatever we have learned, build a prototype, and then we will go to the next step of the technical things and everything, okay? First build me a prototype. Prototype with good features and everything, whatever we have learned.

---

**116 / Codex**

I’ll use Step 13B to build a complete customer-facing prototype, starting with the first visit and carrying the experience through saving, finding, protecting, and replaying memories. I’ll keep it separate from the production app and use fictional material so you can explore it safely.

---

**117 / Codex**

I’ll use `impeccable` and `design-taste-frontend` for the visual work. I’m aiming for a first screen that feels personal before anyone has saved a thing, with a clear choice between keeping something and exploring a sample collection.

---

**118 / Codex**

Context loading did not run; I'll read the existing project context directly.

---

**119 / Codex**

I’m building the prototype as a single offline HTML file with bundled fonts and photos. It will keep practice entries in memory until reload, with the example collection separate. That lets you try the experience without treating the prototype as a safe place for personal material.

---

**120 / Codex**

The welcome screen and archive layout are in place. I’m connecting the interactions now, including separate choices for hiding an item and excluding it from Replay. A protected save will give a neutral confirmation without displaying the words or photo.

---

**121 / Codex**

The first working build is ready. I’ll check it at desktop and phone sizes and walk through the customer journeys, including saving a titleless note, searching for “lamp,” opening a hidden item once, and returning from a paused Replay.

---

**122 / Codex**

The core walkthrough passed. I saved a titleless note, confirmed a hidden entry produced zero search results, and found the lamp note as a single result. I also checked the three-moment Replay and a restore conflict. I’ve added a practice failure option so you can see what happens when a save fails and retry with the draft intact.

---

**123 / Codex**

The final browser pass covered 17 states at five widths, from 320 to 1440 pixels, with no horizontal overflow or console errors. I also verified that the simulated failed save retained its draft and that a repeat restore added no duplicates. I’ll finish the handoff notes and leave the prototype on its welcome screen.

</details>

## Step 13B · Home revision

[Revised prototype](HOME.html) · [Interaction notes](STEP-13B.md). The owner preferred the earlier three-column application. Home opens directly and combines a personalized greeting, Surprise me, Moments, a compact composer and small space previews. The sidebar contains four default spaces and supports custom spaces and tag priority. The right rail contains a rotating memory, filters and counts.

After moving the lake entry to Hide, the browser test checked 45 random picks, 45 carousel advances and 39 slides across all populated weeks in the selected year. The entry did not recur. Thirteen transitions at each of five widths showed no horizontal page or dialog overflow. This was a fictional browser check, with no live user or production changes.

<details>
<summary>First prototype outcome and Home revision request</summary>

**124 / Codex**

# Step 13B — Completed

I've built the **first complete, high-fidelity prototype of The Evidence**, incorporating our research and decisions from Steps 1–13.

## [Open The Evidence — Final Web Prototype](docs/THE-EVIDENCE.html)

Open the HTML file in your browser. Everything is bundled into a single offline file.

### What you can experience

| Feature | Status |
|---|---|
| Customer onboarding and welcome experience | ✅ |
| Populated example collection | ✅ |
| Text-only, image-only and mixed memories | ✅ |
| Saving, editing and deleting memories | ✅ |
| Search, filtering and sorting | ✅ |
| Favorites and custom spaces | ✅ |
| Chronological and gallery views | ✅ |
| Immersive Replay slideshow | ✅ |
| Hidden memories and concealed browsing | ✅ |
| Light and dark modes | ✅ |
| Practice backup and recovery | ✅ |
| Responsive desktop and mobile layouts | ✅ |

## How I recommend experiencing it

First, approach it as a new customer.

1. Open the prototype.
2. Select **Explore examples**.
3. Browse the memories and switch between list and gallery views.
4. Search for **lamp**.
5. Open **Our first flat** and experience Replay.
6. Try creating your own fictional memory.
7. Explore privacy controls and dark mode.

I've deliberately designed the experience around warmth, personal ownership, emotional sensitivity and equal importance for written and photographic memories.

## Verification

I completed 85 responsive layout checks across five screen widths, alongside functional walkthroughs. The final browser pass reported no horizontal overflow or console errors.

## Documentation

- [Final prototype decisions and walkthrough](docs/STEP-13B.md)
- [Design direction](DESIGN-RESEARCH.md)
- [Discovery Log](docs/DISCOVERY-LOG.md)
- [Product Requirements](docs/PRD.md)

**Important:** This is the selected customer-facing prototype. Changes reset on reload, and privacy and recovery features are demonstrations. Please use fictional content. The production application remains untouched.

I would like you to experience this yourself before we proceed to Step 14. The most important feedback now is whether opening The Evidence actually feels like entering a place where you would want to keep something personally meaningful.

---

**125 / You**

I'm being brutally honest. I don't like it. I like the evidence which is already present, like the previous version. Basically the version that has all this about me, my people, my life, and on the right side filter, remember this, and all of these things. I want this to look something like this, okay? Not this pale, not what you have given, this pale, nothing in this. Okay, let's do something. What I want is, just a second. For example. So let's do one thing, okay? What I want you to do is what you have given. There should be something called Home, okay? Not Home. There should be something called All Memories. Like it's better to keep Home than All Memories. Go with Home. And in that Home it should contain, see go with the default four spaces, okay? Go with the default four spaces: Kind Words. My People, Little Moments. Not My People, go with People. Little Moments and My Wins. Yeah, what are those? Kind Words, People, Little Moments and My Wins. These are the default spaces and you can add new spaces to it. First thing. The second thing is just below Home, you need to have Favorites. Okay? And how does the Home need to look? is one thing that we need to figure out. That is, so basically it should say, Hey and the name of the person, and see the number. These pieces of proof, like around 10 pieces of... you have nine, like basically just below the line it should say that you have around 296 saved memories till now. And are you happy to, like, check this out? Like, yeah. There are 53, no, 63, or some number, number of proofs or memories that you have saved till now. And do you want to randomly see one? That should be the home page, just like in the top, just below the navigation bar or something. What else? Below the navigation bar. Hey Krishna, 346 pieces of memory that you have saved till now. Do you want to check...? Check something randomly, or do you want to go through it something randomly? And you need to have a button, and suddenly something shows up randomly, like when you click that button. Okay, and that is done with the homepage. And below that you need to have different, different sections, like from kind words, my wins, people, a small set of things. Mainly go with a small set of things. And then on the left side, on the sidebar, as we have three, four pieces. And when we are trying to add... And when we are trying to add, make sure what we are trying to add is looking like a tweet, okay? Not like this big practice collection. No, this is wrong. Make sure take it from Twitter, or LinkedIn, or whatever it is, but it should look like a tweet. All those things should come. And when it is done, what people should get to know is, date should be there, and also time. Date should be there, and also time, and the tag. Everything should have a tag. Even kind words, there will be subsections, right? Many subsections. So let's go with the tags. Tags or names or anything. To go with the tags. And the tags can be anything, like my name, in kind words, like my father gave some kind words, like my... In my wins, these are the tags tagged with college. So these are my wins in the college. So it's basically those type of this, and people can create those tags. Okay, get with the default tags, few default tags like college, family, or strangers, people like stranger, vacation, and many of those things. Like, yeah. It should be very simple, actually, tags, and always have this priority in the tags. Like you can just, in how we do in Notion, like we can just toggle it, like we can take it and we can move it upwards or downwards. In the similar manner you can make it happen in tags. And there is also a thing that we need is as similar to Google, we need to have a reshuffle, not reshuffle. It's a moments. Let's call it memo, memories. Not memories. Let's call it moments. It should be below all memories. Sorry, it should be below home, favorites, and below it moments. So in the home page, when we say, Hey Krishna, we have this number of memories, and do you want to, these memories, do you want to go through any moment? There will be a button called Moments, right? That should be same. And when you open that Moments, you need to find a set of things. One is the filter. There should be moments, like very similar to Google Photos. There will be things, right? A slideshow, where it should be very feels like slideshow, very user friendly, like Apple or Google Photos, very similar to Google Photos. And what it should look like is when you open that, it should have, it should be in a weekly version, got it? There are 52 weeks. So, every week has a Moments slideshow, got it? Every week has a Moments slideshow, combining all the spaces. That should be it in that thing. And what else? On the right side, on the right side of the evidence, on the right side bar, we need to have, we need to have in the top, we need to have a call that, like similar to Apple or this thing. There will be a slideshow of things that we have written, okay? Random slideshows from different different spaces, a small square type that thing. And below that we can have the... Filter option. And you can also have, you can also have the export button. And yeah, not export button. You can also have the number of tweets or the number of things that, number of tweets that you have gone through till now, maybe yeah. And there is particularly one thing that I want you to add. There is this section called hidden. Not hidden, hide. Okay? Because people save a lot of things and sometimes they don't want a few things to show up after a certain period of time. So people can just add them to a... So are you done? So people just add them to the hide and they don't see anything related to hide in those memories shuffle or moments page. Got it? So yeah, build this first, build a prototype for this.

---

**126 / Codex**

I’ll use the earlier app as the visual reference and build a new prototype around your revised Home, three-column layout, quick posts, reorderable tags, and weekly Moments. I’ll keep the previous prototype intact for comparison and check that anything in Hide stays out of every slideshow and random pick.

---

**127 / Codex**

I’ve checked the earlier Home screenshot. I’ll bring back its warm colors, heart wordmark, colored space icons, and right rail, and open directly on “Hey Krishna.” The number will come from the actual sample memories. I’ll give Home a one-click random pick and keep weekly slideshows under Moments.

---

**128 / Codex**

Home now has the four default spaces, short previews, a compact composer, and a rotating “Remember this?” card. I’ve also added tag creation and priority ordering. Moments uses Monday–Sunday weeks, including a 53rd week when the calendar has one. Empty weeks stay available in a collapsed list.

---

**129 / Codex**

The desktop build is running. I spotted two layout issues: “Little Moments” wraps in the sidebar, and the profile area falls below the fold on shorter screens. I’ll tighten the sidebar and check the phone layout, posting flow, and Hide behavior next.

---

**130 / Codex**

I hid the lake memory and checked 45 random picks, 45 right-rail advances, and all 39 remaining weekly slides. It didn’t reappear. The layout also passed the overflow checks at five widths from 320 to 1440 pixels. I’ll record the revised decisions and leave the prototype on Home.

</details>

## Quick saves and product naming ? 18 December 2026

The founder asked for the original space-specific posts, no session counters, random Remember this and immediate capture of Dad?s words without filing. [Revision 3](STEP-13B.md) records the prototype change. The browser check showed the untagged example in Quick saves and the weekly slideshow.

The founder rejected the first naming shortlist and requested a new pass focused on spoken recommendations, easy recall and word of mouth. The Evidence remains the working name.
