# Share card: design

Date: 18 Dec 2026 · Status: waiting for owner review · First of three features (then voice posting, then gift albums)

## What it is

Every memory can be shared as a picture: a keepsake postcard (the owner chose look **A**). Tapping Share opens a preview; from there she can **Download** the picture (and post it herself) or **Share** it straight to Instagram, WhatsApp and the rest through the device's share menu. It works the same in a phone browser, on a laptop, and inside the Myraa phone app.

The picture is made on her device. The memory and its photo are never uploaded to make it.

## The card (look A, "Keepsake postcard")

- A cream card (`surface`), tilted −1.5°, with a soft shadow, on a `sunk` paper background. A small dashed stamp with a saffron heart sits at the top right of the background.
- On the card, top to bottom:
  1. **The photo**, if the memory has one: its first photo, cropped to fill a 4:3 frame at the top of the card, like a print. No photo, no frame.
  2. **The words** in Gambetta: the same words the memory window shows. Size steps down until the words fit (largest first); past the smallest size they are cut at a word with "…".
  3. **Who said it** ("— Riya") in Figtree, only if the memory has one and *Show who said it* is on.
  4. A dashed rule, then **date and time** on the left in the short form (`16 Dec 2026 · 6:12 PM`; date only if she gave no time; never 24-hour) and the **Myraa mark** (slate square, saffron heart, "Myraa") on the right.
- Nothing else: no space name, no tags, no people other than "who said it". Those can be private.
- Two shapes, chosen in the sheet: **Story** 1080×1920 (default) and **Square** 1080×1080. The card is centred; in Square it is wider and the photo frame shorter.
- Fonts are loaded before drawing (`document.fonts.load`), so the picture never falls back to a system font.

## The share sheet

- Title "Share this memory", × to close, Esc and a click outside also close.
- A **Story · Square** switch (Story first) above a live preview of the picture.
- **Show who said it**: a switch, on by default, shown only when the memory has someone. Off removes the name from the picture.
- Two buttons, **Download** and **Share**:
  - Phone (900px and below) and the app: a bottom sheet; **Share** is the main (filled) button.
  - Laptop: a dialog with the preview on the left; **Download** is the main button. **Share** shows only if the browser can share files (`navigator.canShare({ files })`).
- File name: `Myraa 16 Dec 2026.jpg`.
- Sizes follow the rest of the app: 44px controls on a phone, 40px on a laptop; the sheet uses the existing sheet and dialog styles (rounded on every side on a laptop, top corners on a phone sheet).

## Where Share appears

- **The memory window's icon row**: a share icon right after the heart (Favourite, Share, Edit, Move, Hide … Delete).
- **Each card's ⋯ menu**: "Share", after "Add to favourites".
- **The slideshow player** (Remember this, Moments, Play this week): a share button in its controls, sharing the memory on screen. The slideshow pauses while the sheet is open.

All three open the same sheet.

## How it works

Small units, each with one job:

| Unit | Job |
| --- | --- |
| `lib/shareCard.ts` | `drawCard(mem, { shape, showWho }) → Promise<Blob>`: draws the postcard on a canvas and returns a JPEG (quality 0.92). Pure layout helpers (`wrapLines`, `fitWords`) are exported for tests. |
| `lib/sharing.ts` | `shareImage(blob, name)` and `downloadImage(blob, name)`: picks the route (below). |
| `components/ShareSheet.tsx` | The sheet: shape switch, who switch, preview (an `<img>` of the drawn blob, redrawn when an option changes), the two buttons. |
| Entry points | Reader icon row, `openMemoryMenu` in `lists.tsx`, the Player controls in `Cinema.tsx`: each calls one `share(id)` from `useEvidence()`. |

**Routes for Share and Download:**

| Where | Share | Download |
| --- | --- | --- |
| Phone or laptop browser that can share files | `navigator.share({ files: [file] })` | `<a download>` with an object URL |
| Laptop browser that cannot share files | button hidden | `<a download>` |
| Myraa phone app | bridge message `SHARE_IMAGE` with `action: 'share'` → native writes the JPEG to the cache (`expo-file-system`) and opens the share sheet (`expo-sharing`) | `SHARE_IMAGE` with `action: 'save'` → native saves to Photos (`expo-media-library`, add-only permission, asked on first save) |

**The bridge exception.** Web-to-native messages are capped at 16 KB (ARCHITECTURE threat table). That stays for every existing message. One new message, `SHARE_IMAGE { dataUrl, name, action }`, may be up to **4 MB**, and is accepted only if `dataUrl` starts with `data:image/jpeg;base64,`, `name` is at most 80 characters with no path separators, and it comes from the trusted origin like every other message. The ARCHITECTURE threat table gets a row for it.

**New packages (phone app only):** `expo-file-system`, `expo-sharing`, `expo-media-library`, at the versions for SDK 58 (`npx expo install`). No new packages in the web app.

**Device-only mode:** no API calls are involved, so `device-api.ts` needs nothing.

## Errors

- Drawing fails (e.g. the photo can't be read): the sheet shows "Couldn't make the picture. Try again." with a Try again button. A missing photo alone is not an error: the card is drawn without it.
- She cancels the share menu (`AbortError`): nothing is said.
- Sharing fails for any other reason: a toast, "Couldn't share just now. You can download it instead."
- The app can't save to Photos (permission refused): a toast, "Myraa can't save to Photos. You can allow it in Settings."
- Very long words: fitted by size, then cut with "…"; the picture is always complete.

## Mirror and docs

- `docs/design/preview.html` gets the same sheet, entry points and drawing (the preview's own JS), per CLAUDE.md.
- `DESIGN.md` gets a **Share** section: the card, the sheet, where Share appears, and the "nothing uploaded" rule.

## Testing

- Unit (`test/shareCard.test.ts`): `wrapLines` breaks at spaces and never exceeds the width; `fitWords` picks the largest size that fits and cuts with "…" only past the smallest; the date line follows the 12-hour and no-made-up-time rules; the file name format.
- Bridge (`packages/bridge` tests): `SHARE_IMAGE` accepted at 3 MB with a JPEG data URL; rejected over 4 MB, with a non-JPEG data URL, or with a name containing `/`; existing messages still rejected over 16 KB.
- In the browser (emulated iPhone 16 Pro and a 1440px laptop): open the sheet from all three entry points, switch shape and who, download, and check the downloaded picture's size (1080×1920 / 1080×1080) and that it shows the words, date and time, and photo when there is one.
- On a real phone (owner): Share to Instagram Stories and WhatsApp from Safari, Chrome on Android, and the Myraa app; Save to Photos from the app.

## Not in this feature

- Posting directly into Instagram from Myraa (Instagram offers no way to post to a personal account without a registered Meta app; the share menu covers it).
- Animated or video cards, and sharing several memories at once: they belong to gift albums.
- Other card looks or custom colours.
