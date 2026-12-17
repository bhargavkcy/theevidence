# Indian Wedding Journey — Product Requirements Document

**Version:** 1.0 draft · **Date:** 17 December 2026  
**Stage:** Definition → controlled paid pilot  
**Owner:** Founder / product lead · **Reviewers to assign:** Engineering, design, cultural editors, operations  
**Decision supported:** Build a small, paid web experience; validate demand and delivery before scaling acquisition.  
**Readiness:** Suitable for implementation planning. Customer demand, generation quality, cultural editorial approval, and unit economics remain unvalidated.

> Your love story. An Indian wedding you’ve never imagined.

## 1. Executive summary

Indian Wedding Journey is a mobile-first website for adult couples in the US and Europe who are unfamiliar with Indian wedding traditions. They upload photographs, choose a wedding experience, approve a personalised preview, and purchase an ordered collection of images featuring themselves. Each image includes a brief explanation of the moment, why it matters in the depicted tradition, and its meaning for the couple.

Four launch collections are specified: a Rajasthan palace wedding interpretation, Telugu Hindu wedding, Bengali Hindu wedding, and Marathi Hindu wedding. The $19 package includes a fixed collection of 8–10 finished images and their notes. The $29 package includes the same collection plus one 10–12-second animated video made from approved images. Both are one-time purchases.

The product sells an imaginative cultural experience and personal keepsake. It does not claim to document an actual marriage, perform a ceremony, or replace participation in a real wedding. Its distinguishing hypothesis is a coherent wedding story with understandable cultural context, rather than a costume-only transformation.

### 1.1 Scope resolutions

These interpretations make the founder’s brief implementable without delaying the PRD:

| Topic | Working decision | Basis |
|---|---|---|
| Number of traditions | Four | The brief says “three” but explicitly names Rajasthan, Telugu, Bengali, and Marathi; retain all named traditions |
| Image quantity | 8–10 per collection, fixed before purchase | The brief primarily specifies 8–10 and later mentions 8–12; use the tighter range for v1 |
| Exact quantity | Rajasthan 8; Telugu 10; Bengali 9; Marathi 8 | Editorial proposal, not a claim about the number of real wedding rituals |
| Story structure | Welcome/preparation → shared celebration → ceremony-inspired moments → closing portrait | Interpret “shade” as shared celebration; preserve each tradition’s reviewed internal chronology |
| Video | One 10–12-second final video in $29 tier | Supersedes earlier eight-second cost examples |
| Cultural scope | Named Hindu-inspired ceremony interpretations; Rajasthan uses a palace setting with an editor-selected regional variant | Region, language, religion, and venue are not interchangeable |

**Scope rule:** Customers see their collection’s exact image count and moments before paying. The service must not reduce the count because generation failed. Extra outputs do not substitute for missing required moments.

## 2. Problem, audience, and evidence

### 2.1 Problem hypothesis

“We enjoy discovering unfamiliar cultures together. We want to imagine ourselves celebrating an Indian wedding, understand the moments, and keep a personal story we can enjoy and share—without learning image-generation tools or researching every detail ourselves.”

This is a curiosity and delight opportunity, not a validated urgent pain point. Willingness to upload photos, pay $19/$29, and value cultural notes must be established with customers.

### 2.2 Intended customers

| Audience | Motivation | Product implication |
|---|---|---|
| Primary: culturally curious adult couples unfamiliar with Indian weddings | Enjoy a novel romantic experience together | Start with visual choices and clear explanations; no prior cultural knowledge required |
| Secondary: anniversary or shared-gift buyers | Create a personal keepsake with their partner | Names optional; easy private viewing and download |
| Secondary: people interested in travelling to India or attending an Indian wedding | Understand unfamiliar celebrations personally | Explain selected moments accurately; avoid implying this is a complete guide |

Initial recruitment targets US and European residents who report limited familiarity with Indian weddings, regardless of ethnicity. Do not infer identity or cultural familiarity from appearance. Start in English; US, UK, and English-speaking participants elsewhere in Europe are separate pilot cohorts, not evidence of Europe-wide demand.

Adult couples of different ages, skin tones, body types, and gender combinations are eligible. Outfit and presentation choices belong to each participant. Where traditional roles are adapted, explain the result as a contemporary interpretation rather than an exact historical reenactment.

### 2.3 Customer jobs

- Functional: Get a coordinated collection of both of us in one chosen wedding experience without writing prompts.
- Emotional: Recognise ourselves and feel part of a joyful shared story.
- Cultural: Understand what each depicted moment means without reading an essay.
- Social: Share an appealing, clearly AI-created keepsake on our own terms.

### 2.4 Evidence and confidence

| Evidence | What it supports | What it does not prove |
|---|---|---|
| Aragon and CreateVision market cultural wedding transformations [S1–S2] | The basic capability is already competitive | Their conversion, profitability, or output quality |
| Regional generators and Indian wedding reels exist [S3–S4] | Regional names and video alone are insufficient differentiation | That a guided cultural story has demand |
| JoinMyWedding offers real wedding attendance to travellers [S5] | There is a commercial offer around cultural curiosity | Willingness to buy this digital product |
| Prior research in this conversation | Defines hypotheses and an initial cost model | Interviews, paid validation, or a tested model ranking |

No verified market size, revenue forecast, customer interview findings, or competitor sales figures are asserted. The commercial case is bottom-up: paid orders × contribution per fulfilled order.

## 3. Goals, boundaries, and principles

### Goals

