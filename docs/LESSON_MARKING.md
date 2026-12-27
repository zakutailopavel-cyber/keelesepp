# Lesson marking („Märkimata tunnid”, fast marking)

Owner goal (plan until 2026-12-04): a teacher marks a past lesson in ~10 seconds on a phone; fewer than 20 lessons stay
unmarked. This file is the contract for what „unmarked” means and for every path that writes a mark.

## One definition of „unmarked”

Code: `crm-v2/src/features/calendar/unmarkedLessons.js` — `markingSplit` (and its thin wrapper `unmarkedLessons`).
Every count and list uses it: the calendar header badge and the phone button „Märgi tunnid (N)”, the page
`/calendar/markimata`, the dashboard tile / card / attention line / teacher nudge and the phone button, the bell
reminder, the admin's menu badge (`unmarkedLessonsService.count`), „Õpetajate koormus” (`teacherLoad`). The weekly
e-mail digest (another branch) must use the same function.

- **Window**: from `MARKING_START` (= `'2026-11-01'`, owner decision 2026-11-09) up to **yesterday**. Today never
  counts. Lessons before the start are not changed or deleted — only not counted. The admin sees them under the small
  link „Vanemad (enne 1.11): N” on the page (`?vanemad=1`, the 60 days before the start: `olderWindow`). Changing the
  start is one constant (later possibly an admin setting).
- **Counted**: a past planned 1:1 occurrence (one-off or weekly series) without a journal record
  (`findUnmarkedLessons`: a `lessons` record for that schedule id and date, the entry's `lessonEntryId`, or a record of
  that student and teacher at about that time).
- **Group lessons (2026-12-25, `unmarkedGroupLessons`, kind `'group'`)**: a past planned occurrence of an active group
  (`groupCalendarEvents`, the teacher of that period) where **not one** member has an attendance mark
  (`lesson.attendance['<studentId>_<date>']`), an attendance record (`lessons` with `groupId` + `groupLessonId` + date)
  or an older record of a member with this teacher at about that time. A partly marked lesson is not listed (the member
  list is today's). Callers pass `groups` (the service reads `groupsService.list`; the calendar badge and
  „Õpetajate koormus” pass theirs; the dashboard tile/card and `useTodaySignals` do not have groups yet → their number
  can be lower by the group lessons). The page shows „Grupp · <name>”, „N õpilast”, badge „Grupitund” and one button
  „Märgi kohalolu” → `/calendar?lesson=<occurrenceId>|<date>` (the attendance sheet); never the 1:1 buttons, never in
  „Märgi kõik selle päeva tunnid toimunuks”; chip „Grupitunnid”. In „Vajab admini” a group row has only „Ava” (its
  teacher is changed in Grupid, not on a calendar entry). The weekly e-mail (`teacher-unmarked-digest-core.js`) still
  counts 1:1 only.
- **Excluded** (never counted, never shown to a teacher; the admin sees them in „Vajab admini” with the reason):
  | reason | when | fix on the page |
  |---|---|---|
  | `no-teacher` | the entry has no `teacherUid` | „Määra õpetaja” (patches `teacherUid` + `teacher` on the entry; a series as a whole) |
  | `teacher-gone` | the `teacherUid` is not an active admin/teacher account (disabled, in the trash, removed) — admin view only, needs the staff list | „Lõpeta sari” (series) / „Määra õpetaja” |
  | `student-archived` | the student card is archived (`active: false`) or in the trash | „Lõpeta sari” (series) / „Tühista” (one-off) |
  | `period-closed` | the day is in `financialLockedDates` | none here — corrections go through Finantsid |
  Only known facts exclude: without a staff list nobody is „gone”; a card not in the archive list counts.
- A teacher's view (`teacherUid` passed) lists exactly his entries: an entry without a teacher is never shown to every
  teacher (it was before).
- „Lõpeta sari” sets `endDate` = the day before the first listed occurrence of that series; it keeps the old value in
  `seriesEndedPreviousEndDate` (+ `seriesEndedAt`, `seriesEndedBy`) and offers a 5-second undo
  (`unmarkedLessonsService.restoreSeriesEnd`). Nothing is deleted; marks are not touched.

Loading (`crm-v2/src/services/firebase/unmarkedLessons.js`): the admin reads every weekly series
(`recurring == true`) plus one-off entries from the start of the „Vanemad” window (`date >=`) instead of the whole
schedule, the marks by `date >=`, and the context (`context()`: archived cards, staff accounts, `financialLockedDates`
from the window start; shared in flight). A teacher reads his own entries and marks (the rules need the `teacherUid`
filter). The page shows the rows first, then adds the Live Classroom evidence (`withEvidence`).

