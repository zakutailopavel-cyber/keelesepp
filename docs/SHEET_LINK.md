# „Link õpilasele” — a lesson sheet for anyone with the link

Owner 2026-11-29 (mockup approved, „урежь, сначала быстрая версия”). A teacher in Õppevara makes a shared link to one
published sheet (Avasta / Harjuta / Kasuta) of a course lesson (`curriculumLessons`). Whoever opens
`crm.epkoolitus.ee/l/<token>` writes a name and fills the sheet without a login, in the same player as the student
cabinet and the lesson room.

## Parts

| Part | Where | State |
| --- | --- | --- |
| 1. „Link õpilasele” button | `crm-v2/src/features/sheet-link/SheetLinkPanel.jsx`, shown in the Õppevara lesson preview (`library/MaterialPreview.jsx`) | done (PR agent/sheet-link) |
| 2. Guest page `/l/:token` | `crm-v2/src/features/sheet-link/GuestSheetPage.jsx`, route in `app/routes.jsx` (public, no app shell) | done (PR agent/sheet-link) |
| 3. „Tööd lingi kaudu (N)”, „Ava töö”, „Seo õpilasega” | next PR | not built; a first draft of the server side (`staffWorkView`, `linkWorkToStudent`) is in commit 8c66d96 of agent/sheet-link |

## Server (functions/sheet-link.js, through `staffOperationsApi`)

No Firestore rule changes: the browser never reads or writes the collections below (no client rules = closed).

- `POST /sheet-link/staff/{create|cancel|status}` — `requireStaffUser` (teacher or admin). `create { lessonId, phase }`
  gives the one active link of (lesson, phase) — a second click returns the same link (`reused: true`). `cancel` only
  by its maker or an admin. `status { lessonId }` → active links + the lesson's works (for part 3).
- `POST /sheet-link/guest/{open|start|save|submit|assess|recording}` — no sign-in; the token opens the link, the work
  id + work secret open one work. Bodies are never logged.

Collections:

- `sheetLinks/{lessonId}__{phase}` — current link: `linkId, lessonId, phase, phaseLabel, lessonTitle, subject, level,
  curriculumId, curriculumTitle, publishedVersion, tokenHash (sha256), url, createdBy, createdByName, createdAt,
  expiresAt (+30 days), cancelledAt, workCount, hourStart, hourCount`.
- `sheetLinkSheets/{linkId}` — the published `worksheetDoc` as it was when the link was made (works keep it after a
  new link or a republish).
- `sheetLinkTokens/{sha256(token)}` — lookup `{ key, linkId, expiresAt }`; deleted on cancel. The token itself is
  stored nowhere except inside the `url` field of the server-only `sheetLinks` doc (so the same link can be shown
  again — like `liveLessonInvitations.guestUrl`).
- `guestSheetWorks/{workId}` — one guest's work: `linkKey, linkId, lessonId, lessonTitle, phase, name (≤ 60),
  secretHash (sha256), status in_progress|done, answers, score {correct,total,pct,perGoal,…}, errorLog, completedAt,
  selfAssessment, createdAt(Ms), updatedAtMs, saveWindowStart/Count, linkedAssignmentId ''`. Everything part 3 needs.
- Storage: speaking recordings under `guestSheetWorks/{workId}/rec_*.{webm|ogg|m4a}` (≤ 6 MB, audio only, download
  token url); an `…:audioUrl` answer is kept only when it points into this work's folder.

Limits: token 24 random bytes base64url; link lives 30 days or until „Tühista”; ≤ 200 works per link, ≤ 60 new works
per link per hour, ≤ 60 saves per work per minute; answers: ≤ 2000 keys, key ≤ 200 chars, no `__` keys, value depth
≤ 6, string ≤ 20 000 chars, total ≤ 400 kB, `:error` device notes dropped; score fields checked (correct ≤ total);
a handed-in work is never turned back (save after submit is skipped, a second submit returns the stored one).
Personal data: the guest's name only.

## Client

- `crm-v2/src/services/firebase/sheetLink.js` — `sheetLinkService` (staff, ID token), `guestSheetService` (guest; its
  `repository()` gives the player the same methods as the homework service), `guestWorkStore` (work id + secret in
  `localStorage` under `sheetLinkWork:<token prefix>`; opening the link again on the device continues the work).
- The player runs under `AuthContext` `{ user: null }`: a signed-in teacher testing the link fills it as a guest (no
  student words, streak or watermark).
- noindex: `<meta name="robots">` on the page and `X-Robots-Tag` for `/l/(.*)` in `crm-v2/vercel.json`. `/l/` is in
  the no-shell list (`shellPrefetch.js`) and its token is masked in client error reports (`clientErrorReporter.js`).

## Release order

functions deploy (`staffOperationsApi`) → „Deploy complete” → site release → `docs/DEPLOY_LEDGER.md`. Rules are not
changed. If the site goes first, the button and the page answer „Not found” until the functions are live.