1. Deliver recognisable images of both people in a consistent, ordered wedding story.
2. Help customers understand the depicted tradition through short, trustworthy notes.
3. Make pricing, deliverables, corrections, and privacy understandable before payment.
4. Fulfil the paid promise with positive contribution after acquisition.
5. Establish which traditions and messages earn purchases from the intended audience.

### Product principles

- Personal identity is preserved; clothing and setting change, not ethnicity, age, or body type.
- Cultural specificity comes from reviewed scenes and explanations, not invented model prose.
- A complete collection matters more than a high generation count.
- Preview approval reduces uncertainty but does not waive the right to report later defects.
- Show customer-relevant progress; keep model names, prompts, credits, and internal retries out of the purchase flow.
- Private by default; sharing is a deliberate action.

### Out of scope for v1

Subscriptions, native mobile apps, additional traditions, full wedding films, lip-synced dialogue, choreographed dance videos, guest/family likeness generation, wedding planning, physical printing, arbitrary prompt editing, public community feeds, and training a foundation model. No celebrity templates or automatic use of customer work in advertising.

Low-quality archival-photo restoration is deferred. Older photographs of adults may be accepted only if they pass the same input-quality checks.

## 4. Offer and positioning

| Entitlement | Wedding Journey — $19 | Wedding Journey + Motion — $29 |
|---|---|---|
| Wedding collection | One of four | One of four |
| Finished images | Exact advertised count: 8, 9, or 10 | Same count as $19 |
| Notes | One note per image | One note per image |
| Image quality | 2K-class portrait JPEG; precise export dimensions verified before checkout | Same |
| Gallery and downloads | Private ordered gallery; individual downloads and ZIP containing images and an accessible HTML story | Same |
| Video | None | One 10–12-second, 1080 × 1920 MP4, with genuine generated subject/environment motion |
| Corrections | One customer correction round, up to two images | Same, plus one correction request for the delivered clip |
| Subscription | None | None |

System-caused defects and undelivered entitlements are not treated as optional creative revisions. Corrections cover likeness, visible artefacts, or mismatch with the purchased scene. Changing tradition or requesting a new creative direction is a new order.

**Pricing assumption:** $19/$29 are base USD prices before transaction-specific customer taxes. The production storefront must display the locally appropriate total before commitment; tax-inclusive pricing must be costed separately. A merchant-of-record/payment provider and supported countries must be selected before checkout launch.

A $19 purchaser may upgrade the same order for the $10 base-price difference during its retention window. An upgrade is a second payment transaction; account for its additional fixed processing fee. Buying $29 initially remains one payment.

**Proposed landing copy:** “What would your wedding look like in India?”  
**Supporting copy:** “Discover a wedding tradition through a personalised collection starring the two of you—with a short explanation behind every moment. One-time packages from $19.”

The collection card must identify the cultural interpretation, exact image count, sample sequence, video inclusion, expected delivery time, and corrections policy. Examples must be labelled as AI-generated and must not imply perfect resemblance for every customer.

## 5. Customer journey

```mermaid
flowchart TD
    A[Explore four wedding experiences] --> B[Choose collection and package]
    B --> C[Upload each person's photos and choose attire]
    C --> D[Validate photos and permission]
    D --> E[Generate one personal preview]
    E --> F{Accept likeness?}
    F -- No --> G[One guided photo replacement and preview retry]
    G --> E
    F -- Yes --> H[Checkout with exact deliverables]
    H --> I[Generate collection and review quality]
    I --> J[Deliver ordered images and notes]
    J --> K{Motion purchased?}
    K -- No --> N[Download or share privately]
    K -- Yes --> L[Approve source scenes for animation]
    L --> M[Generate, review, and deliver short video]
    M --> N
```

The preview retry is bounded: one initial attempt and one replacement-photo attempt per verified account during the pilot. The retry path must not loop indefinitely. If neither preview is acceptable, offer a new photo guide and stop generation; do not pressure the user to pay.

### Screens and essential decisions

| Screen | Customer question | Required behaviour |
|---|---|---|
| Experience gallery | Which celebration interests us? | Four visually distinct cards; plain-English subtitles and regional context |
| Collection details | What exactly will we receive? | Ordered example scenes, count, prices, example notes, delivery policy |
| Photo intake | Which photos work? | Separate Person A/B slots, image-quality guidance, permission confirmation, attire choices |
| Preview | Does this look like both of us? | Original references available alongside preview; accept or explain the problem |
| Checkout | What am I buying and paying? | Exact order snapshot, tax/total, no recurring charge, delivery deadline |
| Progress | Is my order being worked on? | Honest stages and recovery; page can be closed and resumed |
| Story gallery | What are these moments? | Ordered scenes, notes, individual download, correction controls |
| Motion selection | Which moments should come alive? | Show only QA-approved, motion-compatible scenes; disclose clip composition |
| Delivery/settings | How do I keep or remove this? | ZIP/MP4 download, expiring sharing link, retention dates, deletion |

Pilot delivery proposal: images within 24 hours of successful payment; video within 24 hours of source-scene approval. These are service targets to prove before advertising, not measured performance. Notify at 12 hours if an order is at risk. If a promised deadline is missed, offer continued fulfilment or the applicable refund; never silently extend it.

## 6. Collection design and editorial contract

### 6.1 Content rules

Every scene has a stable identifier, sequence number, visual brief, participant roles, clothing/look reference, cultural source, note, and reviewer approval. Each collection has a version and exact deliverable count frozen at checkout.

The following sequences are **draft editorial treatments**, not definitive ritual manuals. A regional cultural editor must approve the selected community interpretation, chronological order, dress, props, and notes before that collection is sold. Family practices vary. Contemporary portraits and settings are explicitly identified as editorial additions.

