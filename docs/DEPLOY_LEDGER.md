# Deploy ledger — what is live

One table of what runs in production and from which commit. GitHub `main` is not the same as production: the app
(Vercel) goes out only with a `[deploy]` / `[hotfix]` commit (`.github/workflows/release.yml`), Firestore / Storage rules
and Cloud Functions only when the owner runs `firebase deploy`. A merged PR that says „⚠ needs deploy” is **not** live
until it shows up here.

**Release gate (2026-11-28):** `release.yml` runs `node tools/deploy-status/release-deploy-gate.mjs` and stops when
`firestore.rules` / `storage.rules` on main differ from the commit in the table below, or the functions' source is
newer than every commit in the „Cloud Functions” table. So the order is: deploy → this file updated and merged →
release. The commit in the third column must stay the first thing in its cell, in backticks.
It does not compare dates: it takes the newest commit touching the functions' runtime source on the way back from HEAD
(tests `*.test.js` / `*.integration.js`, `test-fixtures/` and `*.md` excluded; `functions/package.json` counts) and
asks git whether some commit in the „Cloud Functions” table already contains it. A branch commit dated before a
„(none — no runtime change)” row but merged after it is therefore still caught (unit test with real git: #1935 replay).

**[deploy] / [hotfix] PR titles (2026-12-22):** such a merge is built by Vercel at once and never passes `release.yml`.
That is how #1935 („[deploy] Laps ilma oma kontota…”, merge `b33f253`) went live ~4 min before its `staffOperationsApi`
deploy — the gate itself, run at `b33f253`, stops on `d726d69`; it was just never run. Now
`.github/workflows/deploy-title-gate.yml` runs the same gate on the PR's merge ref when the title carries either tag
(`release-deploy-gate.mjs --pr-title "<title>"`). Red there = deploy and merge the ledger row first, update the branch —
or drop the tag from the title and let the batched release wait. The check is not a required status check yet
(branch protection is the owner's setting): do not merge a `[deploy]` / `[hotfix]` PR while it is red.

**Rule (AGENTS.md):** whoever deploys rules or functions updates this file in the same day — one row per target, the
commit it was deployed from (`git rev-parse --short HEAD` of the checkout used, normally fresh `origin/main`) and the
UTC time. Check the live state read-only with:

```sh
gcloud auth application-default login     # once, an account with read access to keelesepp-5136b
(cd functions && npm ci)                  # optional: lets the script use google-auth-library
node tools/deploy-status/deploy-status.mjs
```

It prints the live Firestore / Storage ruleset sha256 vs the repo file (same / DIFFERENT), every Cloud Function's
`updateTime`, and functions missing on either side. GET requests only; nothing is deployed or written.

Project `keelesepp-5136b`. Times UTC. „Commit” = the commit the deploy was made from. **(inferred)** = only the time
was recorded; the commit is the head of `main` at that moment, not verified against the deployed code.

## Rules and hosting

| Target | Live since | Commit | How verified |
| --- | --- | --- | --- |
| Firestore rules (`firestore.rules`) | 2026-12-21 20:27 UTC | `69323d8` (#1881 Vea ring: new `practiceErrors/{id}` + #1880 Kõnevigade märgistus: new `speechLabels/{id}`, staff only; nothing else changed; owner's „Да, сливай конечно” 2026-12-21). From fresh `origin/main` after both merges; emulator tests green in CI; compiled in rules-size-probe-c1939a (≈224.9 KB of 256 KB); „Deploy complete”. |
| Firestore rules, previous deploy | 2026-12-21 11:48 UTC | `817084b` (#1897 Kirjandi areng: new `essayResults/{id}` — staff of the card write, admin releases to family; learner/parent read only released results; nothing else changed; owner's „да, выкладывай” 2026-12-21). From the PR branch merged with `origin/main`; emulator test green; compiled in rules-size-probe-c1939a; „Deploy complete”. |
| Firestore rules, previous deploy | 2026-12-21 06:36 UTC | `2299475` (#1878 recording by contract: lessonRecordings create allowed unless student card recordingConsent == false; emulator 19/19; owner 2026-12-20 „Каждый урок можно записывать”). From fresh `origin/main`. |
| Firestore rules, previous deploy | 2026-12-21 00:05 UTC | `e201219` (#1877 rules compaction: `nd()`/`od()` shorthands for request.resource.data / resource.data, behaviour identical (reverse substitution gives the old file byte for byte), emulator 275/275 before and after; compiled 255 981 → 218 438 B; owner's „да” 2026-12-20). From fresh `origin/main`. |
| Firestore rules, previous deploy | 2026-12-20 09:17 UTC | `fa2ac1b` (#1852 Rollimäng: new `liveGames/{roomId}` + `roles|actions|key` subdocs — public game doc only for the open room's teacher to write, no living role public; a player reads/writes only his own role/move; key and others' roles teacher only; nothing else changed; owner's „Да, делай” 2026-12-20). From the PR branch merged with `origin/main`; compiled in rules-size-probe-c1939a (≈255.3 KB of 256 KB); emulator test green; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-18 UTC | `e571cbd` (#1821: new `studentCertificates/{certId}` admin only; nothing else changed; owner's „Делай” 2026-12-18). From the PR branch merged with `origin/main`; compiled in rules-size-probe-c1939a; CI green; „Deploy complete” | `firebase deploy --only firestore:rules,storage` |
| Firestore rules, previous deploy | 2026-12-18 20:55 UTC | `7ca0c09` (#1819: a teacher reads student/parent `users` docs only when their uid is in the server-kept `staffUids`; staff and own doc as before; clients cannot write `staffUids`; owner's request to check the system 2026-12-18). After the triggers deploy and the `staffUids` backfill (126 docs, backup in ~/.keelesepp-helpers/backups; check: 729 teacher–family pairs, 0 missing). From the PR branch merged with `origin/main`; compiled in rules-size-probe-c1939a; emulator suite green in CI; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-18 15:50 UTC | `c803a2b` (#1810–#1812: new `handoverCards/{cardId}` (admin + the card's teachers; the substitute reads a confirmed card of their own schedule entry until expiresAt and writes only the result), `pilots`, `ratingKeys` (admin only), `ratingSets` + `clips` + `ratings` (admin; two raters, own ratings, the other's after reveal); never the learner or the family; nothing else changed; owner's „макеты подходят, делай все три” 2026-12-18). From the PR #1812 branch merged with `origin/main`; compiled in rules-size-probe-c1939a; emulator tests green in CI; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-17 23:52 UTC | `09b5d1c` (#1792 sõnavararatas: new `learnerVocabWheel/{studentId}` read-only for admin + the card's teachers (`staffCanAccessStudent`), never the learner or the family; written only by the Mac transcriber (Admin SDK); nothing else changed; owner's „Включаем” 2026-12-18). From the PR branch merged with `origin/main`; compiled in rules-size-probe-c1939a (~250 KB of 256 KB); CI green; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-17 11:40 UTC | `97737e1` (#1766 V7 rollikaardid: staff-only `worksheetAssignmentKeys/{id}`; on a learner copy the learner may not set done/score/errorLog/completedAt; owner's „да, от меня, делай” 2026-12-17). From the PR branch merged with `origin/main` `529c06b`; compiled in rules-size-probe-c1939a (~249.4 KB of 256 KB); CI green; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-16 21:23 UTC | `9e7b5c2` (#1759 pedagoogika pilot: new `learnerObservations/{obsId}` — admin + the card's teachers only (`staffCanAccessStudent`), never the learner or the family; nothing else changed; owner's „Да” 2026-12-16). From the PR branch (main `c941a3f` + #1756–#1758); compiled first in rules-size-probe-c1939a; CI green; „Deploy complete”; live source = repo (Admin SDK compare) | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-15 17:12 UTC | `a835315` (#1737 „Tunni märkimine 2.0”: new `lessonStaffMarks/{lessonId}` staff-only and `practiceFocus/{studentId}` grammar weights; nothing else changed; owner's „Все да” 2026-12-15). From the PR branch merged with `origin/main` and #1727; compiled first in rules-size-probe-c1939a; CI green; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-15 10:37 UTC | `4485d0a` (#1751 „Salvesta Meet-tund”: `lessonRecordings` create also with `mode: 'meet'`, tracks exactly `['teacher','student']`; owner's „Да” 2026-12-15). From the PR branch merged with `origin/main`; compiled first in rules-size-probe-c1939a; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-15 09:14 UTC | `998d53e` (#1750 „Tingimused 2027”: `consent` bool on announcements; owner's „Делай” 2026-12-15). From the PR branch merged with `origin/main`; compiled first in rules-size-probe-c1939a; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-13 16:51 UTC | `ea4966f` (#1726 „Uudised”: `articleId` on announcements, `^[a-z0-9-]{0,64}$`; owner's „можно как превью для админа выложить”). From the PR branch merged with `origin/main`; compiled first in rules-size-probe-c1939a; emulator suite green in CI; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-12 01:08 UTC | `f1825c5` (#1715 „Salvesta tund klassis”: `lessonRecordings` create with `mode: 'classroom'`, one `room` track, the card's own teacher or admin, empty `studentUid`, consent required; owner's „все делай и выкладывай”). From the PR branch merged with `origin/main`; compiled first in rules-size-probe-c1939a; emulator suite green in CI; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-12 00:14 UTC | `415f926` (#1719 scope refactor: 80 helper functions moved into the match blocks that use them, 130 → 43 at database level, behaviour unchanged; Google started refusing the old ruleset „too complex to compile”; owner's „все делай и выкладывай”). From the PR branch merged with `origin/main`; compiled first in rules-size-probe-c1939a; financial-core emulator suite green; „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-09 14:19 UTC | `b291871` (#1657 „Kokkuvõte vanemale” speech: `parentSpeech/{studentId}` read by that card's parent and admin, write admin only; owner's „да, функцию отправки тоже выкатывай”). From a clean checkout of `origin/main`, „Deploy complete”; size checked first in rules-size-probe-c1939a (≈ 252 380 B) | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-09 13:58 UTC | `6fe6725` (#1652 „Harjuta õpilase enda lausetest”: `petLessonStats/{id}` update only by admin or the lesson's teacher, only the `hidden` map (≤ 10 keys, own uid, server time); `practice.own` key on the own users doc; owner's „Да, правила выкатывай”). From a clean checkout of `origin/main` (rules identical to `f23ef41`), „Deploy complete”; size checked first in rules-size-probe-c1939a (≈ 249 592 B) | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-06 ~15:3x UTC | `addbfdd` (#1572 board bookmark „Reegel”: `rule`/`gov` maps on board notes and studentNotes; owner's „Выкладывай”). From a clean checkout of `origin/main`, „Deploy complete”; size checked first in rules-size-probe-c1939a | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-05 07:08 UTC | `76398b1` (#1547 „Pank ise arvutab”: `ownerBankLines/{id}` owner-only, only category changes, no delete; `personalBank*`/`personalCashCents` on `ownerFinance/settings`; owner's „Да, делай”). From a clean checkout of `origin/main`, „Deploy complete”, live source = repo (Admin SDK compare) | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-04 evening | `c574385` (#1536 „Minu raha”: `personalCosts`/`personalBalance*` on `ownerFinance/settings`, `scope` on `ownerFinanceEntries`, owner only; owner's „Да, делай”). From a clean checkout of `origin/main`, „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-04 evening | `c21d855` (#1533 `ownerFinanceEntries/{id}` owner-only, no delete, for „Firma kuu” rows; owner's „Да, делай”). From a clean checkout of `origin/main`, „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-04 evening | `0a1b492` (#1531 `ownerFinance/{id}` owner-only for „Firma kuu”; owner's „Да, делай”). From a clean checkout of `origin/main`, „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-04 ~19:2x | `296aa4e` (#1529 `paysOwnerDirectly` bool on studentRevenuePlans; owner's „Да, всё сделай”). From a clean checkout of `origin/main`, „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-04 12:4x | `808ab7f` (comment-only change; deployed with the owner's „Да, деплой и релиз”). From a clean checkout of `origin/main`, „Deploy complete” | `firebase deploy --only firestore:rules` |
| Firestore rules, previous deploy | 2026-12-02 20:14 | `c674651` (#1453 Harjuta grammar results: `practice.grammar` key on the own users doc). From a clean checkout of `origin/main`, deploy complete, live ruleset = repo file | `firebase deploy --only firestore:rules` + Admin SDK ruleset compare |
| Storage rules (`storage.rules`) | 2026-12-22 10:45 UTC | `f930b86` (#1934 kuldkogum telefonis: `asrReview/{set}/**` loevad ainult adminid, `answers.json` kirjutavad ainult adminid, JSON < 3 MB). Fresh origin/main, „Deploy complete”. |
| Storage rules, previous deploy | 2026-12-22 06:02 UTC | `2324575` (#1915 õpilase oma heli: `lessonRecordings/{id}/studentLocal_NNN.webm` create-only by the recording's own student; owner's „Делаем” 2026-12-22). From fresh `origin/main`, emulator test green in CI, „Deploy complete” | `firebase deploy --only storage` |
| Storage rules, previous deploy | 2026-12-20 19:04 UTC | `3dc2a9b` (#1868 teacher lesson review: `lessonRecordings/{id}/teacher-review.json` + `teacher-review-response.json` and `teacherReviews/…/index.json` readable only by the recording's teacher and the owner; written by the Mac worker / teacher response; owner's „Я плюс учитель” 2026-12-20). From fresh `origin/main`, „Deploy complete” | `firebase deploy --only storage` |
| Storage rules, previous deploy | 2026-12-18 UTC | `e571cbd` (#1821: `student-certificates/{studentId}/{file}.pdf` admin only, PDF ≤ 10 MB, no overwrite). From the PR branch merged with `origin/main`, „Deploy complete” | `firebase deploy --only firestore:rules,storage` |
| Firestore indexes (`firestore.indexes.json`) | not recorded | — | `firebase firestore:indexes` (read-only) |
| Hosting — app (Vercel, crm.epkoolitus.ee) | 2026-11-28 10:26 release commit | `89455c3` `[deploy] Release 2026-11-28 10:26 UTC` (#1387 calendar quick mark shows at once) | release commit on main; Vercel status success; site answers 200 |

### Firestore rules size (limit 256 000 B compiled)

- 2026-12-20, `agent/rules-compact` (draft PR #1877, **not deployed yet**): main `89a5abd` (rules identical to `51c7fa0`) compiled **255 981 B** (19 B free) →
  **218 438 B** (**37 562 B free**). One mechanical change: every `request.resource.data` → `nd()` and `resource.data`
  → `od()` (two top-level helpers returning exactly those values). Proof of equivalence: substituting back and removing
  the helper block gives the old file byte for byte; full emulator suite 275/275 before and after, same test names.
  Guard: `functions/firestore-rules-shorthand.test.js` (part of `npm test --prefix functions`) fails on a new
  spelled-out `request.resource.data` / `resource.data`.
- 2026-12-21, `agent/speech-labels` (on top of #1877, not deployed): `speechLabels` rule +1 623 B → **≈ 220 061 B**
  (probe at 250 / 290 padding: base 261 590 vs new 263 213; ≈ 174 B a padding match).
- Measured in rules-size-probe-c1939a through the Rules API (the firebase CLI shows the refusal only as 409/503):
  ruleset + `PATCH releases/cloud.firestore` with N padding matches, read „actual: N bytes”; compare with the old file at
  the same N (base 300 → 307 833, new 300 → 270 290; base 1 → 256 150, base 2 → 256 319, so the base itself is
  256 150 − 169). `tools/rules-compile-probe/probe.sh --size` pads 700/800, which now breaks the separate 256 KB
  **source** limit — use the REST variant or ≤ 300 padding matches.
- What costs bytes (probe 2026-12-20): every identifier and string literal by its length, every occurrence (literals
  are not shared); a function body once + ~30 B per call; `let` / a parameter as cheap as a short name; comments and
  whitespace nothing. `hasOnly(L) && hasAll(L)` costs ~2× the list; `keys().size() == N` instead of the `hasAll` half
  is ~100 B cheaper (not applied yet).

## Cloud Functions

Full deploy of all functions 2026-11-09 15:39 from main **(inferred)** `a80a749`; single functions after that:

| Function | Last deployed | Commit |
| --- | --- | --- |
| staffOperationsApi | 2026-12-22 11:03 UTC | `b33f253` (#1935 laps ilma kontota liitub tunniga vanema konto kaudu: `/live/parent-join`, muudetud `/live/guest-link`). Fresh origin/main, „Deploy complete”. NB: release gate lasi #1935 väljalaske läbi enne seda deploy'd — kontrollida gate'i. |
| (none — no runtime change) | 2026-12-22 10:45 UTC | `f930b86` (#1934 changed only `functions/storage-rules-emulator.integration.js`; no function code changed, nothing deployed. Row added so the release gate accepts main.) |
| staffOperationsApi | 2026-12-22 09:59 UTC | `c5dd27b` (#1931 vanemate kaartide ühendamine: mergeParentAccounts + undo `parentMergeOperations`, abistav e-posti konflikt updateParentProfile'is, bootstrapCurrentAccount ei seo arhiveeritud vanemat uuesti). Fresh origin/main, „Deploy complete”. |
| (none — no runtime change) | 2026-12-22 06:02 UTC | `2324575` (#1915 changed only `functions/storage-rules-emulator.integration.js`; no function code or dependency changed, nothing deployed. Row added so the release gate accepts main.) |
| (none — no runtime change) | 2026-12-21 20:27 UTC | `69323d8` (#1881/#1880 changed only `functions/package.json` → the `test:emulator` list, `functions/firestore-rules-shorthand.test.js` and new `*.integration.js` tests; no function code or dependency changed, nothing deployed. Row added so the release gate accepts main.) |
| (none — no runtime change) | 2026-12-21 12:05 UTC | `a7caea3` (#1897 Kirjandi areng changed only `functions/package.json` → the `test:emulator` script list and a new `*.integration.js` test; no function code or dependency changed, so nothing was deployed. Row added so the release gate accepts main.) |
| financeApi | 2026-12-20 21:32 UTC | `f336671` (#1872 bank lines: manual „Seo arve/maksega” (choice.paymentIds, exact sum, no cash/advance/FIE), smarter matching — cancelled/unknown invoice no. keeps searching, same payer's entered payment before advance, sums 2–5 payments, date window −7…+10 days, one-word payer names; owner's „4 да” 2026-12-20). From fresh `origin/main`, „Deploy complete”. |
| (no deploy needed) | 2026-12-20 | `a02fdff` (#1852 Rollimäng: in `functions/` only the new emulator test `live-games-emulator.integration.js` and the `test:emulator` script in `functions/package.json` changed — no function code, nothing to deploy). |
| learnerEmailsTick | 2026-12-19 20:55 UTC | `b3dabaa` (#1841 announcement e-mail may carry its own text from `announcementEmails/<id>`). From the PR branch merged with `origin/main`, „Deploy complete”. |
| syncStaffUidsFromStudent, syncStaffUidsFromUser | 2026-12-18 20:50 UTC | `7ca0c09` (#1819 new triggers keeping `users.staffUids` in sync with the cards). From the PR branch merged with `origin/main`, „Deploy complete”. |
| handoverClipApi | 2026-12-18 UTC | `be50cd6` (#1818 new function: the learner's last ~20 s of speech for the handover card; admin + the card's teachers, the substitute only while the confirmed card is theirs; streamed, no rule change; owner's „Может слушать” 2026-12-18). From the PR branch up to date with `origin/main`, „Deploy complete”. |
| financeApi | 2026-12-18 16:10 UTC | `39398cd` (main after #1812 #1814; runtime same as before, only `functions/package.json` test script and two emulator tests changed — redeployed so the release gate matches main). Fresh `origin/main`, „Deploy complete”. |
| staffOperationsApi, sheetBuilderApi | 2026-12-17 11:40 UTC | `97737e1` (#1766 `/worksheet/submit`, role cards per learner; rebuilt sheet-kit). From the PR branch merged with main `529c06b`. |
| staffOperationsApi, sheetBuilderApi | 2026-12-17 11:31 UTC | `80ba09e` (main after #1764: V7 blocks in the learner copy, rebuilt sheet-kit `9446b7f`). From fresh main. |
| staffOperationsApi, sheetBuilderApi | 2026-12-17 10:44 UTC | `f6746fc` (#1765 learner copy without answers for shared sheet links, server-side check; rebuilt sheet-kit; owner's „то что готово выгружай” 2026-12-17). From the PR branch, up to date with main `1658868`. |
| financeApi | 2026-12-15 18:36 UTC | `f77aa62` (main after #1733 #1744 #1727 #1737; runtime same as the 10444fd deploy, only `functions/package.json` test script changed — redeployed so the release gate matches main). Fresh `origin/main`, functions npm test 777/777, „Deploy complete” |
| financeApi | 2026-12-15 17:04 UTC | `10444fd` (#1744 Kassa „− Maksin välja”: `cashLedger` type `payout`, `/cash/payout`, payouts in balances and `/cash/summary`; owner's „Все да” 2026-12-15). From the PR branch merged with `origin/main`, functions npm test 777/777, „Deploy complete” |
| staffOperationsApi | 2026-12-15 09:14 UTC | `998d53e` (#1750 „Tingimused 2027”: payer's consent on news, report counts; owner's „Делай” 2026-12-15). From the PR branch merged with `origin/main`, functions npm test 768/768, „Deploy complete” |
| all functions | 2026-12-14 ~18:5x UTC | `eb9bfae` (#1728 „Hinnakiri 2027”: `/price-list`, `/price-list/save`, price by `validFrom`/`priceHistory` on invoices and cash lessons, multi-course discount line; owner's „Да” 2026-12-14). PR branch merged with `origin/main` (functions on main were fully deployed at `482bd45`), `functions npm test` 767/767, „Deploy complete” |
| all functions | 2026-12-13 20:07 UTC | `482bd45` (#1730 security updates: protobufjs 7.6.6, gaxios 7.3.1, uuid override 11.1.1, firebase-functions-test removed; owner's „обновления безопасности ночью тоже”). From the PR branch merged with `origin/main`; functions npm test 754/754; „Deploy complete” |
| staffOperationsApi | 2026-12-13 16:51 UTC | `ea4966f` (#1726 „Uudised”: `articleId` normalised and returned to learners in `/mine`; owner's „можно как превью для админа выложить”). From the PR branch merged with `origin/main`, „Deploy complete” |
| languageApi | 2026-12-11 23:00 UTC | `5661a6d` (#1717 „Puuduta sõna” translation for a student or link guest in a lesson now, quota per user / per invitation; owner's „все делай и выкладывай”). From the PR branch merged with `origin/main`, „Deploy complete” |
| invoiceApi, sendInvoicePaymentReminders | 2026-12-10 15:12 UTC | `cc54ca3` (#1701 bilingual ET+RU payment reminders; owner's „да, выкладывай”). From a clean checkout of `origin/main`, „Deploy complete” |
| staffOperationsApi | 2026-12-09 14:19 UTC | `b291871` (#1658 „Saada vanemale”: `/parent-report/recipients` and `/parent-report/send`, admin only, sent only by the button, inline speech chart; owner's „да, функцию отправки тоже выкатывай”). From a clean checkout of `origin/main`, „Deploy complete” |
| staffOperationsApi | 2026-12-06 17:30 UTC | `0079ae1` (#1575 „Saada link” spoken answers: `/worksheet-link/guest/recording` → Storage `worksheetLinkAttempts/…`; owner's „Да”). From a clean checkout of `origin/main`, „Deploy complete” |
| all functions (`firebase deploy --only functions`) | 2026-12-05 ~13:00 EET | `da2cccd` (#1552 security patch bumps in functions/package-lock.json: websocket-driver 0.8.3, fast-xml-parser 5.12.1; owner's „Да, выложи функции”). From a clean checkout of `origin/main`, „Deploy complete” |
| sheetBuilderApi | 2026-12-04 12:4x | `808ab7f` (functions/generated/sheet-kit.cjs from 64237f6; owner's „Да, деплой и релиз”). From a clean checkout of `origin/main`, „Deploy complete” |
| financeApi, syncLessonTokens | 2026-12-02 22:51 | `534166d` (#1492 lesson token cost by paid lesson length). From a clean checkout of `origin/main`, „Deploy complete” |
| invoiceApi, financeApi, sendInvoicePaymentReminders | 2026-12-02 20:21 | `e8a392d` (#1490 invoices due on the 5th from 2027-01). From a clean checkout of `origin/main`, „Deploy complete” |
| staffOperationsApi | 2026-12-02 13:55 | `348782b` (#1488 group hour rate: `/rates` stores workGroupHourlyRateCents). From a clean checkout of `origin/main`, „Deploy complete” |
| autoMarkLiveLesson, staffOperationsApi, financeApi, invoiceApi, syncLessonTokens, learningSessionApi, learningProfileEvidenceApi, gcalApi | 2026-12-01 14:48 | `da78535` (security: #1472 auto-mark only own scheduled lesson, #1473 teacher ownership by teacherUid only, #1474 /gcal no internal error text). From a clean checkout of `origin/main`, „Deploy complete” |
| languageApi | 2026-12-01 11:33 | `5d1720f` (#1464 security: language routes only for an existing active school account). From a clean checkout of `origin/main`, „Deploy complete” |
| interactiveLessonApi | 2026-12-01 11:18 | `d778aea` (#1447 Vaheta roll: `asStudent` → staff gets a student's rights only on his own linked card). From a clean checkout of `origin/main`, „Deploy complete” |
| staffOperationsApi | 2026-11-29 21:02 | `d1ccb42` (#1418 Link õpilasele: `/sheet-link/staff/*`, `/sheet-link/guest/*`; also covers b931ade = package.json test script only). From a clean checkout of `origin/main`, „Deploy complete” |
| financeApi, staffOperationsApi | 2026-11-28 19:41 | `0d6c8e7` (#1287 Partnerid: `/accounting/partners`, `/accounting/partners/customers`, `/accounting/partners/import`; #1197 `/data-quality/relink` no longer 500 — `cleanRelationship`). From a clean checkout of `origin/main`, „Deploy complete” |
| manualInvoiceApi, invoiceApi, linkpayApi, sendInvoicePaymentReminders | 2026-11-28 09:32 | `da31f2a` (#1370 the invoice e-mail „sending” mark expires after 10 minutes). From a clean checkout of `origin/main`, „Deploy complete” |
| syncLessonTokens | 2026-11-28 08:00 | `20f84e8` (#1379 a failed lesson-token sync is tried again and recorded in „Vead”). From a clean checkout of `origin/main`, „Deploy complete” |
| manualInvoiceApi, invoiceApi, linkpayApi, sendInvoicePaymentReminders | 2026-11-27 20:45 | `38766a5` (#1362 „Lisa arve”: `subject` / `noSubject` in `/create`; PDF takes no card subject for a „Muu” invoice). Deployed from the PR branch = `a23f9c1` main + this PR, „Deploy complete” |
| financeApi | 2026-11-27 21:35 | `5d9d7a3` (#1366 aged debt: an old invoice marked „Makstud” by hand, with no payment records, is not a debt). Deployed from the PR branch = `f332a57` main + this PR, „Deploy complete” |
| financeApi | 2026-11-26 12:35 | `90b5160` (#1353 Minu kassa: õpetaja märgib saadud sularaha, `/cash/teacher-receipt`; `source: "teacher"` raamatupidamisest väljas) |
| financeApi | 2026-11-19 ~15:0x | `05884e2` (#1285 `/accounting/entries/documents` — fail kandele) |
| financeApi, invoiceApi, linkpayApi, manualInvoiceApi, sendInvoicePaymentReminders, syncLessonTokens, staffOperationsApi | 2026-11-18 13:2x | `cd0e70a` (#1264 Õppesuunad individuaalne / grupp — group price, group packages, card merge) |
| financeApi | 2026-11-12 10:27 | `f372e75` (#1212 unmark package lesson, #1213 credited invoices) |
| invoiceApi, linkpayApi, manualInvoiceApi, sendInvoicePaymentReminders | 2026-11-12 10:27 | `f372e75` (#1213 credited invoices don't block the month / take payments) |
| syncLessonTokens | 2026-11-10 19:16 | `8a37c40` (#1202: cash-paid lesson takes no token) |
| languageApi | 2026-11-10 16:30 | `b0b88d9` (inferred; #1196 forms-lookup-parallel) |
| autoMarkLiveLesson | 2026-11-09 22:39 | `4e83ed1` (inferred; #1185 fast-marking) |
| staffOperationsApi | 2026-11-09 22:12 | `68bb49b` (inferred; #1183 weekly-unmarked-teachers) |
| weeklyUnmarkedLessonsDigest | 2026-11-09 22:12 | `68bb49b` (inferred; #1183) |
| websiteLeadApi | 2026-11-09 20:42 | `000d45d` (inferred) |
| gcalApi, interactiveLessonApi, learnerEmailsTick, learningProfileEvidenceApi, learningSessionApi, lessonDraftsApi, liveTurnApi, metaMessagingApi, notifyHomeworkCreated, notifyPendingAccount, purgeCardTrash, queueLearnerExerciseReviewEmail, queueLearnerScheduleEmail, queueLearnerWorksheetReviewEmail, refreshSchoolAssistant, sheetBuilderApi, syncAllCalendars, syncGroupToGoogleCalendar, syncRoomBooking, syncScheduleToGoogle, systemHealthDigest, systemHealthTick, taxFormApi, teacherScopeMigrationApi | 2026-11-09 15:39 (full deploy) | `a80a749` (inferred) |

A function changed on main after its row above is **not live** — compare with
`git log --oneline <commit>..origin/main -- functions/` before telling anyone a server fix is out.

## Log

Newest first. One line per deploy: date UTC · target(s) · commit · who · note.

- 2026-12-14 ~18:5x · functions (all) · `eb9bfae` · Claude (owner 2026-12-14: „Да”) · #1728 Hinnakiri 2027 + multi-course discount
- 2026-12-10 15:20 · functions:invoiceApi,sendInvoicePaymentReminders · `cc54ca3` · owner · bilingual ET+RU payment reminders (#1701)
- 2026-12-02 22:51 · functions:financeApi,functions:syncLessonTokens · `534166d` · Claude (Oleksiy bug 2026-12-02, urgent) · #1492 token cost by paid lesson length
- 2026-12-02 20:21 · functions:invoiceApi,functions:financeApi,functions:sendInvoicePaymentReminders · `e8a392d` · Claude (owner 2026-12-02: „да, делай с января”) · #1490 due day 5 from January 2027
- 2026-12-02 20:14 · firestore:rules · `c674651` · Claude (owner 2026-12-02: „да, начинай”) · #1453 Harjuta Minu vead + grammar topics + Kontrolltöö (`practice.grammar`)
- 2026-12-02 13:55 · functions:staffOperationsApi · `348782b` · Claude (owner 2026-12-02: „делай вторую ставку”) · #1488 second rate for a group hour
- 2026-12-01 16:58 · firestore:rules · `47df8bd` · Claude (owner 2026-12-01: „1 вариант”) · #1483 substitutes only via admin „Asendab”
- 2026-12-01 15:48 · firestore:rules · `82cbdb8` · Claude (owner 2026-12-01: „Только админ менять может”) · #1480 parentEmail / guardianEmail / parentContacts only admin
- 2026-12-01 14:48 · functions (8) + firestore:rules + storage · `da78535` · Claude (owner 2026-12-01: „Исправь всю безопасность”, „делай”) · security round 1: #1472 #1473 #1474 #1476 #1477
- 2026-12-01 11:33 · functions:languageApi · `5d1720f` · Claude (owner 2026-12-01: „Исправь всю безопасность”) · #1464 EKI/TartuNLP routes no longer open to bare Firebase Auth sign-ups
- 2026-12-01 11:18 · firestore:rules + storage + functions:interactiveLessonApi · `d778aea` · Claude (owner 2026-12-01: „Моего разрешения ни на что не нужно”) · #1447 Vaheta roll (staff studies in own student card); rules size unchanged
- 2026-11-29 21:02 · functions:staffOperationsApi · `d1ccb42` · Claude (owner: „Давай”) · #1418 shared sheet link without login (quick version, parts 1–2)
- 2026-11-29 20:16–20:40 · data: curriculumLessons, all courses synced to code · `023fcf3` · Claude (owner: „Первично курсы должны совпадать с кодом”) · 1349 sheets a2/b1/b2/b1noor/ek9/c1/en + 34 math sheets republished as the next version (old versions kept, started work untouched); published-drift after: 761/806 match
- 2026-11-29 19:xx · data: curriculumLessons/tt6-proov-01 (create-only) · after #1407 · Claude (owner: „1407 проверяем и выпускаем”) · tasemetöö mock 6. klass, A2 curriculum, 2 sheets
- 2026-11-29 14:5x · hosting (release.yml, skip_deploy_check) · `48d3955` · Claude (owner: „да, правила тоже деплой”) · #1415 Tasememõõt + #1416 Tõlkekeel after the rules deploy `2c0cc98`; the gate stopped on functions source b931ade, which is only `functions/package.json` `test:emulator` (two emulator test files added) — no runtime change, so no functions deploy. Scheduled releases stay stopped by the gate until the next real functions deploy row (sheet-link PR)
- 2026-11-29 14:40 · firestore:rules · `2c0cc98` · Claude (owner: „да, правила тоже деплой”) · #1415 Tasememõõt + #1416 Tõlkekeel; ≈590 B of rules space left — free space (#1377) before the next rules change
- 2026-11-28 23:4x · hosting (release.yml) · `3ff472f` · Claude (owner: „Да” to all three) · #1399 all pictures black-white-blue (variant B #5B93EE / #E4EEFF), #1400 kids course fixes after the methodist review, #1402 Harjuta stage 1; no rules / functions change
- 2026-11-28 23:5x · data: curriculumLessons k56/k67/k11 (44 lessons) · `0f63031` · Claude (same „Да”) · 132 sheets republished as the next version after #1400 (old versions kept), plan texts `roadmapVersion 2026-11-28.3`
- 2026-11-28 2x:xx · data: finance fixes · — · Claude (owner: „1. Да”, prices „24 евро и у одной ученицы 20”, „сверь по фактическим поступлениям”) · `studentRevenuePlans` created (create-only) for 6 Sunday-group children (24 €/lesson, 120 min, `billingMode: actual`, `groupPrices["Eesti keel"]`); student A 7 € → 20 € (old price kept in `priceHistory`); invoice KS-2026-142 `due` 15.11 → 30.11 (`dueHistory` kept; the invoice is real — weekly invoices, all earlier ones paid); parent B: no change (her lessons bill student C 25 €, no teacher pay — owner); student D double 150 € (manual payment + bank advance, one bank receipt) left to the accountant, e-mailed; each write with an `activityLog` entry
- 2026-11-28 20:2x · data: curriculumLessons k56-001…012, k67-001…012, k11-001…020 · `00d36d1` · Claude (owner: „Делай” after the screenshots of #1397) · 132 sheets republished as the next version (old versions kept in `worksheetVersions`), 44 lesson plan texts (`description`, `roadmapVersion 2026-11-28.2`) updated; no sheet had someone else's edits; no site release needed
- 2026-11-28 19:40–19:41 · Firestore rules + functions financeApi, staffOperationsApi · `0d6c8e7` · Claude (owner: „Сливай готовые, делай то что хотела бухгалтер”) · #1287 Partnerid, #1197; both „Deploy complete”; hosting released after this entry is merged
- 2026-11-28 10:26 · hosting (release.yml) · `89455c3` · Claude (owner OK „Да, выпускай”) · #1387; the first release through the deploy gate of #1385 — its step logged „Rules and functions on main match the deploy ledger (rules 8289b26, storage 00e3eae)”; Vercel success, site 200. No rules / functions change
- 2026-11-28 09:56 · Firestore database `(default)` · — · Claude (owner: „включи защиту от удаления”) · delete protection ENABLED (checked after the change); 09:53–10:08 trial restore of backup `84ca3854` into `restore-test`, compared by counts and deleted — docs/BACKUP_RESTORE.md
- 2026-11-28 09:34 · hosting (release.yml) · `a263291` · Claude (owner OK „Сливай и выпускай, когда CI пройдёт”) · #1369, #1371 (+ #1370 server side below); after the functions deploy; Vercel success, site 200. Earlier the same day releases 07:58, 08:34, 09:01 and 09:20 UTC were not made in this session
- 2026-11-28 09:32 · functions manualInvoiceApi, invoiceApi, linkpayApi, sendInvoicePaymentReminders · `da31f2a` · Claude (owner OK, same message) · #1370; CI green on the PR's merge commit `81e1118`; „Deploy complete”; rules unchanged. Not tried with a real invoice e-mail
- 2026-11-28 08:00 · function syncLessonTokens · `20f84e8` · Claude (owner OK „Да, выкладывай”) · #1379 retry of a temporary error + a record in `clientErrors` when the sync still fails; `npm test` 688 / 0 on that commit, `firebase deploy --only functions:syncLessonTokens` from a clean checkout of `origin/main`: „Deploy complete”, UpdateFunction finished 08:00:08 in the function log. No rules / hosting change. Not yet seen: a real lesson mark after the deploy (no run in the log by 08:01). Rollback: the same command from `e7d4cb7`
- 2026-11-28 06:45 · Firestore rules · `8289b26` · Claude (owner OK „проверь переключатель и выкладывай, когда CI пройдёт”) · #1375 legacy teacher-by-name mode removed; before the deploy production `securityMigrations/teacherUidV1.readEnforced` read: `true` since 2026-08-05; CI green on `678825c` (same rules file); `firebase deploy` 503 at `:test`, then released through the Rules API with retries; live = repo verified; previous ruleset `fa91f7cc` (rollback: release it again). No hosting / functions deploy needed
- 2026-11-28 06:08 · Storage rules · `00e3eae` · Claude (owner OK „Да, выкладывай”) · #1373 teacher scope on student folders (`homework`, `worksheet-submissions`, `student-worksheets`, `lessons`, `whiteboards`); compiled, „Deploy complete”; no hosting release needed. Rollback: `storage.rules` of `711f78a` + `firebase deploy --only storage`. Open: a teacher has not yet checked a homework file and a board picture on the live site
- 2026-11-27 21:17 · hosting (release.yml, run 46068122691) · `f332a57` · Claude (owner OK) · #1361 Kursused ja EHIS (`/taienduskoolitus`), after the Firestore rules below; Vercel success 21:18; the page opens for the admin with the empty state, no permission error
- 2026-11-27 20:52 · Firestore rules · `d024acb` · Claude (owner OK) · #1361 Kursused ja EHIS: `match /trainingCourses`; first tries 20:34–20:43 refused („Total size of compiled executables must be smaller than 256000 bytes (actual: 256050 bytes)”, shown by the CLI as 503 / 409), then four redundant `allow read, write: if false` matches removed (owner OK) and released through the Rules API; live = repo verified
- 2026-11-18 13:31 · hosting (release.yml) · `9d7c925` · Claude (owner OK) · #1264 group / individual directions UI, #1265 k04 + table-cell fix, B1→B2 modules 3–4; after the rules + functions below; Vercel success
- 2026-11-18 13:2x · functions financeApi, invoiceApi, linkpayApi, manualInvoiceApi, sendInvoicePaymentReminders, syncLessonTokens, staffOperationsApi · `cd0e70a` · Claude (owner OK, owner re-logged firebase) · #1264; „Deploy complete”. First attempt earlier the same day failed on expired CLI credentials (nothing deployed); release.yml was disabled meanwhile and re-enabled after
- 2026-11-18 08:13 · Firestore rules · `cd0e70a` · Claude (owner OK) · #1264 `studentRevenuePlans.groupPrices`; two transient 409/503 errors before success; live = repo verified
- 2026-11-18 07:59 · hosting (release.yml) · `b54b56b` · Claude (owner OK) · B1→B2 modules 3–4 audio; the earlier release commit `b0fda14` (2026-11-17 09:54) got no Vercel build — check Vercel deployments after every release

- 2026-11-13 19:38 · hosting (release.yml) · `f412447` · Claude (owner OK) · Õpik free layer: lines and arrows (#1221); no rules / functions change; Vercel success
- 2026-11-14 08:30 · hosting (release.yml) · `9b8eb19` · Claude (owner OK) · Õpik free layer: text box typed on the sheet (#1223); no rules / functions change; Vercel success
- 2026-11-14 09:36 · hosting (release.yml) · `0242717` · Claude (owner OK) · Õpik free layer: text font / alignment / colour (#1225), snapping guides (#1226), Lehel buttons + see-through + shadow (#1227); no rules / functions change; Vercel success
- 2026-11-14 10:35 · hosting (release.yml) · `0222a65` · Claude (owner OK) · Õpik free layer: select several items (#1229); no rules / functions change; Vercel success
- 2026-11-14 11:13 · hosting (release.yml) · `ca10964` · Claude (owner OK) · Õpik free layer: selection frame (#1231); no rules / functions change; Vercel success
- 2026-11-14 11:34 · hosting (release.yml) · `1acbc08` · Claude (owner OK) · Õpik free layer: copy to another page, clipboard (#1232); no rules / functions change; Vercel success
- 2026-11-14 11:54 · hosting (release.yml) · `f5f3ac7` · Claude (owner OK) · Õpik free layer: speech bubble, star, sticker, ribbon (#1233); no rules / functions change; Vercel success
- 2026-11-14 12:54 · hosting (release.yml) · `3ee73c5` · Claude (owner OK) · Õpik free layer: crop a picture (#1235); no rules / functions change; Vercel success
- 2026-11-14 14:50 · hosting (release.yml) · `1738c4d` · Claude (owner OK) · Õpik free layer: behind the text, ready layouts (#1237); no rules / functions change; Vercel success
- 2026-11-14 23:35 · hosting (release.yml) · `a353bff` · Claude (owner OK) · Vestlusklubi 10–12 a, 12 meetings (#1240); no rules / functions change; Vercel success
- 2026-11-15 00:18 · hosting (release.yml) · `7ab4a91` · Claude (owner OK) · Vestlusklubi 10–12 a: 5 modules × 4 meetings, three review rounds (#1241); no rules / functions change; Vercel success. Data: curriculumLessons k11-001…012 updated, k11-013…020 created (no assignments existed)
- 2026-11-15 11:59 · hosting (release.yml) · `dbdf512` · Claude (owner asked to apply the teacher's feedback) · Vestlusklubi: harder words, sentence frames, pair tasks (#1243); no rules / functions change; Vercel success. Data: curriculumLessons k11-001…020 sheets updated in place (checked first: last version was ours, no teacher edits)
- 2026-11-13 18:41 · hosting (release.yml) · `4770aae` · Claude (owner OK) · editor: up to 3 pictures in a text / reading text (#1218), Õpik „Vaba kiht” (#1219); no rules / functions change; Vercel success
- 2026-11-13 13:50 · hosting (release.yml) · `df8797f` · Claude (owner OK) · A2 lesson a2-l05 with its listening audio (#1216); Vercel success, audio URL 200
- 2026-11-12 10:27 · functions:financeApi,invoiceApi,linkpayApi,manualInvoiceApi,sendInvoicePaymentReminders · `f372e75` · Claude (owner OK) · Fable fixes T2 (#1212) and D4/D6 (#1213); „Deploy complete”; rules unchanged; hosting released after with #1210, #1211, #1214
- 2026-11-11 15:32 · firestore:rules · `8a9cb61` · Claude (owner OK) · Õpik: teachers save, only admin publishes (#1207); verified equal to main; hosting released 19:04 after GitHub runner outage (sheet-layout job) — layout suite run locally 31/31
- 2026-11-11 12:35 · firestore:rules + functions:financeApi · `21b204b` · Claude (owner OK) · teacher cash box „Minu kassa” + hand-over (#1204); rules verified equal to main; hosting released after (12:43)
- 2026-11-10 19:18 · firestore:rules · `8a37c40` · Claude (owner OK) · privacy fixes #1200 + cash in Toimus #1202; verified equal to main
- 2026-11-10 19:16 · functions:financeApi, functions:syncLessonTokens · `8a37c40` · Claude (owner OK) · cash in Toimus, server respects cashPaid (#1202). Note: the hosting release 19:13 went out ~5 min before these (rules API 503) — the release must wait for rules/functions deploys.
- 2026-11-10 17:03 · functions:financeApi · `9f171eb` (inferred) · owner · cash for lessons (#1198)
- 2026-11-10 17:01 · firestore:rules · `6719bcf` · owner · `lessons.cashPaid` (#1198); verified equal to main
- 2026-11-10 16:30 · functions:languageApi · `b0b88d9` (inferred) · owner · EKI forms in parallel (#1196)
- 2026-11-09 22:39 · functions:autoMarkLiveLesson · `4e83ed1` (inferred) · owner
- 2026-11-09 22:12 · functions:staffOperationsApi,weeklyUnmarkedLessonsDigest · `68bb49b` (inferred) · owner
- 2026-11-09 20:42 · functions:websiteLeadApi · `000d45d` (inferred) · owner
- 2026-11-09 15:39 · functions (all) · `a80a749` (inferred) · owner · full deploy