## Finance gate „Märkimata tunnid: N” (2026-12-25)

A lesson left „Planeeritud” is billed as planned and never corrected (`monthlyBilling.correctionFor` keeps
`balance.expected` open), so the month's recalculation is wrong. Two admin steps now check first
(`crm-v2/src/features/finance/UnmarkedGate.jsx`, data `unmarkedLessonsService.forRange({ from, to })` = `markingSplit`
of that range, 1:1 + groups, no Live evidence; per teacher `unmarkedByTeacher`; decision `unmarkedGateState`):

- **„Sulge kuu”** (`FinancialPeriodPanel`, range = the month, `monthRange`): the dialog lists „Märkimata tunnid: N” per
  teacher with „Märgi tunnid →” (`/calendar/markimata?opetaja=<name>`; a month before `MARKING_START` → `?vanemad=1`).
  „Sulge ja lukusta” stays disabled until N = 0, or „Sulgen ikkagi” is ticked with a reason ≥ 5 characters. The check
  (`unmarkedAuditCheck`: count, groupCount, from, to, checkFailed, teachers [uid, name, count], override,
  overrideReason — no students) goes as `unmarkedCheck` to `/financial-periods/close`; the server
  (`functions/period-close-unmarked.js cleanUnmarkedCheck`) refuses N > 0 without the override reason (400) and stores it
  in `financialPeriodClosures/{id}.unmarkedCheck`, `financialPeriods/{month}.closeUnmarkedCheck` and the
  `financialAudit` entry (`unmarkedCheck`, `unmarkedOverride`). An older client without the field still closes
  (`unmarkedCheck: null`). The server does **not** count again (no calendar expansion there).
- **Kuuarved** (`MonthlyInvoicePanel`, range = the month before + the billing month, `billingCheckRange`): the same box
  above the footer; „Koosta kõik” / „Koosta ja saada” are disabled until N = 0 or „Koostan ikkagi” + reason; the
  override writes `activityLog` `finance.unmarked_override` (admin / finance read only) before the first invoice.
- A failed check (e.g. the accountant cannot read the schedule) counts as unknown: only with the reason.
- The daily reminder stays the in-CRM one (bell + home banner, `unmarkedLessonsService.reminder`, owner 2026-11-09 „НЕ
  письмом”); it now includes the teacher's group lessons. No new e-mail or paid service.

## Marking paths (all write the same record)

Every mark is `lessons/schedule_<scheduleId>_<date>_<studentId>` with `accountingSource: 'crm_v2'` (→
`syncLessonTokens`, invoices, payroll), written in one transaction with the one-off entry's status and an
`activityLog` entry, refused by the rules in a closed period (`financialDateOpen`), reversible with „Paranda märge”.
„Puudus, ei teatanud” (`Puudus_eta`, billable) is never a default anywhere.

1. Calendar lesson panel / side drawer: `lessonActions.markOccurrence` → `lessons.completeFromSchedule`.
2. Phone calendar agenda (≤ 760 px): past planned 1:1 rows have `Toimus ✓` and `Puudus ▾` (teatas ette → `Puudus_p`,
   ei teatanud → `Puudus_eta`) inline, ≥ 44 px (`QuickMarkButtons.jsx`); a 5-second undo (`lessons.removeMark`). Past
   group rows have „Kohalolu”, which opens the panel on the attendance sheet (groups stay manual).
3. „Märkimata tunnid”: oldest first, grouped by day, the same buttons, the 5-second undo, „Märgi kõik selle päeva
   tunnid toimunuks” (a confirm list, then one `completeFromSchedule` after another; stops at the first refusal). The
   admin also has „Märgi Live-tunnid toimunuks (N)” for the rows with Live evidence (same confirm + sequence).