“Arrival” can be a narrative opening, not a claim that it precedes every preparation ritual in real life. Prefer chronological sequences within the chosen interpretation. Clothing may change between preparation and ceremony; approved look changes are intentional, not consistency defects.

### 6.2 Rajasthan — eight images

**Customer title:** A Palace Wedding in Rajasthan.  
**Treatment:** Palace setting with a regional Hindu wedding interpretation; the precise community variant remains an editorial launch dependency. A palace is not itself a tradition. Source foundation: Rajasthan Tourism [S6].

| # / ID | Image brief | Draft customer note |
|---|---|---|
| 1 / RJ01 | Couple welcomed into a palace courtyard; both faces visible | “Your story opens in a Rajasthan-inspired courtyard. This is an imagined arrival portrait, setting the scene for hospitality, family connections, and a celebration shared with the people around you.” |
| 2 / RJ02 | Pithi-inspired preparation portrait, separately staged within one composition if required | “Pithi is a turmeric-based preparation associated with wedding festivities in parts of Rajasthan. This scene highlights the care and anticipation surrounding the couple as they prepare for a new chapter.” |
| 3 / RJ03 | Individual attire details with both partners present | “Your wedding attire marks the occasion through colour, fabric, and ornament. This editorial portrait celebrates the preparation behind the day; exact garments and jewellery vary between communities and families.” |
| 4 / RJ04 | Wedding-day welcome at a decorated entrance | “The wedding welcome brings the two sides of the celebration together. In this interpretation, the decorated entrance frames a moment of hospitality and anticipation before the couple’s ceremony.” |
| 5 / RJ05 | Garland exchange with both faces unobstructed | “The exchange of garlands is a visible gesture of welcoming one another. This scene places your shared recognition at the centre of the celebration, with details following the selected regional interpretation.” |
| 6 / RJ06 | Ceremony-inspired portrait beside the sacred fire | “In the Hindu ceremony depicted here, the sacred fire witnesses the couple’s commitments. Your portrait focuses on the shared intention to begin married life together; particular rites vary by community.” |
| 7 / RJ07 | Pheras-inspired walking scene; accurate hand and garment placement | “Walking around the sacred fire expresses commitments within the ceremony. This image represents a step into shared responsibilities; the number, order, and explanations of the rounds follow the reviewed tradition.” |
| 8 / RJ08 | Evening courtyard couple portrait | “The formal moments give way to a quiet portrait together. This imagined closing scene is a keepsake of the celebration and the companionship at the heart of your wedding story.” |

### 6.3 Telugu — ten images

**Customer title:** A Joyful Telugu Wedding.  
**Treatment:** One reviewed Telugu Hindu interpretation from Andhra Pradesh/Telangana. Sources [S7–S8]; final ritual ordering requires editor approval.

| # / ID | Image brief | Draft customer note |
|---|---|---|
| 1 / TE01 | Pellikuthuru/pellikoduku-inspired preparation, respective participants shown clearly | “Preparations honour each person before the wedding ceremony. In this Telugu-inspired scene, the couple is surrounded by the care and anticipation that accompany the beginning of married life.” |
| 2 / TE02 | Arrival at a decorated wedding venue | “Your arrival introduces the place where the celebration comes together. This editorial scene connects the preparations to the ceremony and highlights the welcome extended to the couple.” |
| 3 / TE03 | Ceremony attire portrait | “The fabrics, jewellery, and wedding details mark a special transition. This portrait lets you see yourselves in the selected Telugu wedding look while keeping your individual features and expressions.” |
| 4 / TE04 | Couple on either side of the ceremonial screen; faces still interpretable | “A screen separates the couple during part of the ceremony in this interpretation. The image captures anticipation before the next shared moment, rather than presenting the screen as a universal Indian custom.” |
| 5 / TE05 | Jeelakarra-bellam-inspired moment, reviewed gesture and ingredients | “Jeelakarra-bellam uses cumin and jaggery in a distinctive Telugu wedding moment. Often explained through the joining of contrasting tastes, it expresses the couple’s coming together and commitment to shared life.” |
| 6 / TE06 | Mangalyam moment, respectful framing and accurate necklace | “The wedding necklace marks a significant commitment in the depicted ceremony. This scene focuses on care and the beginning of married partnership, following the roles of the selected traditional interpretation.” |
| 7 / TE07 | Talambralu, first gentle exchange of rice | “During talambralu, the couple showers one another with rice prepared for the occasion. The gesture is associated with wishes for prosperity and a flourishing life together.” |
| 8 / TE08 | Talambralu, distinct candid laughter and playful response | “The same exchange can become a playful moment between the couple. This second view celebrates laughter and companionship, showing how joy sits alongside the ceremony’s more formal commitments.” |
| 9 / TE09 | Saptapadi-inspired steps, placed according to approved variant | “Saptapadi centres on steps taken together during the ceremony. In this interpretation, the moment expresses shared commitments and the intention to support one another through married life.” |
| 10 / TE10 | Closing couple portrait after ceremony | “Your story closes with the two of you together after the ceremonial moments. This editorial portrait keeps the focus on partnership, carrying the celebration into an imagined life beyond the wedding.” |

TE07 and TE08 are two distinct photographs of one ritual, not invented separate rituals.

### 6.4 Bengali — nine images

**Customer title:** A Bengali Wedding First Look.  
**Treatment:** Bengali Hindu wedding interpretation, not a representation of all Bengali religious traditions. Source [S9].

