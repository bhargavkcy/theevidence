# How Myraa stores data

Schema version **4**. The types live in `packages/core/src/model/memory.ts`, and the checks that guard every request live in `packages/validation`. This page is the readable version of both.

Rules for every collection:

- Every key is always present. "None" is `null`, never a missing key.
- Every record belongs to one user through `userId`. A user can only ever read their own records.
- Dates of a day are `YYYY-MM-DD`. Moments in time are ISO strings, e.g. `2026-12-18T09:04:00.000Z`.

## Collections

### `users`: who can sign in

| Key | Type | Means |
| --- | --- | --- |
| `_id` | ObjectId | The user's id. The API sends it as `id`. |
| `email` | string | Login email, lowercase. Unique. |
| `username` | string or null | Lowercase letters, digits, `.` and `_`, 3 to 30 long. Unique. Null until they pick one in Settings; sign-up asks only for email and password. |
| `name` | string | The name shown in the app. Empty until they give one. |
| `passwordHash` | string | scrypt hash with its own salt and settings. Never the password. |
| `passwordChangedAt` | Date or null | Sign-ins from before this moment stop working, so changing the password signs out every other device. |
| `createdAt` | Date | When the account was made. |
| `updatedAt` | Date | Last change to name, username or password. |

Indexes: `email` unique; `username` unique (only where it is a string).

### `memories`: one record per memory, holding everything about it

| Key | Type | Means | Example |
| --- | --- | --- | --- |
| `id` | string | Memory id, made by the app. | `"k3j9x"` |
| `userId` | string | Whose it is. | |
| `kind` | `note` `quote` `photo` `win` `person` | What it is. | `"quote"` |
| `title` | string | A win's or a person's heading. Empty for other kinds. | `"Got the job"` |
| `text` | string | The words. | |
| `photos` | Photo[] | Its photos, in order (see below). | |
| `tags` | string[] | Labels under the text. | `["Family"]` |
| `people` | string[] | People added with `@`. | `["Amma"]` |
| `spaceId` | string or null | The space it sits in. | `"kind"` |
| `eventId` | string or null | The event (chapter) it belongs to. | `"e_goa"` |
| `date` | `YYYY-MM-DD` | The day it happened. | `"2026-12-17"` |
| `time` | `HH:MM`, `night` or null | Time of day, only if she gave one. Never made up. | `"21:04"` |
| `saidBy` | string or null | Quotes only: who said it. | `"Dad"` |
| `howWeMet` | string or null | People only: how they met. | `"college"` |
| `personStatus` | `inMyLife` `passedAway` `notInMyLife` or null | People only. Anything but `inMyLife` never comes back on its own. | |
| `isFavorite` | boolean | Hearted. | |
| `isQuiet` | boolean | Kept, but never comes back on its own (slideshow, Moments). | |
| `isExample` | boolean | Example content, removable in one tap. | |
| `createdAt` | ISO string | When it was first posted. | |
| `updatedAt` | ISO string | Last change. A save older than the stored copy is refused (409 `CONFLICT`). | |

A **Photo** inside `photos`:

| Key | Type | Means |
| --- | --- | --- |
| `id` | string | Photo id. Its files are named after it. |
| `width`, `height` | number | Size in pixels. |
| `type` | string | File type, e.g. `image/jpeg`. |
| `fileName` | string or null | The original file's name. |
| `sizeBytes` | number or null | The stored file's size. A photo over 4 MB is made smaller before upload, so this is its smaller size. |
| `hasPreview` | boolean | False when no thumbnail could be made (e.g. HEIC on Windows). The original is still kept. |

Indexes: `{userId, id}` unique; `{userId, date: -1, createdAt: -1, id: -1}` for paging, newest first.

### `spaces`: her spaces

| Key | Type | Means |
| --- | --- | --- |
| `id` | string | Space id. |
| `userId` | string | Whose it is. |
| `name` | string | The space's name. |
| `color` | string | A palette name from DESIGN.md, e.g. `kw` or `sky`. |
| `order` | number | Position in the sidebar, smallest first. |

An account with no stored spaces sees the starting four (`DEFAULT_SPACES`). They are written here the first time she changes any space. Deleting a space sets `spaceId` to null on its memories. If she deletes every space, the starting four come back.

Index: `{userId, id}` unique.

### `events`: events, which are the same thing as chapters in Your story

| Key | Type | Means |
| --- | --- | --- |
| `id` | string | Event id. |
| `userId` | string | Whose it is. |
| `name` | string | The event's name. |
| `color` | string | Palette name. |
| `startDate` | `YYYY-MM-DD` | First day. |
| `endDate` | `YYYY-MM-DD` or null | Last day. The same as `startDate` for one day; null while it is still going. |

Deleting an event leaves `eventId` on its memories, so Undo brings every link back. A memory pointing at an event that no longer exists is shown with no event.

Index: `{userId, id}` unique.

### `deletedMemories`: the 30-day undo bin

| Key | Type | Means |
| --- | --- | --- |
| `userId` | string | Whose it is. |
| `memory` | Memory | A full copy of the deleted memory. |
| `deletedAt` | Date | When it was deleted. After 30 days the copy and its photos are removed for good. |

