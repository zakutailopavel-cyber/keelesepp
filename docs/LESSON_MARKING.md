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
- **Counted**: a past planned 1:1 occurrence (one-off or weekly series; group lessons never) without a journal record
  (`findUnmarkedLessons`: a `lessons` record for that schedule id and date, the entry's `lessonEntryId`, or a record of
  that student and teacher at about that time).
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
   отмечался”). A 1:1 room that goes `accepted → closed` counts as **held** when `endMark: 'held'` (the end panel's
   „Märgi tund kalendris toimunuks” ticked and the student not „Puudub”) **or**, with no end mark at all, the accepted
   call lasted 20…180 min (`respondedAt → closedAt`, the trigger time when `closedAt` is missing; > 180 min = a room
   left open, `stale-room`; < 20 min = `short-call`). `endMark: 'skip'` always wins (`teacher-skipped`). Never a
   group room (`roomKey` ≠ invitation id) or a group entry; never „Puudus_eta”. Linking, in this order
   (`live-auto-mark-core.js resolveOccurrence`, result `via`):
   - (a) `schedule` — the invitation's `scheduleId` + `occurrenceDate` (calendar „Alusta tundi”), only the teacher's
     own entry (`other-teacher` otherwise), planned on that date;
   - (b) `window` — else the student's single planned lesson with that teacher within ±3 h of `respondedAt`
     (several → `ambiguous`, skipped);
   - (c) `marked-unbilled` — a **one-off** entry of this student + teacher on that date (±3 h, or the linked
     `scheduleId`) whose calendar status is already „Toimunud” but which has no `lessons` record: the record is written
     with the calendar's id (`lessonDocumentId`), so it is billed;
   - (d) `ad-hoc` — no entry of this student with this teacher on that date at all (any time, any status: a
     cancelled / absent / excluded / later lesson stops it → `no-link`), the card's own teacher (`teacherUid` /
     `teacherUids`, else `other-teacher`) and a real `respondedAt`: one transaction creates the one-off entry
     `schedule/live_<invitationId>` in the calendar's create shape (`recurring: false`, Tallinn date/time of
     `respondedAt`, `day`, `duration` = call rounded to 15 min within 30…120, `online: true`, `roomId: ''`, subject as
     `calendarView.lessonSubjectOf`, status „Toimunud”, `source: 'live-classroom'`, `scheduleVersion: 2`,
     `createdAt` = the date, `createdAtIso`, `createdBy: 'server'`, `liveAdHoc: true`, `liveInvitationId`) and its
     record. The fixed id makes a retry or a second room of the same lesson (reconnect) find it via (c) → already marked.
   The record is `live-auto-mark-core.js lessonRecord` (status „Toimunud”, the summary's note, `liveAutoMarked: true`,
   `liveInvitationId`), plus a one-off schedule status, activityLog `lesson.completed`. When the mark came from the call
   length, (c) or (d), a second activityLog entry `lesson.auto_marked_live` (`teacherUid`, Russian label
   „✅ Отметил урок с … (по звонку на сайте, N мин). Если урока не было — сними отметку в календаре.”, `meta.via /
   byCall / minutes / adHoc`) is the teacher's notice — there is no server-side Telegram outbox for teachers, so it is
   not sent to Telegram. It skips: an existing record (same id, or a record of that student that day for this lesson —
   `alreadyMarked`), a closed day, an archived card. The result is written back to the invitation as
   `autoMark { status, reason, lessonId, adHoc, via?, at }`. The old localStorage handoff (`lessonHandoff.js`) stays as
   the fallback; when the calendar then finds the server's record it only adds the worksheet topic and the note
   (`updateDetails`). A teacher who marks by hand later gets `alreadyMarked` from `completeFromSchedule` (same id) — never
   a second record; a wrong auto mark is changed / removed in the calendar like any mark.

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