| # / ID | Image brief | Draft customer note |
|---|---|---|
| 1 / BE01 | Gaye holud-inspired preparation, staged for the chosen variant | “Gaye holud brings turmeric into the wedding preparations. This scene reflects the affection and good wishes surrounding the couple as their families prepare to celebrate the marriage.” |
| 2 / BE02 | Wedding arrival and welcome | “The arrival brings the wedding party into the celebration. This image introduces the welcome and anticipation around the couple, connecting the preparations with the ceremony ahead.” |
| 3 / BE03 | Couple’s formal attire portrait, reviewed headpieces and sari/dhoti details | “The chosen clothes and ceremonial details give this wedding its regional character. This editorial portrait introduces your Bengali wedding look; styles and accessories vary across families and communities.” |
| 4 / BE04 | Saat paak-inspired supported entrance; no unsafe or physically impossible posing | “In the selected interpretation, saat paak forms part of the bride’s ceremonial entrance around the groom. This scene captures anticipation before the couple’s first-look moment.” |
| 5 / BE05 | Shubho drishti with leaves lowered so both faces are clear | “Shubho drishti is the couple’s auspicious first look within the ceremony. As the leaves lower, the moment turns anticipation into recognition: you see one another at the beginning of this shared chapter.” |
| 6 / BE06 | Mala badal garland exchange | “Mala badal is the exchange of garlands. The action becomes a shared acknowledgement in front of the wedding gathering, balancing ceremonial meaning with a moment of closeness between the couple.” |
| 7 / BE07 | Ceremony-inspired shared vows/fire portrait | “The ceremony brings the couple’s commitments into focus. This image represents partnership and shared responsibilities within the selected Bengali Hindu interpretation, rather than attempting to show every rite in one frame.” |
| 8 / BE08 | Sindoor-daan-inspired scene or reviewed contemporary adaptation | “Sindoor daan marks married status for the bride in the traditional scene depicted here. Its meaning and roles belong to that specific tradition; contemporary adaptations are identified separately in your collection.” |
| 9 / BE09 | Post-ceremony portrait with both faces clear | “Your final portrait brings the story back to the two of you. This editorial closing image celebrates the relationship behind the ceremony and gives you a personal keepsake of the experience.” |

### 6.5 Marathi — eight images

**Customer title:** A Marathi Wedding Celebration.  
**Treatment:** One Marathi Hindu interpretation; not a claim to cover Buddhist, Satyashodhak, or every Maharashtrian wedding. Sources [S10–S11].

| # / ID | Image brief | Draft customer note |
|---|---|---|
| 1 / MA01 | Halad-inspired preparation | “Halad brings turmeric into the preparations for the wedding. This scene reflects the care and good wishes offered before the ceremony, connecting celebration with the couple’s new beginning.” |
| 2 / MA02 | Wedding arrival and welcome | “The welcome brings the couple and their gathering into the wedding day. This editorial moment introduces the warmth and anticipation surrounding the ceremony.” |
| 3 / MA03 | Wedding attire portrait, with reviewed mundavalya and garment details | “Mundavalya, the decorative strands across the forehead, help identify the wedding look in this interpretation. This portrait celebrates the occasion while allowing both of your faces to remain clearly recognisable.” |
| 4 / MA04 | Antarpat raised during mangalashtaka; clear participant placement | “The antarpat is held between the couple while auspicious verses accompany the ceremony. This moment creates a pause of anticipation before the cloth is removed and the couple faces one another.” |
| 5 / MA05 | Antarpat lowered, garlands and akshata depicted accurately | “As the cloth is removed, the couple can see one another and the gathering offers its good wishes. This scene captures the shared recognition and celebration around that transition.” |
| 6 / MA06 | Mangalsutra-inspired ceremony scene, reviewed variant order | “The wedding necklace marks a significant moment in the traditional ceremony shown here. The portrait focuses on commitment and care, with the roles and sequence following the selected interpretation.” |
| 7 / MA07 | Saptapadi-inspired steps, reviewed posture and setting | “The steps taken together express commitments within the marriage ceremony. This scene represents mutual support and the responsibilities of building a shared life.” |
| 8 / MA08 | Post-ceremony shared celebration portrait | “After the ceremony, the story closes with a portrait of the two of you. This editorial scene celebrates companionship and the joy of the gathering, rather than adding another ritual.” |

### 6.6 Note specification

- Each image has a unique title and a 25–60-word note answering: what is happening, why it matters, and what it expresses for the couple.
- The table notes are drafts. Publish only after source and regional review; do not use generated text as cultural authority.
- Ritual meaning and a romantic interpretation must be distinguished. Never invent a vow, translation, divine promise, or universal rule.
- Describe editorial portraits honestly. Do not label every picture a ritual.
- Each note is tied to the approved image version. If a generated image depicts the wrong action, regenerate the image; do not rewrite the note to rationalise it.
- Address customers warmly without assuming religion, marital status, fertility plans, or beliefs. Do not promise prosperity or imply their actual relationship has undergone a ritual.
- Sources and variation notes are available through “About this tradition”; the main experience stays concise.

## 7. Motion experience

The premium deliverable is one final 10–12-second vertical video. It may combine two or three short animated shots from the same collection; one uninterrupted generation is not required. The customer sees this composition described before purchase.

Suggested structure: 0–3 seconds establishing couple portrait; 3–8 seconds a restrained celebratory interaction; 8–12 seconds a closing shared glance. Exact timings may vary within the promised final duration.

### Acceptance criteria

