# Should fix

Everything still open after the 19 Dec 2026 release (commit `90ec32b`, live on
https://theevidence.vercel.app). The list is in order: do the top first. Each item says what
breaks, where the code is, the smallest fix, how to check it, and roughly how long it takes.

Already done and live, for reference: the design-review pages, Delete my account, the
"Forgot it?" link on the lock screen, a delete waiting for that memory's pending saves,
exports that report missing photos, the API timeout covering the whole reply, an
email-and-password-only sign-up, recent searches kept after a reload, and a corrected privacy
policy.

---

## 1. Fix now: live problems that hurt real people

### 1.1 Full-size photos fail to load on slow networks (regression from 19 Dec)
- **What breaks:** Photos are fetched through `photos.get` in
  `packages/api-client/src/client.ts`. The 15-second timeout now covers the whole download.
  A full-size photo can be up to 4 MB, which takes about 32 s on a 1 Mbps connection, so it is
  cut off. The photo shows a placeholder, and Download a copy says "couldn't be fetched".
- **Where:** `photos.get` in `packages/api-client/src/client.ts`. It is used by
  `apps/web/src/features/evidence/lib/blobUrl.ts` (showing photos) and
  `lib/exportZip.ts` (making a copy).
- **Fix:** pass `timeoutMs: API_CONFIG.uploadTimeoutMs` (120 s) in the `photos.get` request.
  One line.
- **Check:** in Chrome DevTools, set the network to "Slow 3G", then open a memory with a big
  photo. It loads instead of showing a placeholder.
- **Time:** 10 minutes, including a test in `packages/api-client/test/client.test.ts`.

### 1.2 A memory deleted right after posting comes back
- **What breaks:** The card shows the moment you press Post, while it is still uploading. If
  you delete it within those seconds, the delete reaches the server first and finds nothing.
  Then the upload lands and creates the memory. After a reload it is back, and it isn't in
  the Bin.
- **Where:** `create` and `remove` in `apps/web/src/features/evidence/lib/store.tsx`. Delete
  only waits for saves in the queue (`makeSaver`), and the first save of a new memory isn't
  in it.
- **Fix:** add `track(id, job)` to `makeSaver`, which does `queues.set(id, job.catch(() => {}))`.
  Wrap the photo uploads and the first `api.memories.put` in `create` with
  `saver.track(memory.id, …)`. About 4 lines.
- **Check:** add one case to `apps/web/test/save-queue.test.ts`: `idle` waits for a tracked
  job. Then by hand: post with a photo, delete straight away, reload. It stays gone.
- **Time:** 20 minutes.

### 1.3 An edit made while a delete waits can bring the memory back
- **What breaks:** While a delete waits for pending saves, the card is still on screen. A
  favourite or edit made in that moment joins the queue after the delete, and can bring the
  memory back.
- **Where:** `remove` in `lib/store.tsx`.
- **Fix:** take the card off screen (`setMems` filter) before `await saver.idle(id)`, not
  after. It is already put back if the delete fails. This moves two lines.
- **Time:** 10 minutes.

### 1.4 Sign-in can lock out whole mobile networks
- **What breaks:** The server allows 30 sign-in or sign-up attempts per internet address every
  15 minutes, and every attempt counts, even with the right password. Jio and Airtel put
  thousands of phones behind one address (called CGNAT). The 31st person on that address in
  15 minutes gets "Too many tries".
- **Where:** `attemptLimit` in `backend/src/middleware/attempt-limit.ts`.
- **Fix:** count only failed attempts (status 401) toward the address, as the per-email count
  already does, and raise `perIp` to about 100. Update the two tests in
  `backend/test/attempt-limit.test.ts`.
- **Check:** 40 correct sign-ins from one address all succeed; 101 wrong ones get 429.
- **Time:** 30 minutes.

Ship 1.1–1.4 together: one commit, then run `pnpm typecheck && pnpm lint && pnpm test`, then
push to main.

---

## 2. The Android app (APK)

Background: the APK is a native shell. Its sign-in screens are native, and after sign-in it
shows the live website in a web view, so website changes reach the app without a new APK.
The APK live today (build from `97a8368`, app id `app.mira.journal`) opens on Android 11, 14
and 15 emulators without crashing and shows the sign-in screen (smoke test run 50427996567).
It works with the new server: it still sends a name and username at sign-up, which the
server still accepts. No new APK has been published since; publishing is now by hand only.

### 2.1 Decide the app id before the next release
- **What breaks:** commit `90ec32b` changed the app id from `app.mira.journal` to
  `app.myraa.journal` (`apps/mobile/app.config.ts`). Android treats a new id as a different
  app, so the next APK installs beside the old "Mira" app instead of updating it. The old one
  never updates again.
- **Choose one:**
  - Keep the old id: set `APP_ID = 'app.mira.journal'`. The name on the phone is still Myraa,
    because `name: 'Myraa'` is separate. People get a normal update. **Recommended**, since
    nobody sees the id.
  - Keep the new id, and say in the release notes and on the website: "Uninstall the old Mira
    app first. Your memories are safe in your account."
- **Also:** the signing key alias is still `mira`. Leave it; it must never change.
- **Time:** 5 minutes once decided.

### 2.2 Make publishing wait for the crash check
- **What breaks:** "Run workflow" on Actions → Android app publishes whether or not the APK
  opens. The emulator check (`.github/workflows/android-smoke.yml` and
  `.github/scripts/android-smoke.sh`) exists only on the `qa/android-smoke` branch, and it
  tests the published file, not the new build.
- **Fix:** in `.github/workflows/android.yml`:
  1. Upload `myraa.apk` as an artifact in the build job.
  2. Add a `smoke` job (matrix: Android API 30, 34, 35) that downloads it and runs the smoke
     script, with `PKG` set to the chosen app id from 2.1 and `myraa.apk` as the file name.
  3. Move "Publish on GitHub Releases" into its own job with `needs: smoke`.
- **Time:** 45 minutes, plus about 30 minutes of GitHub build time to prove it.

### 2.3 Test sign-up and the website inside the app, not just opening
- **What's missing:** the smoke script only opens the app and reads the screen. It never taps
  through sign-up, so a crash after sign-in (when the web view opens) would not be caught.
- **Fix:** extend `android-smoke.sh` with `adb shell input` steps:
  1. Tap "New here? Make an account".
  2. Type a throwaway email (`qa-apk-<run>@example.com`) and a password, then tap "Create my
     account".
  3. Wait 20 s, then check that the process is alive, that the crash log is empty, and that
     the screen dump shows the website (for example "What happened today?").
  4. Delete the test account afterwards with one `curl` (sign in, then `DELETE /api/v1/account`
     with the password), so test accounts don't pile up.
  5. Save screenshots of each step as artifacts.
- **Time:** 1–2 hours, mostly finding where to tap on each screen.

### 2.4 Release steps, once 2.1–2.3 are done
1. Push to a `qa/…` branch, or open a pull request. CI builds the APK and runs the checks
   without publishing.
2. Download the APK from the run's artifacts and install it on your own phone. Check sign-up,
   sign-in, posting a photo, the back button, sign-out and opening it again.
3. Run Actions → Android app → Run workflow on main to publish.
4. The website's "Get the Android app" link downloads `myraa.apk` from the latest release.
   Confirm it downloads the new file.

### 2.5 Smaller app items
- The native sign-up screen now asks only for email and password. A name can be set later in
  Settings › Profile, which already exists.
- `apps/mobile/app/_layout.tsx` and `WebShell.tsx` error wording is fixed. Check that it reads
  well on a real phone.
- iPhone: there is no iOS build. `IPHONE_STEPS` on the website explains "Add to Home Screen".

---

## 3. Before a public launch

### 3.1 Legal pages
- `apps/web/src/features/evidence/components/Legal.tsx` holds plain-language drafts with
  `UPDATED = '19 Dec 2026'`.
- Add a contact email for privacy questions and deletion requests, and have a lawyer review
  both pages. India's data protection law (DPDP Act, 2023) expects a contact.
- If the voice-to-words feature is ever switched on (`OPENAI_API_KEY` / `ANTHROPIC_API_KEY`
  on Vercel), the policy already mentions an outside AI service. Keep that true.

### 3.2 A deleted account can leave a memory behind
- **What breaks:** `deleteAccount` in `backend/src/modules/account/account.service.ts` erases
  everything, then removes the account. A memory saved from another signed-in device in that
  moment is kept with no owner.
- **Fix:** call `eraseData(userId)` once more after `users.remove(userId)`. One line. It is
  safe to repeat.

### 3.3 Restoring a big backup can crash a phone tab
- **What breaks:** `unzip` in `apps/web/src/features/evidence/lib/zip.ts` reads the whole ZIP
  into memory (`file.arrayBuffer()`). A 1 GB backup can kill a phone's browser tab.
- **Fix:** read only the last 64 KB to find the index (`file.slice(-65558)`), then slice each
  file from the Blob (`file.slice(start, end)`). `test/import-zip.test.ts` already covers the
  format.
- **Time:** 1 hour.

### 3.4 Keep the design reference in step
- `CLAUDE.md` says `docs/design/preview.html` is the approved reference, but it has none of
  the 19 Dec changes: Settings pages, Profile and mascot, Bin, pins, the floating Filter and
  top arrow, the sticky post box, Delete my account, the lock-screen link.
- Either bring the preview up to date, or change `CLAUDE.md` to say DESIGN.md's "Design
  review, 19 Dec 2026" log wins over the preview. Otherwise a future change made "to match
  the preview" will undo these.

### 3.5 Check the GitHub CI run for `90ec32b`
- The GitHub API rate limit stopped the check after the push. Open the repo's Actions tab and
  confirm "CI" is green. Locally, typecheck, lint and all 171 tests passed.

---

## 4. Nice to have

- **Wrong-password wording:** Delete my account and Change password say "Wrong email or
  password." even though only a password was asked for. Give those two routes their own
  message: "That password isn't right."
- **Partial copy looks like a success:** the "photos couldn't be fetched" export message uses
  the green check. Pass `'warn'` as the tone in `download` in `components/SettingsPage.tsx`.
- **"New ones each day" in a tab left open:** `tenOlder` in `components/Home.tsx` keeps
  yesterday's picks until the page reloads. Store the day beside `kept` and pick again when it
  changes.
- **The floating Filter list is by hand:** `FloatNav` in `components/Page.tsx` hides Filter on
  `search`, `settings` and `post` from a written list. A new page without memories must be
  added there.
- **Node 20 warnings in Actions:** `actions/checkout@v4` and `actions/upload-artifact@v4` run
  on a Node version GitHub is retiring. Bump them when newer majors are out.
- **The "Krishna" toggle in Settings:** an earlier request ("toggle on Krishna in settings,
  nothing like that") is still unclear. Say what it should be.

---

## 5. Things to know (not bugs)

- **The live database name is unchanged** (`MONGODB_DB` on Vercel). Don't rename it without
  copying the data first.
- **Pins, the mascot choice, the passcode and recent searches live in the browser,** not the
  account. They don't follow you to another device, and signing out clears them.
- **Example memories** added before the new example set stay in browsers that already have
  them, until removed in Settings › Your data.
- **A sign-in lasts 30 days** (`SESSION_TTL_DAYS`). A deploy does not sign anyone out.
