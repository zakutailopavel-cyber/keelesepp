# Kirjandi areng (essay growth for mother-tongue learners)

Owner-approved 2026-12-21. Mockup: `printimiseks/kirjandi-areng/index.html` (+ `arvuti.png`, `telefon.png`); built
screenshots: `printimiseks/kirjandi-areng/built/` (staff / parent / form × phone 390 / desktop 1280, made-up data).

For learners of **Estonian as a mother tongue** only (9. klass põhikooli lõpueksam, 12. klass riigieksam; plan
`docs/NATIVE_ESTONIAN_9_12_PLAN.md`). Who counts: `essayScore.js nativeGrade(student)` — the card or an active
enrollment with subject „Emakeel” / „Eesti keel emakeelena”, or a level „9. klass emakeel” / „EK12”, or subject
„Eesti keel” with level „9. klass” / „12. klass”, or a course track `ek9` / `ek12`. Mathematics or English with a
school grade never counts; an L2 Estonian card (A1–C1) never counts.

## Data: `essayResults/{id}` (staff-written)

`{ studentId, lessonId, date (YYYY-MM-DD), title ≤160, words, errors, scores{…}, total, note ≤300, grade '9'|'12',
released bool, releasedAt?, goals? (≤4 × {state, text}), createdByUid, createdAt, updatedAt }`.
Built only by `essayRecord()` (`crm-v2/src/features/essay-growth/essayScore.js`); service
`crm-v2/src/services/firebase/essayResults.js`.

Scoring (Harno eristuskirjad 2026/2027):

- **9. klass** (max 40): sisu 0/1/5/10/15/20; õigekiri **derived from the error count** 0–2 → 10, 3–4 → 8, 5–8 → 6,
  9–11 → 3, 12+ → 1; sõnavara ja stiil 0–5; ülesehitus 0–5. Under 150 words → total 0. Target ≥ 200 words.
- **12. klass** (max 60): sisu, keeleline õigsus, stiil, vorm each 0–5 × weights 5 / 4 / 2 / 1 (stored weighted).
  Under 250 words → total 0. Target ≈ 400 words. No error-count band (Harno has none for 12); the chart shows the
  error line without bands. Off-topic = 0 is the teacher's call (sisu 0).

## Rules (`firestore.rules` `match /essayResults/{id}`)

- read: admin + the card's teachers (`staffCanAccessStudent`); learner / parent (`ownsStudent`) **only when
  `released == true`** — so the family query must filter `studentId == X` and `released == true`.
- create: card staff, `createdByUid == uid`, only known fields; a teacher creates with `released: false`.
- update: card staff, same studentId and creator; only an admin may change `released`, `releasedAt`, `goals`.
- delete: admin, or card staff while not released.
- Emulator test: `functions/essay-results-rules-emulator.integration.js` (in `npm run test:emulator`).

Release = owner rule 2026-12-10 („families see only what we open”), mirroring how the admin sends „Kuidas … räägib”.
**A rules deploy (+ DEPLOY_LEDGER row) is needed before the app release**; until then the client calls are refused.

## Views

- **Staff** — `EssayGrowthBlock` in the student card's „Profiil” tab right under „Järgmine tund” (`KokkuvoteTab` `afterNext`; at the top when the tab has no Profiil top) (renders nothing for other learners):
  KPI tiles (last total, errors + first value, words vs target, count), error line chart with the Harno spelling
  bands (piecewise scale so every band is readable), last essay by criteria, goals traffic light from the learner's
  `learnerObservations` (skills kirjutamine / grammatika / õigekiri: mastered → Oskab, alone/with hint → Harjutab,
  still wrong → Kordame; most 4), teacher's note, „Kõik kirjandid” list with Muuda / Peida perelt.
  „＋ Lisa kirjand” opens the 20-second form (`EssayEntryForm`); the lesson card (`LessonDetailModal`) has
  „＋ Kirjandi tulemus” with the form inline for that lesson. Admin only: „Näita perele (n)” releases the hidden
  results and writes a **goals snapshot** onto the newest one (the family never reads learnerObservations);
  „Uuenda pere eesmärke” refreshes the snapshot when everything is already released.
- **Family** — `ParentEssayCard` in ParentDashboardPage („Ülevaade”, under the progress card): the same card,
  read-only, Estonian with small Russian lines, only released results, only for a native-Estonian child; nothing at
  all until the admin releases something. Goal texts are Estonian only (no Russian translation exists for them).
- Phone: text ≥ 14 px (SVG uses its real pixel width as viewBox), tap targets ≥ 44 px, no horizontal scroll at 390.

Lab: `crm-v2/essay-lab.html?view=staff|parent|form` (made-up data, `essayDemo.js`).

## Known limits

- A teacher can edit an already released result (it stays released); the family then sees the edited numbers.
- The goals snapshot changes only when the admin presses the button.
- The learner's own cabinet does not show the card yet (rules already allow the learner to read released results).