- Final MP4 duration is 10.0–12.0 seconds, with 1080 × 1920 output and consistent playback at the chosen delivery frame rate.
- At least two identifiable moments from the purchased collection; no unrelated outfits, venues, or people introduced.
- Real generated motion is visible; a pan-and-zoom slideshow alone does not fulfil the premium promise.
- Both identities remain stable through the clip; inspect transitions and representative frames, not only the thumbnail.
- No lip-sync, spoken vows, invented chants, complex choreography, or implied complete ritual performance in v1.
- No audio by default. Any later soundtrack must have recorded commercial usage rights and a mute control.
- Notes remain in the story gallery; optional short shot titles may appear in the video, but no dense explanatory text.
- Only customer-approved, motion-compatible scenes can be animated. Offer a small prequalified selection.

If video fails after the bounded production/review path, retain the delivered image collection and refund the $10 base-price premium plus applicable tax adjustment. Do not deliver a slideshow as an undisclosed substitute. If the entire collection is undeliverable, offer a full refund.

## 8. Functional requirements and acceptance criteria

All P0 items are required for the paid pilot. P1 items improve the experience after the core fulfilment flow is proven.

| ID | Priority | Customer requirement | Acceptance criteria |
|---|---|---|---|
| FR01 | P0 | Understand the selected experience | Four cards; each identifies tradition/interpretation, exact count, sample notes, and package contents |
| FR02 | P0 | Upload usable references | Separate A/B identity slots; accept JPEG/PNG/WebP up to 15 MB each; clear error for unsupported formats; one required face photo per adult, up to two optional angles |
| FR03 | P0 | Receive actionable upload guidance | Reject unreadable, no-face, multi-face, or severely obscured inputs before paid generation; explain the reason without inferring ethnicity |
| FR04 | P0 | Control personal presentation | Choose attire independently for each person; preserve skin tone, age, body presentation, hair, glasses and distinguishing features unless the person explicitly requests a supported change |
| FR05 | P0 | Use photographs with permission | Confirm both people are adults and have authorised the upload and transformation; record the applicable notice version and consent timestamp |
| FR06 | P0 | Judge likeness before purchase | Generate one watermarked scene; references visible for comparison; explicit acceptance for A and B; one guided preview retry maximum |
| FR07 | P0 | Pay once for a clear promise | Checkout snapshots collection version, count, tier, price, tax, currency, deadline, correction and refund policy; duplicate webhook never creates another order |
| FR08 | P0 | Resume without losing work | Verified email access; uploads and order survive browser refresh; progress page requires authorisation; no forced password setup |
| FR09 | P0 | Receive the entire sequence | Every required scene ID delivered once in approved order with its matching note; no omissions hidden by extra near-duplicates |
| FR10 | P0 | Understand progress | Display preparing, creating images, quality review, ready, action needed, or delayed; do not display invented percentages |
| FR11 | P0 | Report a bad result | Per-image issue reporting for A/B likeness, anatomy, cultural mismatch, or other; preserve previous version; correction status visible |
| FR12 | P0 | Receive premium motion | Customer approves source scenes, then receives the 10–12-second clip meeting section 7; no automatic animation of unapproved faces |
| FR13 | P0 | Keep the results | Individual JPEG/MP4 downloads and ordered ZIP; filenames have sequence numbers; HTML story includes all notes and alt text |
| FR14 | P0 | Control access and deletion | Private gallery; no search indexing; user can revoke share links and delete source/results; deletion stops pending jobs |
| FR15 | P0 | Get help if fulfilment fails | Recoverable failures retry within limits; permanent failures expose support/refund action; no additional charge for technical retries |
| FR16 | P1 | Share a selected keepsake | Explicit opt-in expiring link; only approved generated results and selected notes; source photos never included |
| FR17 | P1 | Upgrade without buying again | $10 base difference for same collection; one upgrade entitlement; final price/tax disclosed; rejected duplicate requests do not charge |

Upload and delivery formats are product choices to validate against the selected providers; no specific API is mandated here.

## 9. Generation workflow and technical boundaries

### 9.1 Logical architecture

Responsive web client → authenticated application service → order/payment service → job queue/orchestrator → image/video provider adapters → automated checks and human review → private media storage/CDN → gallery and delivery notification.

Use existing paid models initially. Benchmark reference-based image editing and image-to-video candidates. Candidate families examined in prior research include Gemini image generation and Veo; selection depends on accepted-output cost, not a fixed vendor commitment. Current provider capability, commercial terms, geography, retention, and billable durations must be verified before implementation.

### 9.2 Generation stages

1. Validate input and permission, remove unnecessary metadata, and assign stable Person A/B references.
2. Create an order-specific visual specification: identity references, attire, palette, venue, scene library version, and allowed look transitions.
3. Produce and approve the preview; store customer acceptance separately for each identity.
4. After payment confirmation, create the collection manifest and a job for every required scene.
5. Generate scenes with original references plus the approved visual specification. Do not rely solely on a previously generated face as the identity source.
6. Validate output and compare against each scene brief; route uncertain results for review.
7. Retry only failed scenes. Persist completed scenes so a worker restart does not regenerate or rebill the collection.
8. Deliver the full approved image collection and notes. A partial private preview may be shown but must not be labelled complete.
9. For premium orders, obtain source approval, generate short motion shots, assemble, review, and deliver the final clip.

“Sequential” is the customer-visible narrative order. Technical execution may parallelise independent scenes once visual references are established; dependent looks and later video remain gated by approval.

### 9.3 State and reliability contract

Order states: `draft → inputs_validated → preview_pending → preview_ready → preview_approved → payment_pending → paid → images_processing → images_review → images_ready`.

Premium subflow: `awaiting_motion_approval → video_processing → video_review → complete`.