Indexes: `{userId, "memory.id"}` unique; `deletedAt`.

### `settings`: one record per account, the same on every device

| Key | Type | Means |
| --- | --- | --- |
| `userId` | string | Whose it is. Unique. |
| `appearance` | `system` `light` `dark` | Light or dark mode. `system` (follow the device) when never set. |
| `silencedPeople` | string[] | People whose memories never come back on their own (Remember this?, proof, Moments). Still kept, still searchable. Empty when never set. |
| `silencedEvents` | string[] | Event (chapter) ids treated the same way. |
| `updatedAt` | Date | Last change. |

Older records may lack the newer keys; reading fills the defaults. Settings that belong to one device (the passcode lock, the sidebar being hidden) stay on that device and are not stored here.

### `rateLimits`: counts of recent tries, shared by every server instance

| Key | Type | Means |
| --- | --- | --- |
| `_id` | string | What is counted: `ip:<address>` (every sign-in, sign-up and password-change try from that address), `email:<email>` (failed sign-ins for that email, lowercase) or `user:<userId>` (photo uploads by that account). |
| `count` | number | Tries in the current 15-minute window. |
| `expiresAt` | Date | When the window ends. The next try after it starts again at 1. |

Not tied to a user's data, so erasing an account leaves it; every record removes itself.

Index: `expiresAt` with `expireAfterSeconds: 0` (MongoDB deletes the record once `expiresAt` passes).

### `photos.files` and `photos.chunks`: the photo files (GridFS)

GridFS is MongoDB's built-in way to store big files: each file is cut into 255 KB pieces in `photos.chunks`, and described once in `photos.files`.

| Key in `photos.files` | Means |
| --- | --- |
| `filename` | `<userId>/<photoId>/<original or thumb>` |
| `metadata.userId` | Whose it is. Every read checks it. |
| `metadata.type` | The file type, checked against the file's first bytes on upload. |
| `length`, `uploadDate` | Size and upload time, kept by GridFS. |

Each photo has two files: the `original` as she gave it, and a small `thumb` (WebP) made by her browser.

## API

Every path starts with `/api/v1`. Bodies are JSON unless noted.

| Method and path | Does |
| --- | --- |
| `POST /auth/register` | `{email, password, name?, username?}` → `{user}` and a session cookie |
| `POST /auth/login` | `{email, password}` → `{user}` |
| `POST /auth/logout` | Clears the session cookie |
| `GET /auth/me` | `{user}` |
| `PATCH /users/me` | `{name?, username?}` → `{user}` |
| `POST /users/me/password` | `{currentPassword, newPassword}`. Signs out every other device |
| `GET /memories?cursor=&limit=` | `{memories, nextCursor}`, newest first, up to 100 per page |
| `PUT /memories/:id` | Create or replace one memory → `{memory}`. 409 `CONFLICT` if the stored copy is newer. Photos the new version leaves out are deleted |
| `DELETE /memories/:id?keep=1` | Delete; `keep=1` moves it to the 30-day bin. Without it, it and its photos are gone for good. Example content goes to the bin too, so it can be undone |
| `GET /memories/deleted` | `{deleted: [{memory, deletedAt}]}`, the newest 200 |
| `POST /memories/:id/restore` | → `{memory}`, or `{memory: null}` if it is no longer in the bin |
| `GET /spaces`, `PUT /spaces/:id`, `DELETE /spaces/:id` | Her spaces |
| `GET /events`, `PUT /events/:id`, `DELETE /events/:id` | Her events |
| `GET /settings`, `PUT /settings` | `{settings}` / only the keys sent change, so saving one setting never resets another |
| `POST /photos` | Multipart: `key` = `<photoId>:<original or thumb>`, `file`. JPEG, PNG, GIF, WebP, HEIC/HEIF or AVIF (judged by the bytes), else 415 `UNSUPPORTED_MEDIA`. Up to 4 MB, else 413 `PAYLOAD_TOO_LARGE`. At most 1000 per 15 minutes per account |
| `GET /photos/:photoId/:variant` | The file |
| `DELETE /account/data` | Erase every memory, space, event, setting and photo. The account stays |

One path sits outside `/api/v1`: `GET /api/jobs/purge` runs the daily cleanup (undo copies past 30 days, then photo files nothing points at) and answers `{expired, orphans}`. It needs `Authorization: Bearer <CRON_SECRET>`, else 401.

## Hosting

The backend runs on Vercel as its own project (Root Directory `backend`), as one function. Vercel refuses request bodies and replies over 4.5 MB, which is why photos stop at 4 MB, memory pages at 100 and the bin list at 200. Vercel Cron calls `GET /api/jobs/purge` every day at 03:00 UTC (`backend/vercel.json`). Run anywhere else with `node dist/server.js`, the same cleanup runs on a timer every 6 hours.

## Older data

Data saved before schema 4 (a `Post` with `section`, `flair`, `flairs`, `metAt`, `resting` and so on, plus one shared `library` record) is converted by `fromLegacy` in `packages/core/src/legacy/legacy.ts`. It runs in three places: a browser's device store on first open, an old backup file on import, and `backend/scripts/migrate-v4.ts` for a server database.