4. Live Classroom → **server** (`functions/live-auto-mark.js`, trigger `autoMarkLiveLesson` on
   `liveLessonInvitations/{id}` update; v2 2026-12-22, owner „если ученик зашел на урок через сайт, то урок бы
   отмечался”, **tightened on purpose after a second-opinion review**). Only 1:1 rooms going `accepted → closed`; never a
   group room (`roomKey` ≠ invitation id) or a group entry; never „Puudus_eta”.
   - **Session** (`sessionOf`): the student's closed 1:1 rooms with the same teacher less than 30 min apart are one
     session (reconnects). Length = the union over the session of the overlap of teacher presence
     (`createdAt…closedAt`) and student presence (`respondedAt…closedAt`; the closing room without `closedAt` ends at the
     trigger time). The invitation carries no finer presence, so a student who dropped out early still counts until
     the room closed.
   - **Decision** (`heldDecision`): `endMark: 'skip'` always wins (also an earlier `'skip'` in the session when this room
     has no mark). `endMark: 'held'` (end panel „Märgi tund kalendris toimunuks”) = held. No end mark (tab closed):
     held only when the session is 20…180 min (`short-call` / `stale-room` otherwise), and not when another room of the
     session was ticked or already auto-marked (`session-marked`).
   - **After „märgi” (`held`)** links in this order (`via`): (a) `schedule` — `scheduleId` + `occurrenceDate`, the
     teacher's own entry (`other-teacher`), planned; (b) `window` — the one planned lesson with this teacher ±3 h of the
     session start (several → `ambiguous`); (c) `marked-unbilled` — a **one-off** entry of this student + teacher that
     date (±3 h or the linked `scheduleId`) already „Toimunud” but without a `lessons` record → the record with the
     calendar's id; (d) `ad-hoc` — no entry of this student with this teacher on that date at all (any time, any status:
     a cancelled / absent / excluded / later lesson → `no-link`), the card's own teacher (`teacherUid` / `teacherUids`,
     else `other-teacher`), a real `respondedAt` → one transaction creates `schedule/live_<first room of the session>`
     in the calendar's create shape (`recurring: false`, Tallinn date/time of the session start, `day`, `duration` =
     the card's standard lesson `studentRevenuePlans/<studentId>.lessonMinutes` (else 60) — never the call's length, so
     a long call is not billed as a longer lesson, `online: true`, `roomId: ''`, subject as
     `calendarView.lessonSubjectOf`, status „Toimunud”, `source: 'live-classroom'`, `scheduleVersion: 2`, `createdAt` =
     the date, `createdAtIso`, `updatedAtIso`, `createdBy: 'server'`, `liveAdHoc: true`, `liveInvitationId`) + record.
   - **Without „märgi” (call length only)**: only an unambiguous link — (a) planned, or (b) exactly one planned lesson
     with this teacher within **±90 min**. No (c), no (d): when the day has no lesson with this teacher at all, nothing
     is written except the teacher's question, activityLog `activityLog/liveConfirm_<first room>` type
     `lesson.auto_mark_needs_confirm` („Был звонок с <ученик> <дата> <время> (<N> мин), урока нет в календаре — отметь,
     если урок был.”, `teacherUid`, `meta.invitationIds`), result `needs-confirm`; a reconnect rewrites the same doc.
   The record is `live-auto-mark-core.js lessonRecord` (status „Toimunud”, the summary's note, `liveAutoMarked: true`,
   `liveInvitationId`), plus a one-off schedule status, activityLog `lesson.completed`. A call-length, (c) or (d) mark
   adds activityLog `lesson.auto_marked_live` (`teacherUid`, „✅ Отметил урок с … (по звонку на сайте, N мин). Если урока
   не было — сними отметку в календаре.”, `meta.via / byCall / minutes / adHoc`). There is no server-side Telegram
   outbox for teachers, so both notices stay in the activity log. It skips: an existing record (same id, or a record of
   that student that day for this lesson — `alreadyMarked`), a closed day, an archived card. One session never gets two
   marks (same lesson id; ad-hoc id from the first room; `session-marked`). The result is written back to the
   invitation as `autoMark { status, reason, lessonId, adHoc, via?, at }`. The old localStorage handoff
   (`lessonHandoff.js`) stays as the fallback; when the calendar then finds the server's record it only adds the
   worksheet topic and the note (`updateDetails`). A teacher who marks by hand later gets `alreadyMarked` from
   `completeFromSchedule` (same id) — never a second record; a wrong auto mark is changed / removed in the calendar.

## 24-hour rule, „Kes tühistas?” and who asked for a move (#1963, `agent/late-cancel-2`)

Published rule (tingimused §5, since 22.12.2026): a notice ≥ 24 h before the lesson → `Puudus_p` (not charged); later
or none → `Puudus_eta` (charged). Code: `crm-v2/src/features/calendar/lessonCancellation.js`.

- **„Ei saa tulla?” notice of absence** (`ChangeRequestsPanel`, `CalendarPage.absentChangeRequest`): hours are computed
  when the teacher decides, from `createdAtServer` (Firestore server time; the rules accept it only `== request.time`),
  else the device `createdAt`, else the stored `late` flag (`requestNotice`). Late → `Puudus_eta`; the admin only may
  „Erand: ei arvesta tasu” with a reason → `billingWaived: true` + `billingWaivedReason|By|At` on the record.