Other explicit states: `action_required`, `delayed`, `cancelled`, `refund_pending`, `partially_refunded`, `refunded`, `deletion_pending`, `deleted`. Image-only orders become complete at image delivery. Premium orders remain partially fulfilled until video delivery or premium refund.

- Payment confirmation is server-verified. Never create paid work solely from a client redirect.
- Every provider request carries a unique internal job/attempt ID; payment and fulfilment operations are idempotent.
- A timeout with unknown provider status is reconciled before submitting a duplicate billable request.
- Per-order spend ledger records all attempts, input/output costs, video seconds, storage, and manual work.
- Soft planning budget: up to 20 paid-order image attempts and six short video-shot attempts. Actual provider cost limits are configurable and measured separately.
- A soft limit routes to operations; it does not reduce purchased entitlements. A hard limit pauses work and triggers recovery/refund review.
- Failed payment, abandoned checkout, or refunded entitlement cannot start new billable fulfilment.
- Account deletion cancels queued jobs; late provider callbacks must not recreate deleted assets.

### 9.4 Minimum data objects

| Object | Required fields / relationships |
|---|---|
| Participant | ID, order link, selected presentation, source asset IDs, consent record; no inferred ethnicity field |
| SourceAsset | Owner, object key, validation result, upload/deletion timestamps, provider transfer record |
| CollectionVersion | Tradition, exact variant label, scene order, fixed count, editorial approval and sources |
| SceneDefinition | Stable ID, brief, role mapping, look ID, note version, motion eligibility, cultural checks |
| Order | Owner, immutable offer snapshot, price/tax/currency, status, deadlines, source approvals, entitlements |
| GenerationAttempt | Scene/job ID, provider/model version, prompt version, status, actual cost, latency, failure reason |
| OutputAsset | Order/scene, version, storage location, dimensions/duration, QA results, note version, deletion date |
| Correction | Target asset, customer issue, resolution, entitlement classification, cost |
| Payment / Refund | Provider event IDs, amounts/currency/tax treatment, reconciliation state |

Keep original photos out of analytics payloads, exception logs, and support exports. Administrative access must be restricted and logged.

## 10. Quality, cultural integrity, and accessibility

### 10.1 Per-image release rubric

Every dimension must pass; a high aesthetic score cannot offset incorrect identity or ritual details.

| Dimension | Pass condition |
|---|---|
| Person A and B likeness | Both recognisable from references; no identity swaps, unwanted age/skin/body changes |
| Anatomy | No distracting hand/face/limb defects, merged people, or impossible contact |
| Scene match | Required action, participants, props, and attire agree with the reviewed brief |
| Cultural integrity | No mixing unrelated symbols, attire, or religious settings; reviewer checklist passes |
| Continuity | Approved looks and visual setting remain consistent across related scenes |
| Composition | Both faces visible in key couple portraits; no unnecessary obstruction; no accidental text/watermark |
| Technical output | Export dimensions, file integrity, colour, and download checks pass |
| Note alignment | Note describes the depicted event and is the approved version |

During the pilot, a human reviews every delivered collection and video. Automated quality scoring is a routing aid, not proof of identity or cultural correctness. Customer-reported likeness remains an independent outcome.

### 10.2 Accessibility and privacy product requirements

- Keyboard-accessible forms, visible focus, labelled controls, clear errors, readable contrast, and responsive layouts from 360px upward.
- Alt text describes the scene without inferring ethnicity, religion, or private traits.
- Video requires user-initiated playback and supports pause; honour reduced-motion preferences in the interface.
- Default gallery visibility is private; source uploads are never shareable through gallery links.
- Proposed retention: source images retained up to 30 days after image delivery; unfulfilled orders expire no later than 60 days after upload unless the user renews consent. Generated outputs remain downloadable for 90 days after final delivery/refund resolution.
- Warn users before expiry. Corrections or delayed video requiring expired references need a fresh upload.
- User deletion revokes access immediately; primary-store deletion target is 24 hours, backup expiry target 30 days. Provider retention and backup capabilities must support the promise before publication.
- No use of customer images for model training or marketing without separate, explicit permission. Select provider configurations and contracts accordingly.

These are proposed product controls, not assertions of legal compliance. Before launch, a privacy/commerce review must confirm the notices, processors, country availability, retention promises, and transaction-specific consumer rights.

## 11. Measurement and launch acceptance

### 11.1 Primary outcome

**Accepted paid journey rate:** paid orders whose complete collection is accepted as recognisable for both participants and whose customer reports understanding at least one depicted moment, divided by all paid orders in the cohort. Nonresponses remain unconfirmed, not assumed successes. Report response rate alongside this metric.

No baseline exists. Pilot measures establish the baseline. Proposed targets below are internal launch hypotheses, not market benchmarks.

| Metric | Definition | Proposed pilot gate |
|---|---|---|
| Paid demand | Purchases from 30 qualified couples offered the product | At least five purchases to justify a larger test, not validate scale |
| Likeness acceptance | Responding paid customers approving both identities | At least 80%; report raw counts and response rate |
| Cultural understanding | Customers correctly explain one scene in their own words, assessed against its note | At least 80% of respondents |
| Complete fulfilment | Orders receiving exact promised count, notes, and purchased video or explicit refund resolution | 100% accounted for; no silent partial deliveries |
| On-time delivery | Within the stated image/video deadlines | At least 90%, with counts reported |
| Refund rate | Fully/partially refunded orders, segmented by cause | Investigate every case; over 10% pauses acquisition pending review |
| Privacy correctness | Cross-account access, source leakage, deletion regression | Zero tolerated critical defects |
| Contribution | Net revenue minus measured fulfilment, labour, refunds, previews, and acquisition | Positive in pilot; proposed scale targets at least $5/image order and $8/premium order |

### 11.2 Event contract

Track `collection_viewed`, `package_selected`, `upload_validated`, `preview_started`, `preview_ready`, `preview_approved`, `preview_rejected`, `checkout_started`, `payment_confirmed`, `scene_qa_passed`, `images_delivered`, `note_opened`, `motion_sources_approved`, `video_delivered`, `correction_requested`, `download_completed`, `share_created`, `refund_completed`, and `deletion_completed`.

Properties: anonymous/account ID as appropriate, order ID, collection/version, tier, country cohort, acquisition source, timing, cost, and reason codes. Do not include source photos, facial embeddings, names, or raw prompts in analytics. “Note opened” is engagement, not evidence of learning.

Break down results by country, tradition, package, input quality, and acquisition channel. Do not infer demographic fairness from country; recruit a deliberately varied evaluation set with permission.

### 11.3 Acceptance scenarios

Before any paid pilot, demonstrate:

1. Each of four collections completes with correct ordering, counts, and all notes.
2. Two similar-looking people, glasses, different skin tones, older adults, and nonstandard attire-role combinations remain identifiable.
3. An invalid upload gets a useful error without starting a paid job.
4. A rejected preview can retry once and cannot create an unlimited free loop.
5. Duplicate payment webhooks and browser refreshes never duplicate a charge or order.
6. Provider timeout, worker crash, and one failed scene resume without losing accepted work.
7. A wrong-scene image cannot pass merely because its caption is correct.
8. Premium delivery meets 10–12 seconds and genuinely animates approved scenes.
9. Video-only failure produces the appropriate premium refund and preserves image access.
10. Deleting an order during generation prevents late callbacks from publishing outputs.
11. Cross-account access fails for galleries, source assets, downloads, and correction endpoints.
12. Mobile/keyboard users can complete purchase, read notes, download, and request correction.

## 12. Unit economics and cost controls

Earlier estimates assumed one eight-second video. This PRD uses a longer, edited 10–12-second deliverable; the premium forecast is therefore revised.

All values below are illustrative assumptions in USD, excluding customer sales tax/VAT from revenue. Model charges, input tokens, preview conversion, support time, and fees must be replaced with measured costs. A 5% + $0.50 payment/merchant-of-record fee is illustrative [S12].

| Item | $19 images | $29 images + motion |
|---|---:|---:|
| 20 image attempts at $0.12 all-in allowance | 2.40 | 2.40 |
| Preview allocation: $0.08 at 10% conversion | 0.80 | 0.80 |
| Motion: six attempted six-second shots at $0.15/second | — | 5.40 |
| Payment fee, initial combined checkout | 1.45 | 1.95 |
| Storage/delivery/rendering allowance | 0.25 | 0.60 |
| Review/support: 6 or 12 minutes at $15/hour | 1.50 | 3.00 |
| Expected refund/dispute allowance, 3% | 0.57 | 0.87 |
| **Variable cost before acquisition** | **6.97** | **15.02** |
| **Contribution before acquisition** | **12.03** | **13.98** |
| Assumed acquisition cost | 5.00 | 5.00 |
| **Contribution after acquisition** | **7.03** | **8.98** |

Video billing must follow the selected provider’s actual supported durations. “Six-second shots” is a budgeting assumption, not a provider compatibility claim. Final editing can trim longer generated clips, but the billable seconds still count. Unused audio, licensed music, currency conversion, provider taxes, and extra processing must be included if incurred.

Premium adds only $1.95 contribution over the image tier under this revised conservative model. The longer video promise should be retained only if actual accepted-output costs support it; do not quietly shorten the customer deliverable to recover margin.

At 2% preview conversion instead of 10%, the preview cost rises from $0.80 to $4.00 per purchase. At an extra ten minutes of support, labour rises by $2.50. These are material risks even if generation is inexpensive.

Contribution is not profit. Deduct fixed infrastructure, software, editorial work, development, and other overhead before operating profit; income taxes are separate. Tax-inclusive prices reduce revenue available for contribution. Finance/commerce implementation must reconcile actual net settlements.

## 13. Delivery plan and ownership

| Phase | Deliverable | Exit gate | Accountable role |
|---|---|---|---|
| 0 — Content and model proof | Four reviewed scene manifests; representative identity and motion tests | Cultural approval per collection; all promised media types demonstrated | Product + cultural editors + engineering |
| 1 — Manual fulfilment pilot | Working selection, upload, preview, payment, private gallery; manually supervised production | End-to-end acceptance scenarios pass; billing/refunds/deletion exercised | Engineering + operations |
| 2 — Demand pilot | 14-day offer to 30 qualified couples | Decision rules below; full cost ledger and customer feedback | Product + growth |
| 3 — Controlled automation | Retry orchestration, quality routing, admin tools, measured cost controls | Positive contribution and acceptable quality across traditions | Engineering + operations |
| 4 — Broader launch | Country-aware pricing, proven delivery promise, support coverage | All launch blockers closed; explicit owner release decision | Founder/product lead |

During Phase 2, recruitment is an early gate: by day 3, confirm access to participants from both the US and Europe. If recruitment fails, revise recruitment and reset the test window; do not interpret missing participants as rejection of the product.

Pilot outcome rules retain the earlier working thresholds: five or more purchases → larger test if quality/cost gates pass; two to four → revise positioning or focus the responding segment and retest; zero or one → pause the offer and revisit after a new audience/occasion insight. Thirty couples spread across four traditions cannot establish a reliable regional winner; show the results descriptively.

## 14. Risks, unresolved decisions, and decision log