- **Absence records** (`lessons`): `cancelledBy` (`'student' | 'teacher' | 'school'`) and `noticeHours` when known. A
  hand-marked „Puudus” (`completeFromSchedule`, `changeMark` to an absence) is `cancelledBy: 'student'` without a
  question (an absence is the student's; marking stays one tap). Back to „Toimunud” clears it (`null`).
- **„Tühista tund”** (one-off, one date of a series, a group date): required „Kes tühistas?” (`ConfirmHost.askChoice`).
  One-off `schedule`: `cancelledBy`, `noticeHours`, `cancelledAt`, `cancelledByUid`. Series date:
  `schedule.cancellations.<date>` with the same fields. Group date: the group lesson's `cancellations.<date>`. Undo
  clears them. Under 24 h the question reminds that a student's late cancellation is „Puudus, ei teatanud”.
- **Moves**: accepting a student's proposed time stores `movedBy: 'student'`, `movedNoticeHours` (from the request),
  `movedAt`, `movedByUid` on the moved lesson (one-off entry, or the new one-off copy of a series date). A calendar
  drag of a 1:1 lesson within the last 24 h before it (`moveNeedsWho`, not past lessons, not groups, not „all following”)
  asks „Kes palus tõsta?” in the move dialog and stores the same fields. Earlier planning drags ask nothing.
- Old records are never rewritten; the fields are simply missing (unknown).

## The topic a mark writes (2026-12-10, `docs/SYSTEM_MAP.md` fix 4)

Before: of 315 marks in a month 142 had a course lesson, 65 only a text, 108 no topic — the calendar's one-tap button
wrote its suggestion, the dashboard / „Märkimata tunnid” / „Täna” buttons wrote nothing, an absence from the phone
agenda wrote „Individuaalne tund”. Now one rule:

- **Lesson panel** (paths 1): what the teacher sees there (picked, or the pre-selected suggestion) → `topicSource: 'panel'`;
  a topic changed later („Muuda”) also `'panel'`.
- **Every one-tap „Toimunud”** (path 2 and 3, the dashboard „Märkimata tunnid”, „Täna” Toimus): the calendar's
  suggestion (`calendar/lessonTopic.js` `markTopicFields` = `suggestTopic` on the learner's held lessons, his card's level
  and study plan) → `topicSource: 'suggested'`. Outside the calendar the catalogue, the card and the journal are read
  by `services/firebase/markTopic.js` (catalogue once per session); a failed read never blocks the mark (then no topic,
  as before). No catalogue → no topic fields (never a made-up „Individuaalne tund”).
- **Live room handoff**: the worksheet's course lesson → `'room'`, else the suggestion → `'suggested'`.
- **An absence** has no topic (as in the panel).
- **Server auto-mark** (path 4) still writes an empty topic; the calendar adds it when the teacher opens the lesson
  (`updateDetails`, `'room'` / `'suggested'`). Giving the server the room's lesson is a functions change (owner's deploy).
- `topicSource` is written only together with a topic; no rules change (the lesson rules deny-list, not allow-list).
  Older marks have no `topicSource`.

Waiting for the owner's OK on a mockup (`unmarked-now-*.png` / `unmarked-mock-*.png`, office log 2026-12-10): show the
topic a one-tap „Toimunud” will write under each row, with „Muu teema” instead of „Muu…”.

**Backfill of old marks — described only, NOT run (no production write without the owner's words).** A script
`tools/backfill/lesson-topic-backfill.mjs` (not written yet) would: read `lessons` with `status == 'Toimunud'`,
`topicLessonId == ''`, date from 2026-11-01; for each, rebuild the learner's held history from the marks before that
date and take `suggestTopic` as of that day; print a dry-run table (lesson id, student id, date, proposed
`topicLessonId`, reason) and counts only — no names. A write mode would be create-only per field (`topicLessonId`,
`topic`, `topicLevel`, `topicModule`, `topicSource: 'backfill'`), skip any mark that has a topic text, an invoice or a
closed day, keep the old values in `topicBackfill: { at, before }`, and run only on the owner's explicit words. Note:
a back-filled lesson counts as held in Harjuta (it never goes ahead of the held lessons, owner 2026-12-01) — a wrong
guess would open words the learner has not had; the dry-run must be checked by the teacher first.

## Rules (deploy with the functions)

- `financialLockedDates`: read by staff (was admin only) — teachers' lists leave a closed day out.
- `liveLessonInvitations` create: optional `scheduleId` (string ≤ 200) and `occurrenceDate` (`YYYY-MM-DD`).
- `liveLessonInvitations` update: `endMark` (`'held' | 'skip'`) only together with `accepted → closed`.
- `lessonChangeRequests` create: optional `createdAtServer`, only `== request.time` (2026-12-27; deploy the rules
  before the site, the new client always sends it).