| Risk / open decision | Smallest resolution | Owner / required by |
|---|---|---|
| Cultural interpretations not yet reviewed | Assign editor for each collection; approve variants, chronology, visual details, notes | Product/editorial, before selling that collection |
| Rajasthan is a setting, not a single tradition | Select exact regional/community treatment and publish its label | Editorial, Phase 0 |
| Demand and value of notes unknown | Paid pilot plus comprehension and sharing observation | Product, Phase 2 |
| Two-person likeness and video drift | Evaluate complete orders on varied adults; require human pilot review | Engineering/operations, Phase 0 |
| Longer video reduces margin | Measure billable seconds and acceptance; route difficult scenes out of motion options | Engineering/product, before advertising $29 delivery |
| Tax-inclusive prices and payout eligibility unresolved | Select merchant/payment provider and supported launch countries | Founder/commerce, before checkout |
| Unbounded previews or provider retries | Enforce per-account attempts, idempotency, spend alerts, abuse controls | Engineering, Phase 1 |
| Retention promises exceed provider capability | Verify contracts, storage deletion, backup expiry, and late-callback handling | Engineering/privacy, before launch |
| Broad Europe scope | Start English-language cohorts; localise only with demand and support evidence | Product/growth, Phase 2 |
| Actual collaborators and delivery dates unassigned | Assign role owners and estimates at implementation kickoff | Founder, before scheduling |

### Decision record — 17 December 2026

- Retain all four named traditions; resolve “three” as a wording inconsistency.
- Fix collections at 8/10/9/8 images respectively; review counts only before publication/versioning, not after purchase.
- Include a meaningful note for every image; use approved editorial content rather than live factual invention.
- Offer $19 images and $29 images plus one 10–12-second video; no recurring billing.
- Prioritise cultural discovery for unfamiliar US/European couples over wedding-planning tools.
- Use existing models, a small scene library, and human pilot review; defer foundation-model training and open-ended customisation.
- Revisit pricing/video scope when actual contribution falls below the proposed gates; revisit the product after the paid-pilot outcomes, not based on compliments alone.

## 15. Product review and next commitment

| Principle | Assessment |
|---|---|
| Problem framed | Clear audience, occasion and desired experience; demand explicitly remains a hypothesis |
| Assumptions visible | Counts, timing, provider choices, cost inputs, and pilot gates are labelled proposals |
| Minimum viable scope | Four requested collections, fixed scenes, two tiers, one brief clip; manual operations initially |
| Tradeoffs stated | Four traditions increase editorial work; notes add review; longer motion reduces margin |
| Done by outcome | Paid demand, likeness, understanding, full delivery and contribution—not merely a deployed website |
| Instrumented | Events, denominators, cost ledger, quality rubric and failure reasons defined |
| Decisions recorded | Scope and revisit triggers captured above; named owners remain a kickoff dependency |

Strongest part: the customer-facing deliverable contract and cultural story structure. Weakest evidence: willingness to pay and repeatable generation quality. No approval, customer result, cultural sign-off, or technical benchmark is implied by this draft.

**Next commitment:** Produce and culturally review one complete sample collection for each of the four experiences, including at least one qualifying 10–12-second motion example, before enabling paid checkout.

## Sources and research provenance

Reviewed in the conversation on 17 December 2026. Product pages are vendor claims, not independently tested quality evidence. Cultural references are starting points; each shipped interpretation still requires regional editorial review.

- **S1:** [Aragon cultural wedding filter](https://www.aragon.ai/photo-editor/cultural-wedding-filter) — direct cross-cultural attire competitor.
- **S2:** [CreateVision wedding generator](https://createvision.ai/ai-wedding-photos) — couple references and cultural presets.
- **S3:** [ImageRoute Telugu bride generator](https://www.imageroute.com/tools/telugu-bride-photo-ai) — regional preset competitor.
- **S4:** [Sapna](https://sapna.app/) — Indian wedding portraits and reels.
- **S5:** [JoinMyWedding](https://joinmywedding.com/) — adjacent physical cultural experience.
- **S6:** [Rajasthan Tourism: customs and rituals](https://www.tourism.rajasthan.gov.in/content/rajasthan-tourism/en/customs.html) — regional ritual reference; does not imply universal practice.
- **S7:** [WeddingWire India: Telugu marriage](https://www.weddingwire.in/wedding-tips/telugu-marriage--c4539) — Telugu wedding overview.
- **S8:** [Taara Weddings: Telugu rituals](https://taaraweddings.com/resources/telugu-wedding-rituals) — scene and variation reference.
- **S9:** [Bengali wedding overview](https://poshchimbongo.org/culture/bengali-weddings/) — first-look and ceremony reference.
- **S10:** [Maharashtra Gazetteers: marriage, family and kinship](https://www.gazetteers.maharashtra.gov.in/cultural.maharashtra.gov.in/english/gazetteer/land_and_people/L%20%26%20P%20pdf/Chapter%20V/1%20Chapter%20V%20-%20Marriage%2C%20Familly%20%26%20Kinship.pdf) — historical reference for antarpat, mangalashtaka and akshata; not proof of every current practice.
- **S11:** [Marathi wedding guide](https://marathi.org/guides/marathi-wedding-rituals) — contemporary overview and variation references.
- **S12:** [Paddle pricing](https://www.paddle.com/pricing) — example payment fee, not a selected provider contract.
- **S13:** [Google generation pricing](https://aistudio.google.com/docs/pricing) and [Runway Veo pricing](https://dev.runwayml.com/learn/veo-3-1-api) — earlier financial-model anchors; verify current configuration costs before integration.
