# Lesson recording and free transcription

Owner decision 2026-09-29: record Live Classroom lessons and turn them into text for free, so the teacher can see after
the lesson what the student said and where they struggled. Since October 2026 the school Mac also analyses the lesson
with local models (`tools/lesson-transcriber/analysis.js`: TartuNLP GEC for the learner's errors, summary by `SUMMARY_MODEL`, default gemma4:26b-a4b since 2026-12-11; gemma3:12b still works via the env).

## Consent and privacy

- **Since 2026-12-20 (owner: „в договоре всё прописано”, „Включай запись и долгое хранение”) recording is on by the
  service contract.** A card without an answer (`recordingConsent` unset/null) is recorded; only an explicit
  `recordingConsent === false`, set by staff in the card form („Muuda” → tick „Ei salvesta”, off by default, no
  explanatory text), stops it: not recorded, nothing kept. One helper decides it everywhere:
  `crm-v2/src/features/lesson-recording/consentModel.js` (`recordingAllowed`, `recordingState` on/contract/off) — used
  by LiveRoom, LiveClassroomPage, ClassroomRecordButton, StudentForm. The one-time question `RecordingConsentPrompt`
  (/student, /parent; 2026-10-04) is **removed**. Owner 2026-12-21: „лишних надписей на сайте не надо, всё и так в
  договоре” — no consent/retention wording anywhere user-facing (card, guide); only the live „Tundi salvestatakse”
  indicator in the room stays. The retention table below is internal.
  Saving the card form of an undecided card writes the contract's yes (`setConsent(true)`), so the stored value follows.
- **Rules dependency (open):** `firestore.rules` `lessonRecordings` create still requires
  `studentDoc(studentId).get('recordingConsent', false) == true`. Until the rules treat an unset value as yes
  (`!= false`), a card with no stored value is refused at the start of a recording (the room shows „Salvestamist ei
  lubatud … „Muuda” → salvesta”); workaround: open the card → „Muuda” → „Salvesta” (writes `true`). This PR does not
  change rules; the rules change goes with the rules compaction.
- While recording, the student sees "Tundi salvestatakse · Урок записывается" in the room.
- Readers: the recording teacher and admins. Since 2026-10-04 (owner) the student reads a recording only while it is
  running (`status == 'recording'`, for the „Tundi salvestatakse” indicator); the finished recording and its transcript
  are teacher/admin only. The full lesson audio is deleted after 60 days; short name-free learner clips are kept up
  to 5 years (see „Säilitamine” below); the text stays.

## Säilitamine (retention, 2026-12-20)

Internal only — not shown on the site (owner 2026-12-21; the service contract covers it). Wording agreed 2026-12-20:
„Tunni heli kustutatakse 60 päeva pärast. Lühikesed kõnelõigud ilma nimeta säilitatakse kuni 5 aastat ja neid kasutatakse
eesti keele õppija kõne tuvastamise parandamiseks.” / „Звук урока удаляется через 60 дней. Короткие отрывки речи без
имени хранятся до 5 лет и используются для улучшения распознавания речи изучающих эстонский.”

| What (`lessonRecordings/{id}/…`) | Kept | Deleted by |
| --- | --- | --- |
| 5-minute parts `teacher_NNN.webm`, `student_NNN.webm`, `room_NNN…`, the learner's own 1-minute files `studentLocal_*` (2026-12-22), all other files | 60 days after the lesson | `deleteOldAudio` → `audioDeletedAt` |
| Live text files `live-{seq}-{startMs}.webm` **with a flagged error or a teacher action** (its live line has `errors`, or an analysis error / „Hetk”·„✓ Vigade hulka” moment `atMs` / `transcriptCorrections.startMs` falls inside the file ± 0.5 s) | up to `CLIP_KEEP_DAYS` (default 1825 = 5 years) | `deleteOldAudio` → `clipsDeletedAt` |
| All other live files | 60 days | with the audio |
| `live-lines.json` | at 60 days rewritten with only the kept files' lines (the lesson cannot be read back) | with the kept files |
| Handover clip `student-clip.m4a` (≤ 20 s) | past 60 days only when an error / mark falls in `studentClip.fromMs…toMs` | same |
| Firestore text (`transcript`, analysis, moments) | stays (learning history) | — |
| Card with `recordingConsent === false` | short files deleted at the next hourly run (`clipsNow` → `clipsDeletedAt`, no clip re-cut); full audio at 60 days | `deleteOldAudio` |
| Orphan: no `studentId` or the card is gone | nothing past 60 days | `deleteOldAudio` |

The kept files' names carry no person (only the folder's recording id); they are uploaded with a content type only (no
custom metadata). The CRM still plays nothing after `audioDeletedAt` (recordingAudio.js), and the handover clip function
still refuses audio older than 60 days — the kept clips are for improving recognition, not for playback.
Data minimisation (review 2026-12-21): only training data stays long. Analysis errors count only for a single-part
recording (`analysis.parts` ≤ 1), because a multi-part lesson's error times are on the joined timeline.
Planning: `tools/lesson-transcriber/retention.js` (`isKeptClip`, `retentionStep`, `keptFiles`, `strippedLines`,
`analysisMarks`, `clipKeepDays`), tests
`retention.test.js`. Recording fields: `clipsKept` (true when clips stayed after the audio went), `clipsDeletedAt`.
- No audio or text is sent to any service outside our Firebase project and the school Mac.

## Flow

1. **Room (teacher):** since 2026-10-04 recording starts **automatically** with the teacher's call when the student
   card has consent (top bar shows a red „Salvestan” pill; „Ei salvesta” when the card has no consent). It stops and
   closes the files when the call ends or the room is left/closed; „Lõpeta salvestamine” stops it for the rest of that
   call; the next call starts a new recording. The manual "Alusta salvestamist" button stays in Rohkem → Tunni salvestamine. The browser records the teacher's
   microphone and the student's incoming audio as two tracks, each in standalone 5-minute files, uploaded to Storage
   `lessonRecordings/{recordingId}/{teacher|student}_NNN.webm`; `lessonRecordings/{recordingId}` lists the segments.
   "Lõpeta salvestamine" uploads the rest and sets `status: uploaded`. If the student joins later or reconnects, their
   track starts on arrival. A tab closed mid-recording is handed over by the worker after 3 hours.
   Since 2026-12-22 the learner's browser also keeps its own microphone in 1-minute files `studentLocal_*` while the
   recording runs („Õpilase oma heli” below); the teacher's `student` track is recorded at 48 kbit/s (teacher 32).
   File numbers (`NNN`) continue per track across restarts (student reconnect, teacher switches the microphone): before
   2026-10-04 a restarted track began again at `000` and overwrote the uploaded file (Storage allows overwrites while
   the recording is open), so audio of a reconnected lesson could be lost.
2. **Worker (school Mac):** `tools/lesson-transcriber` (whisper.cpp; Estonian lessons: TalTech `whisper-large-v3-turbo-et-verbatim-2604`, MIT; other languages: large-v3-turbo) claims `uploaded`, converts
   each file to 16 kHz WAV, transcribes in the lesson language (`et`, `en` for English learners), merges both tracks by
   time into `transcript = [{ speaker, startMs, endMs, text }]` → `done` (or `failed` with the error).
   It starts by itself at Mac login (launchd, `install-mac.sh`) and writes a heartbeat `transcriberStatus/{host}`
   `{ host, state idle|transcribing, recordingId, startedAt, lastSeenAt }` every minute; the teacher's recording panel
   shows „Transkribeerija töötab (host)” or a warning, and the top bar shows „Mac ei transkribeeri” next to „Salvestan”
   when no heartbeat is fresher than 3 minutes (`transcriberStatus.js`). Recording never depends on it: files upload
   and wait. During transcription the Mac is kept awake (`caffeinate -i`).
3. **Student card (staff) → Õppetöö → „Tunnid”:** one row per recorded lesson (plus board lesson pages of days without a
   recording) with two buttons: „Tunni analüüs” (student's share of speaking time, words and minutes per speaker,
   number of student answers, longest student sentence, student's questions, then the dialogue with search and
   speaker filter; before transcription it says the text is on its way) and „Tahvel” (`/board/:studentId?page=<id>`,
   the lesson page of that day, otherwise the main board). Model: `lessonTimeline.js`.

4. **„Areng tundide kaupa” (since 2026-11-04)** — on the same tab, above „Tunnid” (`LessonTrendCard.jsx`,
   `lessonTrend.js`): per lesson with text, oldest first — learner's share of speaking time %, learner words, average
   learner utterance (words per learner line), errors per 100 learner words in the lesson language (the Mac's
   `analysis.speech.langWords`, else counted from the transcript; „ei analüüsitud” when there is no analysis), the top
   error kinds (sõnajärg, vorm, sõna puudu, liigne sõna, sõnavara) and new distinct words (lesson-language words the
   learner had not said in the earlier lessons of the list; the first lesson shows its distinct words only). Four small
   lines (last 12 lessons) + a table. Counted in the browser from the recordings already loaded for „Tunnid”, nothing
   is written; the same visibility (the teacher's own recordings, an admin all).
5. **„Pole viga” (since 2026-11-04)** — in „Tunni analüüs” → „Õpilase vead” each flagged error has „Pole viga”: the
   recording's teacher or an admin confirms it with an optional reason (≤ 200 chars). The error moves under „Märgitud
   „Pole viga” (N)” with who / when / reason and „Taasta” (undo). A dismissed error is left out of the error count,
   „Pärast tundi” (topic counts, homework, word cards, parent note), „Tee tööleht vigadest”, the trend, „Rääkimine”
   accuracy (`autoSkills.js`) and the personal worksheet — everything reads lessons through `groupRecordings` →
   `withErrorReview` (`errorReview.js`). Topic counts (`focus`) are counted again in the browser with the Mac's own
   rules (`errorTopicKeys`, a copy of `analysis.js`).
   The school Mac learns from it: a correction (said → corrected, compared without capitals / punctuation) dismissed
   in **2 or more different lessons** is not flagged again (`analysis.js` `dismissedPairs` / `isDismissed`, both for
   GEC errors and the teacher's recasts). The worker reads `analyzerFeedback` with one query (`select said, corrected,
   recordingId`) only when it really analyses a lesson, cached 1 h — never on the idle loop. `ANALYSIS_VERSION` is
   unchanged (old lessons are not analysed again; their marks still hide the errors in the CRM).
6. **„Hetk” (since 2026-11-04)** — in the 1:1 room the teacher presses „Hetk” in the top bar (or the key **B** outside
   text fields; M is the board's marker) to mark a moment. It is saved at once without a label; a small box offers an
   optional label (≤ 80, Enter) and „Kustuta hetk”, and closes by itself after 6 s. With a running recording the mark
   keeps `recordingId` + `atMs` (ms from the recorder's start, same clock as `segments[].startMs`); without one only the
   clock time `at`. The student never sees it. In „Tunni analüüs” / the inline lesson text, „Hetked (N)” lists the
   marks (time + label + who) above the AI part; a click plays the lesson's audio (student track by default, „Õpetaja”
   switch) from 3 s before the mark (`LessonMoments.jsx`, `lessonMoments.js` `segmentAt` / `playFrom`). A time line
   shows marks (blue) and the learner's errors (red); a click on an error plays it too. Marks outside the recording
   (or of a lesson that was not recorded) are listed by clock time; a day with marks only gets its own row in „Tunnid”.
   Joined lessons (several parts) now also move `segments[].startMs` by the part's start (`partStarts` on the joined
   lesson), like the transcript. **Group room (2026-11-04, `agent/group-room-parity`):** the same button in the
   teacher's top bar; one press writes one moment per student in the lesson (accepted invitations of the room) in one
   batch (`lessonMomentsService.addMany`), each on the student's own invitation and, while that student's recording
   runs, with his `recordingId` + `atMs` — so each student's „Tunni analüüs” plays it like a 1:1 mark. Each doc carries
   `groupRoomId`; the label and „Kustuta hetk” apply to all of them.
7. **„Kõneaeg” (since 2026-11-04)** — in the 1:1 room the teacher (only) sees a pill „Õpilane NN %” with a bar and a
   target line at 60 %: the student's share of the talk time so far, live, also without a recording or consent. It
   is measured in the teacher's browser from the sound level only (`talkMeter.js`: RMS ~10 Hz, adaptive noise floor,
   sounds < 250 ms ignored, pauses ≤ 400 ms inside speech counted; `useTalkMeter.js`: AnalyserNodes on the own
   microphone track and the student's incoming track, never connected to the speakers, paused while the tab is
   hidden, AudioContext closed on leave). It does not know the language. Amber when the student had < 40 % of the
   last 10 minutes' talk (at least 2 min of talk in them); a click shows minutes per side. Nothing is saved — the
   lesson summary (`lessonSummaries`) is readable by the student and its rules allow no extra field; the recorded
   lesson's „Tunni analüüs” keeps its own share from the transcript. **Group room (2026-11-04):** `GroupTalkMeter.jsx`
   — pill „Õpilased NN %” (all students together vs the teacher, same target / amber rule) and a box with one row per
   member (minutes, share of all talk, last 10 min); the member who talked least in the last 10 minutes is marked, the
   pill shows „vähim: <name>” in amber when that is under half of a fair share of the students' talk
   (`createGroupTalkTracker`, `groupTalkRows`; one AnalyserNode per incoming track via `useTalkSampler`). Not saved.

7. **„Soojendus” and „Täna harjutada” (since 2026-11-04)** — in the 1:1 room the teacher's „Rohkem → Soojendus eelmise
   tunni lausetest” picks 3–5 of the learner's own short sentences with errors from the latest analysed lesson before
   this one (`live-classroom/warmup.js` `pickWarmupItems`: learner lines only, 3–12 words, a 1–3 word change, top
   focus topics first, no duplicates, no „Pole viga” corrections). The teacher edits / removes rows and puts them on
   the board as a worksheet assignment with one `errorfix` „Paranda lause.” task per sentence (the board's „Näita
   vastust” reveals one at a time). „Täna harjutada” is a teacher-only box over the board (not synced, hidden during
   screen share): 2–3 topics of the last 1–3 analysed lessons with one example each and „Järgmiseks tunniks”
   (`lessonHints`). Both read `lessonRecordings` once with the existing rule (a teacher his own, an admin all).
   **Group room (2026-11-04):** group lessons are recorded per student (own invitation), so each member has his own
   analysis: `GroupLessonHints.jsx` shows the same „Täna harjutada” box with one chip per member who has an analysed
   earlier lesson (`useMembersRecentLessons`, one read per member). „Soojendus” is **not** offered in group rooms: it
   puts one student's own error sentences on the shared board, where the other members would see them.

7. **„Koosta kodutöö vigadest” (since 2026-11-04)** — in „Tunni analüüs” (AI part, below „Tee tööleht vigadest”) the
   teacher / admin builds a short personal homework from this lesson's errors (`errorHomework.js`,
   `ErrorHomework.jsx`; the builder is a lazy chunk). Rows: (a) „Paranda lause” — 4–6 of the learner's own sentences
   (said → corrected); left out: the teacher's lines (`source: 'teacher'`), `unsure`, fewer than 3 words or more than
   22, no real change, corrections that change more than about a third of the words (word-level edit distance, a
   swap of two neighbouring words = 1 edit), „Pole viga” (also the same pair said again elsewhere in the lesson),
   the same sentence twice; the lesson's top topic first. (b) 4–6 „Vali õige vorm / sõnajärg” items on the lesson's
   top topic (`focus[0]`) from the network-free generator: `cases` → `local-cases` patterns; `form` → koos +
   kaasaütlev and / or palju + osastav when the learner's sentences contain them, else `partitive-object`; `verb` →
   `olema-present` + `past-simple`; `order` → verb-second sentences from the lexicon („Homme lähen ma kooli.” vs
   „Homme ma lähen kooli.”). `missing`, `extra`, `vocab` (or fewer than 4 items) → no generated items, up to 10 own
   rows instead. The teacher sees the draft, edits / removes rows, sets the due date (default +7 days); nothing is
   written before „Saada õpilasele”. Then, like any personal sheet given from a lesson: `studentWorksheets.save`
   (published → `studentWorksheetDrafts/{id}` + `worksheetAssignments/{id}`, source `student_private_worksheet`, with
   `origin: 'lesson-errors'`, `sourceRecordingId`, `sourceInvitationId`) and `homework.createFromLesson` (task „Tee
   tööleht „…””, `worksheetAssignmentId`, `source: 'lesson-errors'`, `recordingId`; the homework list shows „Tunni
   vigadest”). Scoring (errorfix + choice), review and the student's cabinet are unchanged. No rules change.
   **Precise rule (P1, 2026-12-16):** `errorReview.errorRuleId(e)` names the catalogue rule of a lesson error
   (`grammar-rules/ruleForFix`) only when the correction is a small sure repair (`isSmallRepair`), not unsure, and the
   rule belongs to the error's coarse topic (case rule ↔ cases/form, verb rule ↔ verb, word-order rule ↔ order). The
   transcript shows it under the error („Reegel: …” → rule card). The homework's generated items follow the topic's
   most frequent rule (`errorHomework.topRule`, `RULE_PRACTICE` rule → generator point; too few items → the topic's
   practice as before); the sheet gets `meta.ruleId` and the rule as the choice block's instruction, `goals.g_topic`
   stays the topic label (skillDetail links by it). Prod check on the last 60 recordings (read only): 333 sure
   errors, 40 get a rule, nearly all right (before the guards 101, about half wrong).

Failed re-analysis (SYSTEM_MAP fix 9, 2026-12-10, `analysis.js` `failedAnalysisUpdate`): when a recording already has
an analysis with a result (errors / summary / profile, e.g. of an older `ANALYSIS_VERSION`) and the new run fails, the
old `analysis` stays whole and the failure goes to `analysis.retry` = `{ version, error, attempts, at }`. `needsAnalysis`
applies the same rule to it (a passing error — Ollama 5xx, timeout — up to three attempts; any other error stops).
The next successful run writes `analysis` whole, so `retry` goes away. Without an earlier result the failure note
replaces `analysis`, as before. The CRM reads nothing new (it already ignores only `analysis.error`).
## Unsure errors are never counted (2026-12-10)

An error is *unsure* when `unsure === true`, `unsure` is a non-empty list of word indexes, or it has a `guard` mark
(the GEC guard always adds `unsure: true` with it). The teacher sees it in the error list („kontrolli salvestisest”),
but it is left out of every number in the CRM: the trend „Areng tundide kaupa” (`errors`, `per100`, `kinds`; the
unsure ones are in `unsure`), the lesson report light, „Rääkimine” accuracy (`autoSkills.js`), the grammar measure
of „Teekond sihttasemeni” (`skillEstimate.js`), the parent's month report error share, recurring mistakes in
„Kokkuvõte”, the warm-up and top-topic counts, and the topic counts `focus` (the Mac counted unsure errors there,
so `applyErrorReview` counts them again without them). One function for all of it:
`crm-v2/src/features/lesson-recording/countableErrors.js` (`countableErrors()`, `isUnsureError()`); a new place that
counts analysis errors must use it.

## Second look at the corrections (2026-12-03)

After the GEC model (llammas-gec) corrects the learner's sentences, a general model (`REVIEW_MODEL`, default
`gemma4:26b-a4b`, skipped when not installed) re-reads every correction except the teacher's recasts and marks it:
`real` (kept), `doubtful` (kept with `unsure: true` and `review: <why>` — the CRM leaves unsure errors out of the error
homework and the after-lesson list) or `noise` (removed from `errors`, kept in `analysis.review.dropped`). Its own
corrections are not used (its Estonian was weaker than the GEC model's in tests). `analysis.review` = `{ model, checked,
answered, dropped[], doubtful }`; `ANALYSIS_VERSION` stays 7, so old lessons are not re-analysed. Test (one lesson 30.11):
31 checked, 6 noise (repeats, „davai”, fragments), 3 doubtful, 51 s. Code: `tools/lesson-transcriber/analysis.js`
`reviewPrompt` / `parseReview` / `applyReview`.
Since 2026-12-22 („Täpsus 2” below): asked in batches of 15 (`REVIEW_BATCH`; a whole lesson in one prompt came back
unusable — `answered: 0` — in two of three lessons on 21.12), a batch with fewer than half usable answers is asked once
more, a broken JSON is read item by item, a fourth verdict `correct` (the learner's sentence was already right) is taken
out like `noise`, and `noise` / `correct` remove only a line of at most 6 words (`REVIEW_DROP_WORDS`); a longer one stays
for the teacher as `unsure` (the model called 7 real long, halting sentences „noise”).

## „Kuidas õpilane räägib”: speech profile without AI (2026-12-09, step 1 of 2)

After the errors, the second look and the summary, the transcriber runs `tools/lesson-transcriber/profile.py`
(EstNLTK 1.7.5 / Vabamorf, offline, free) with the learner's own Estonian lines (`speechProfile.js` → `profileLines`:
speaker `student`, not Cyrillic, `looksEstonian`; English lessons get none) and saves the answer as
`analysis.profile` on the lesson's first part, in the same update as the rest of `analysis`:
`{ version: 1, engine, lines, sentences, words, sentenceLength: { avg, max, long (≥ 8 words) }, subordinate: { et, kui,
sest, misKes, sentences, share % }, cases: { nimetav: n, … }, caseKinds, tenses: { olevik, lihtminevik, täisminevik,
enneminevik, tingiv }, tenseKinds, infinitive: { ma, da }, questions, negations, vocabulary: { lemmas, ratio, levels:
{ A1…C1, '—' } }, errors: [{ kind, label, count, examples: [{ said, evidence, startMs }] ≤ 3 }], errorCount,
errorsPer100, map: [{ key, name, uses, errors, state: uses|errors|avoids }] (12 rows), examples: [{ text, startMs,
words }] ≤ 3 (the learner's own longest sentences without a found error) }` — about 4 KB. Fewer than 20 learner words → no
profile. The 12 rule kinds: `v2`, `agree`, `neg`, `inf`, `dir`, `num`, `palju`, `obj`, `meeldima`, `form`, `tense`, `gov`.
EstNLTK or its venv missing, a crash or a 3-minute timeout → log „speech profile skipped” and the analysis is saved
without `profile` (never fails the lesson). `PROFILE=off` turns it off; `PROFILE_PYTHON` (plist:
`~/KeeleSeppTranscriber/venv/bin/python`, made by `install-mac.sh`) chooses the interpreter. Lessons analysed before
this are not re-analysed (no `ANALYSIS_VERSION` bump: that would rerun the GEC model on every lesson). The worker writes
with the service account (Admin SDK), so `firestore.rules` do not change. Accuracy on the fictional fixtures
(`tools/lesson-transcriber/fixtures/`, never real transcripts): 55/56 written errors of the 12 kinds caught, 0 false
alarms; on the holdout lesson written before the rules 13/16 caught, 4 false alarms. Tests:
`python3 -m pytest tools/lesson-transcriber/test_profile.py` (needs EstNLTK) and `npm test` (the Node wrapper).
Research and mockup: `docs/review/tunnianaluus-sygav-2026-12.html` (prototype branch `agent/sygav-analuus`). Step 2 (the
CRM block under the lesson summary) is a separate PR.

**Step 2 — the CRM block (2026-12-09, admins only, two-week pilot).** `lesson-recording/speechProfileView.js` (pure)
turns `analysis.profile` into the block „Kuidas <eesnimi> räägib” of the „Tunni analüüs” window
(`SpeechProfileBlock.jsx`, right under `LessonReport`): a plain conclusion, the map in three columns (Kasutab ise /
Kasutab, aga vigadega / Väldib), the learner's own sentences (the Mac's GEC correction from `analysis.errors` when its
`said` matches the sentence, else the rule's evidence; one good example), „Mida edasi harjutada” (top 3 rule kinds and
whether they were in the earlier lessons), tiles (sentence length, subordinate clauses, tenses, distinct words) with the
case bars (nominative left out), and „Viimased N tundi” — this lesson against up to 4 earlier lessons **with a
profile** (avg length, subordinate share, case kinds, the top error kind per 100 words, errors per 100 words; „kasvab /
langeb / püsib” against the earlier average, ±10 %). Shown only when `isAdmin` (role `admin`, the owner included) is
passed down `LessonsCard` → `RecordingText`; no profile → nothing is rendered. Rules: admins already read
`lessonRecordings` (unchanged). Lab: `crm-v2/tunni-lab.html` (`?teacher` = the teacher's view, no block).

## „Kõne areng”: the speech profile over all lessons (2026-12-09)

Student card → „Kokkuvõte”, admins only (pilot; mockup `docs/review/kone-areng-2026-12/` on branch `agent/kone-areng-mockup`).
Computed in the browser from the recordings the tab already reads (`listForStudent`) — no summary field, no new query,
no rules change. Logic: `crm-v2/src/features/lesson-recording/speechGrowth.js` (pure), view `SpeechGrowthBlock.jsx`.

- Every lesson with `analysis.profile` from the first one (parts joined, „Pole viga” applied: `groupRecordings`). English
  lessons are left out.
- A lesson with fewer than 40 learner words (`MIN_WORDS`) is „vähe andmeid”: a grey dot, not counted.
- „Pole viga” marks (`errorReview`) take an error off the profile counts when the mark's sentence and time match one of
  the profile's example sentences and the families agree (GEC „sõnajärg” → `v2`, „vorm” → the form rules). profile.py keeps
  only 3 examples per kind, so marks beyond them are not matched.
- „algus” / „praegu” = mean of the first / last 3 lessons (fewer under 6 lessons, never overlapping). A direction only with
  ≥ 3 lessons and a change ≥ the measure's smallest step, ≥ 10 % of „algus” and larger than the usual lesson-to-lesson swing;
  otherwise „püsib”.
- „Erinevad sõnad” = distinct content lemmas per 100 words (the raw count grows with a longer lesson by itself; the ratio
  still falls slightly with length — a fixed-window measure would need profile.py).
- „Tunni analüüs” trend rows get a „Kogu aeg” line: first 3 lessons (enough speech, before this one) → this lesson; earlier
  thin lessons are left out of the 5-lesson trend.
- Not yet: the speech level tile (separate mockup waits for the owner). ASR-uncertain and repeated sentences are not
  marked in the profile, so they cannot be left out yet (see the PR for what profile.py would need).
## Profile v2 and „Kõne tase” (2026-12-09, owner: „если это будет точное — да”)

A check of the level formula (mockup PR 1636) on one real learner's five lessons (data not in the repository) found
five ways the v1 profile misleads; `profile.py` `VERSION = 2` fixes them:

1. **Read aloud / repeated.** The transcriber passes `sources` = the texts of the lesson's worksheets
   (`lessonSources.js`: `worksheetAssignments` of the student with `liveRoomKey` = the invitation's `roomKey`, or opened on
   the lesson day; every string of `worksheetDoc.blocks` with ≥ 3 words) and each learner line's `prev` = the teacher's
   last line before it. A learner sentence (≥ 3 words) whose word n-grams (trigrams from 6 words, else bigrams) are ≥ 70 %
   in the sheet or in `prev` is left out of everything and counted only in `readAloud: { sentences, words }`.
2. **Short answers.** `sentenceLength.avg` and `subordinate.share` are over the learner's own statements (≥ 3 words);
   `sentenceLength.avgAll` is the v1 number; `statements: { count, words, share }`, `shortAnswers: { count, share }`.
3. **One odd form.** `caseKinds` / `tenseKinds` count a case / tense only with ≥ 3 occurrences and ≥ 0.5 per 100 words
   (`kindRule`); the kinds are listed in `caseKindsUsed` / `tenseKindsUsed`; raw counts stay in `cases` / `tenses`.
4. **Word levels.** v1 looked for `levelForms.*.json` only in the repository; the Mac runs the copy
   `~/KeeleSeppTranscriber/app` (lists in `./didactics`), so every word was „—”. v2 looks in `$DIDACTICS_DIR`,
   `./didactics`, then the repository, and finds a word by form, lemma, -mine noun → verb, or a compound of two listed
   parts (as `analysis.js` `wordLevel`). `vocabulary.aboveA1` = % of the leveled words above A1 (null without lists).
5. **Formula** (checked against 8 owner ratings 2026-12-09, see „Kalibreerimine”; `crm-v2/src/features/lesson-recording/speechLevel.js`, pure, vitest): only v2 profiles with ≥ 150 own
   words, last 120 days, weight = recency (half-life 30 days) × min(1, words/400); 6 measures on the scale A2 = 2, B1 = 3,
   B2 = 4 (anchors `ANCHORS`, weights `WEIGHTS`; a missing measure is left out and the rest scaled up); level = weighted
   mean, range = ± weighted SD; `level` (A2, B1−, …) only when the range spans ≤ 1 step, else `text` „A2+ … B1”;
   < 5 lessons or < 1500 words = `esialgne`, ≥ 12 and ≥ 5000 = `kindel`. Vocabulary anchor `voc` = [20, 35, 50] % of words above A1 (the
   first guess [3, 8, 15] always gave the top score: real lessons have 15–31 %, A2 words count as „above A1”).
   **Ankrud kalibreeritud 1 õpilase peal (omaniku hinnang A2+), vaja ≥ 8 õpilast enne vanemale näitamist.**
   Calibrate the rest against Tasememõõt after the pilot.

**Kalibreerimine (2026-12-09, owner's own level of 8 pilot learners).** Fixture without names:
`crm-v2/src/features/lesson-recording/speechCalibrationFixture.js` (learners A…H, per v2 lesson only date, words and the
6 measures); test `speechCalibration.test.js` pins today's distance; `node tools/speech-calibration/loo.mjs` repeats the
search (read-only). Result: today's formula 4/8 exact, C +1, G −1, H −1, E +2.
- Why the misses are not a scale problem: they are **order** inversions. H (owner B1+) measures below D (owner B1) on
  len, cas and voc and equal on err; G (B2−) and B (B1+) have almost the same six numbers (G more words above A1, B
  longer sentences); E (A2) has more cases (8,2 vs 5,5–7,7) and more subordinate clauses (23,6 % vs 16–18 %) than the two
  A2+ learners, and A (A2+) has the most errors (7,7 / 100 words) and the highest voc (25 %). No monotone stretch fixes
  an inversion, and voc 15–25 % for everyone (anchors 20/35/50) only shifts all learners by about −0,1 alike.
- E's high sub / cas are not read-aloud the profile could catch: `profile.py` already leaves out sentences that match the
  lesson's worksheets or the teacher's line (`readAloud`, 8 % of E's words, D 9 %). Reading from a text that is not in
  the CRM (book, screen) is invisible in a v2 profile; two of E's lessons (sub 32 % and 39 %) look like it. Only the
  transcript would show it.
- Search (15 300 sets: weight moves of 0,05 / 0,1, voc and err anchor sets, a final stretch c + k (score − c)): the best
  set on all 8 reaches 5/8 (no set reaches 6/8 with everyone within one step except degenerate weights like err 0,45 +
  voc 0,35), and in **leave-one-out** it falls to 3/8 with two learners 2–3 steps off — worse than today. So `ANCHORS`
  and `WEIGHTS` stay unchanged and no formula version change.
- Better next: ≥ 20 owner ratings (or Tasememõõt), and measures the v2 profile lacks — the learner's speaking time /
  pace and hesitations (profile v3 in `tools/lesson-transcriber`, a separate PR).
- `score` is now **cut** to 2 decimals (2,668 → 2,66), not rounded, and `step`, `stepIndex`, `range`, `text` come from
  that number, so `step === stepLabel(score)` always (rounding crossed a step start: 2,668 → 2,67 = B1− while the step
  was A2+). The level itself does not move (≤ 0,01 lower in the shown number).

**„Kõne tase” in „Kõne areng”** (owner 2026-12-09: „новая формула точнее”; mockup PR 1636; logic
`speechLevelView.js`, view `SpeechLevelPanel.jsx`, admins only like the whole block):
- *Kõne tase praegu · hinnang*: `speechLevel().text`, range, score, confidence, base (lessons, words, 120 days).
- *Kursuse siht* (`courseTarget(student)`): the level the card works towards (`coursePath(level, targetLevel)`, the same
  rule as the practice course); only A2 / B1 / B2 (C1 is above the formula scale), Estonian only; none → no target card.
  The 6 measures (120-day weighted value) against the anchor where the target starts (✓ / ○); steps left; a time
  estimate (pace = first → last month point) only when confidence ≠ „esialgne”.
- *Tase kuude kaupa*: one `speechLevel({ at: month end })` per month (current month = now), last 6 months.
- One sentence: up to 2 measures whose score rose ≥ 0.2 since the first month shown; the brake = the weakest measure
  still under the target bar (without a target: the weakest).
- Always the line „Hinnang tundide salvestuste põhjal, mitte eksam”.
- One step everywhere (fix 2026-12-09): the tile, the chart point labels and „Sihini veel …” all take the step of the
  **exact** score (`speechLevel().step` / `.stepIndex`, = `text` when the range is narrow), never `stepLabel(score)` of
  the rounded `score` (2,668 is A2+, but rounded 2,67 would be B1−). Steps count from that step to the target's start
  and list every step: „Sihini veel kaks sammu (A2+ → B1− → B1)”; „siht käes” also from the step. The point's height
  stays on the score. With a wide range the chart point shows the central step.

**One profile version per comparison** (owner 2026-12-09; `profileVersion.js`). Fictional lessons with the same speech
showed „käänded 9 → 4” only because v1 and v2 count cases differently. Rule everywhere:
- `profileVersion(p)` = `p.version`, a profile without one = 1. Profiles of different versions are never averaged, drawn
  on one line or compared.
- „Kõne areng” (`speechGrowth`): only the learner's **newest** version; `older` / `olderNote` „N tundi vanema arvutusega,
  võrdlusest väljas” under the lead.
- „Tunni analüüs” (`speechProfileView`, `allTimeLines`): the trend, „Kogu aeg” and „ka N varasemas tunnis” use only
  lessons of **this lesson's** version (an old v1 lesson opened later compares with v1 lessons); `versionNote` names the
  others (also when there is no trend left: the first lesson of a new version).
- „Kõne tase” and the parent snapshot (`speechLevel.usableLessons`, `levelVersion`, `speechLevelView` month points): the
  newest version that is ≥ `MIN_PROFILE_VERSION` (2); the others count in `skipped.old`.
- After a backfill to a new version the old lessons rejoin the comparison automatically (same version again).
Tests: `profileVersion.test.js` (mixed v1 + v2 with the same speech → „püsib”, no fall).

**Parent's summary without the chart** (owner 2026-12-09: no speech chart / curve / level for the family yet;
`PARENT_SPEECH_CHART = false` in `learner/parentSpeechReport.js`). With the flag off:
- the admin's preview („Kuu kokkuvõte vanemale”) shows „Kõne kirjas · õpetaja kommentaar”: two texts in the letter's
  language — „Mis läks paremaks” / „Что стало лучше” and „Mida edasi harjutada” / „Над чем работать дальше” (≤ 240
  characters each), prefilled from „Mis muutus” (`teacherNotes`: up / same → better, down → next, whole sentences only),
  the admin or teacher edits them; both empty → no speech part in the letter and nothing to the cabinet;
- the letter's speech part = heading „Kõne: õpetaja kommentaar” / „Речь: комментарий преподавателя” + the two lines; no
  chart PNG, no `chartAlt`, no level, no „не экзамен” note;
- the cabinet („Kõne” tab, `SpeechPanel`) shows only the two texts and the month — no level, no target, no chart; an older
  stored summary with „Mis muutus” sentences is shown the same way (sorted into the two texts);
- the two texts travel in the existing `changes` field (keys `better` / `next`, dir up / same) and `speech` is still the
  real snapshot, so `firestore.rules` `parentSpeech` and `functions/parent-report-mail*.js` are unchanged (the function
  draws the chart only when a PNG comes, otherwise a plain paragraph).
- The chart code stays; `PARENT_SPEECH_CHART = true` (or the components' `speechChart` / `chart` prop) switches it back.
  Lab: `parent-lab.html?view=report&lang=ru` (comment) and `&chart=1` (chart version).

**Backfill** (`tools/lesson-transcriber/profile-backfill.js`): computes v2 for every analysed Estonian lesson's first
part. DRY-RUN by default (prints old → new numbers only, no sentences); `--write` (owner's yes) overwrites only
`analysis.profile` in a transaction that checks the analysis was not redone meanwhile (`analyzedAt`) and the stored
profile is older than v2 (`--force` also v2); the new profile gets `backfilledAt`, `replacedVersion`; the old profile is
appended to `~/KeeleSeppTranscriber/profile-backfill/<date>.jsonl` (outside the repository). `--limit N`, `--id <rec>`.
Run it on the school Mac (`PROFILE_PYTHON` = the venv) from a fresh `origin/main` copy. Reads: one invitation + one
`worksheetAssignments` query per student (cached) per lesson.

## Analyzer fixes after a real-lesson check (2026-12-10, PR „analyzer fixes”)

A check of the new analyzer on one real lesson (report outside the repository, it holds the lesson's lines) found the
lesson level too high (B2− 3.74, CRM B1) and most GEC „errors” false. Four fixes, each its own commit:

1. **Read-aloud sources** (`lessonSources.js`): a lesson often goes on with a sheet opened in an EARLIER lesson (the
   reading text of the lesson before) without opening it again. Now also every sheet of the student opened or assigned
   in the `RECENT_DAYS = 14` days before the lesson is a source (never one first opened after the lesson's day). More
   sources only leave out more read sentences; a sheet the learner did not read changes nothing.
   **Fuzzy match** (`profile.py` `read_fuzzy`, `revision: 1`): the recogniser spoils reading (median exact n-gram
   overlap of read sentences 0.31), so a sentence with ≥ 5 content words also counts as read when ≥ 60 % of their
   5-letter stems (small function words left out) come **in the same order** inside a window (2 × n + 4 stems) of one
   sheet text. Own answers that reuse the sheet's words scored ≤ 0.5 on the four checked lessons. `readAloud.fuzzy` =
   how many read sentences were found only so. The exact 70 % rule is unchanged.
2. **GEC and `unsure`** (`analysis.js` `rawLearnerSentences`): a line with words whisper was unsure of was skipped
   whole — about half of a learner's lines have one, and exactly there the learner's real errors were. Now per
   sentence: more than a third of its words unsure (and more than one) → misheard, not judged; otherwise judged, and its
   error gets `unsure: true` → the CRM shows „kontrolli salvestisest” and leaves it out of homework, Harjuta and the
   after-lesson list (no CRM change). The second look sees „(распознавание неуверенное)” next to such a correction.
   `ANALYSIS_VERSION` stays 7 (old lessons are not re-analysed).
   Because the read-aloud text is where whisper is least sure, the GEC step now also leaves out sentences read from the
   lesson's sheets (`readAloud.js` `readMatcher`: the same exact 70 % + fuzzy 60 % test as `profile.py`, kept in step
   by `readAloud.test.js` / `test_profile.py`); `index.js` reads `lessonSources` once, before GEC, for both.
3. **Ollama timeout** (`httpJson.js`): Node's global `fetch` (undici) drops a response whose headers take over 300 s
   (`headersTimeout`) or whose body is silent for 300 s (`bodyTimeout`); with `stream: false` Ollama sends the headers
   only when the answer is ready, so the 8–10 min `AbortSignal.timeout` never applied (the second look failed after
   301.9 s while gemma4 was loading). `index.js` `ollama()` now posts through `node:http` (no hidden limits, no new
   dependency) with only our own limit: 60 s per GEC sentence, 8 min second look, 10 min summary. Errors still read
   „timeout …” / „fetch failed: …”, so a passing failure is retried as before.
4. **`profile.py` false alarms** (`revision: 1`, `VERSION` stays 2): V2 no longer fires on a subject with its own
   attribute (genitive noun „Selle koha teade tuleb”, comitative / abessive „Haigusega inimene peab”, a coordinated
   subject „Linn või vald korraldab”) nor after spoken „no / okei / ahah”; an adverbial in another case („Pühapäeval
   Mari ostis”) still does. „tuleb / tuli / tuleks + da” is necessity, not a ma/da error. „vale vorm” (a word the
   speller does not know, often the recogniser's) stays in the error list but no longer turns the map row
   „Lihtminevik” into „errors”.

Before → after on the same lesson and three others (read only, data deleted after; GEC = llammas-gec alone, no second
look): see the PR / `docs/PROJECT_STATE.md` entry. Old profiles change only with `profile-backfill.js --write --force`
(owner's yes).

**Mac update (owner's yes, not during the work window 02–07 or a lesson):**

```sh
cd ~/KeeleSeppTranscriber && B=app-backup-$(date +%Y%m%d-%H%M) && cp -Rp app "$B"     # backup
for f in analysis.js index.js lessonSources.js profile.py httpJson.js readAloud.js monologue.js; do
  git -C <repo> show origin/main:tools/lesson-transcriber/$f > app/$f; done                # code from fresh origin/main
launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber                              # restart the worker
tail -f transcriber.log                                                                    # expect no „worksheet texts skipped” / „speech profile skipped”
# rollback: rm -rf app && mv "$B" app && launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber
```

## Analyzer fixes 2: the methodist's review (2026-12-10, stacked on „analyzer fixes”)

The methodist re-checked the same real lesson (review outside the repository, it holds the lesson's lines) and asked
for four more things. All in `tools/lesson-transcriber`, no CRM change; `profile.py` `revision: 2` (`VERSION` stays 2,
`ANALYSIS_VERSION` stays 7).

1. **GEC guard** (`gecGuard.js` → `profile.py` with `{"gec": [...]}`, Vabamorf, no AI; runs after GEC, before the
   second look; teacher recasts are not judged). Per correction:
   - `drop` (→ `analysis.guard.dropped`): the correction replaces a misheard word (unknown to the
     speller) with a word that is not in the dictionary / the level lists and nothing else changes („Teha uut inikart” →
     „uus inimkart”);
   - `check` → `unsure: true` + `guard: <reason>` (the CRM shows „kontrolli salvestisest”, keeps it out of homework,
     Harjuta and the pet): a partitive turned into a nominative / genitive (kontrollija 2026-12-10: was `drop`, but the
     same change is the usual learner error — „Mul on autot”, „lugesin selle raamatut läbi” — so it is never dropped),
     a misheard word replaced by another word, a compound not in the lists;
   - `lessonWord {said, sheet}`: an unknown form close to a worksheet word (same 4 first letters, difflib ≥ 0.7:
     „elanikute” ~ „elanikke”) — the learner's try at the lesson word; the second look is told so and can only mark it
     doubtful, never drop it as noise.
   Python / EstNLTK missing → the errors stay as they were (a warning in the log).
2. **New `profile.py` rules** (errors, in `errorsPer100`): `copula` — a clause of ≥ 3 words with a nominative subject and
   a predicative adjective / final adverb but no verb at all („Dokumendi asjad väga aeglased, sest …”; not on clauses
   with a misheard word, „et/kui” fragments, „Kõik hästi”); `comp` — „väga + keskvõrre” („väga aeglasem”); `conn` —
   „sellest” opening a clause as a reason („… ja sellest ma pöördusin” → „seepärast”; not with verbs that take the
   elative: rääkima, saama, teadma …), it replaces that sentence's V2 alarm. A comparative with nothing to compare to
   („see on aeglasem süsteem”, no „kui / palju / veel …”, not after a comparison question) is only a hint
   (`profile.hints`, no weight): elliptic comparatives are normal Estonian, so as an error its precision would be low.
3. **Lesson forms** (`lessonForm`): the same worksheet test turns a „vale vorm” of a sheet word into „tunni sõna vale
   vorm” with the sheet form in the evidence (`elanikute (lehel: elanikke)`).
4. **Learning points** (`profile.learningPoints`, copied to `analysis.learningPoints`; teacher only, no weight): ≥ 3
   different tries of one word in a row (≤ 2 other learner sentences between, within 120 s, at least two tries in
   answers of ≤ 3 words): `{forms, tries, startMs, endMs, last, lastKnown, sheet?}`. Showing them in the CRM needs a
   mockup first.

**err and `unsure`.** `profile.errorsPer100` (the level's `err`) never skipped `unsure` lines — `profileLines` takes
every learner line; only the GEC list did, and it does not feed the level. So the level's downward `err` bias came from
read-aloud text (fixed in „analyzer fixes”) and from errors the rules did not see; the new rules raise `err` a little.

Before → after on the same four lessons (code of „analyzer fixes” → this, production read only, data deleted after;
GEC answers of llammas-gec cached once, no second look):

| lesson | level | errors / 100 words | profile errors | GEC errors (sure) | GEC dropped |
|---|---|---|---|---|---|
| checked | B1+ 3.34 → B1 3.29 | 4.8 → 5.5 | 28 → 32 | 36 (14) → 34 (8) | 2 |
| 2 | A2+ 2.49 → 2.49 | 7.2 → 7.2 | 23 → 23 | 18 (12) → 16 (7) | 2 |
| 3 | A2+ 2.55 → 2.51 | 5.8 → 6.5 | 8 → 9 | 10 (8) → 10 (5) | 0 |
| 4 | B1 3.03 → 3.03 | 4.8 → 4.8 | 18 → 18 | 33 (21) → 32 (16) | 1 |

(Table made before the partitive rule changed from `drop` to `check`: now fewer rows are dropped and some more are
„kontrolli”.)

On the checked lesson all of the methodist's misses are now found („asjad väga aeglasemal” → `copula` + `comp`,
„sellest ma” → `conn`, „elanikute” → `lessonForm`) and four learning points („probleem/probleemi/probleeme”,
„numbril/numbri/number”, „haldusfirma…”, five tries of „elanikke”); the „koosolekul” tries are too misheard to link.
The GEC corrections dropped in that run were all wrong or meaningless; the other lessons got no new `copula` / `comp` / `conn`
alarms (their `lessonForm` errors were `form` before).

**Mac update** as in „Analyzer fixes” above, with `gecGuard.js` added to the file list:
`for f in analysis.js index.js lessonSources.js profile.py httpJson.js readAloud.js monologue.js gecGuard.js; do …`.

## Kalibreerimine v3: the system's own quality, without labels (2026-12-09)

Owner 2026-12-09: „калибровка самой системы, а не ученика; для учителя минимум действий; система должна максимально точно
высчитывать уровень на основе уже имеющихся данных”. No new button or form for the teacher (the trial and the exam entry
were cancelled). So the formula is judged by three numbers the data already gives
(`crm-v2/src/features/lesson-recording/speechQuality.js`, pure, vitest; production run, read-only, numbers only:
`node tools/speech-calibration/quality.mjs`, see its header for `NODE_PATH` / credentials):

- **1a test-retest** — two lessons of one learner ≤ 14 days apart: `reliability` = 1 − (mean squared difference / 2) /
  variance of all lesson scores (scale-free, 1 = no noise); `noiseToSpread` = lesson noise / spread between learners;
  `levelJump` = how far the shown level moves between those two lessons.
- **1b growth** — per learner the least-squares slope of the lesson scores per 30 days; the school mean must not be < 0.
- **1c separation** — learners of the A2 / A2→B1 / B1→B2 course (the most frequent course of their 3 newest held
  main-line lessons, curriculum `level` A2 / B1 / B2) must come out in that order: `concordance` = share of learner pairs
  from two courses in the right order (0.5 = chance); `lessonConcordance` = the same per lesson (course of the journal
  lesson that day).
- Owner check: the 8 owner levels (fixture A…H of PR 1672) — only „not worse”, never fitted.

**Research 2026-12-09** (production read-only; 18 learners with ≥ 3 analysed lessons, 122 lessons, 79 retest pairs,
16 learners with a course; harness = the same metrics; transcripts and course texts stayed on the Mac, not in the
repository). A difference counts only when a paired bootstrap over learners (400 resamples, 90 %) is not below 0 on
any of 1a–1c and the owner check does not get worse. Baseline 90 % range: reliability 0.52–0.73, concordance 0.56–0.90
— so with this few learners only clear changes are visible.

| Candidate | 1a reliability | 1a noise/spread | 1a level jump | 1b growth /30 d (falling) | 1c learners | 1c lessons | owner exact / Σ steps | Verdict |
|---|---|---|---|---|---|---|---|---|
| **v2 today** | 0.644 | 0.71 | 0.071 | −0.006 (9/17) | 0.738 | 0.614 | 4/8 / 5 | — |
| **≥ 60 words in own statements (taken)** | **0.649** | **0.70** | 0.071 | **+0.007 (8/17)** | 0.738 | **0.628** | 4/8 / 5 | never worse in the bootstrap, taken |
| ≥ 100 words in own statements | 0.644 | 0.71 | 0.072 | +0.010 | 0.738 | 0.636 | 4/8 / 5 | reliability can fall (−0.013) |
| ≥ 150 words in own statements | 0.537 | 0.81 | 0.073 | +0.008 | 0.713 | 0.647 | 2/8 / 7 | worse |
| weighted median of lessons | 0.644 | 0.71 | 0.081 | −0.006 | 0.689 | 0.614 | 1/8 / 9 | worse |
| trimmed mean 10–25 % / Huber | 0.644 | 0.71 | 0.074–0.076 | −0.006 | 0.728–0.738 | 0.614 | 3/8 / 6–7 | worse |
| lesson weight = own-statement words | 0.644 | 0.71 | 0.070 | −0.006 | 0.738–0.748 | 0.614 | 3–4/8 / 6 | no gain |
| half-life 20 / 45 / 60 / 90 days; window 60–180 | 0.644 | 0.71 | 0.064–0.078 | −0.006 | 0.728–0.738 | 0.614 | 3–4/8 / 5–7 | no gain (jump ↓, owner ↓) |
| measures pooled over lessons before scoring | 0.644 | 0.71 | 0.069–0.072 | −0.006 | 0.738 | 0.614 | 2–4/8 / 5–8 | no gain |
| weights: no voc / no cas / no ten / equal | 0.613–0.651 | 0.70–0.76 | 0.064–0.089 | −0.021…+0.019 | 0.738–0.757 | 0.607–0.634 | 1–3/8 / 6–9 | owner worse |
| read-aloud: + every course text + all the learner's sheets (≥ 3–4 words) | 0.638–0.647 | 0.68–0.69 | 0.076–0.077 | −0.005…+0.003 | 0.786 | 0.632–0.642 | 3/8 / 6 | **rejected**: a hand check of the extra „read” sentences found mostly free speech that shares everyday 4–5-word phrases with 13 MB of course text (only sentences of ≥ 8 words were really read); owner F +1 |
| read-aloud: same, only sentences ≥ 6 words | 0.643–0.644 | 0.70–0.72 | 0.072–0.074 | −0.005…+0.013 | 0.728–0.748 | 0.606–0.609 | 3–4/8 / 6–7 | no gain (≥ 8 words: 10 sentences in 40 lessons) |
| leave out lines the ASR marks `unsure` (> 50 / 30 / 15 / 0 %) | 0.641 → 0.543 | 0.72–0.83 | 0.078–0.094 | −0.007…+0.076 | 0.748 → 0.699 | 0.610 → 0.576 | 3/8 / 7–10 | worse |
| errors / cases / tenses on own statements only (profile.py) | 0.640–0.647 | 0.70–0.71 | 0.073–0.085 | −0.008…+0.001 | 0.728–0.748 | 0.601–0.616 | 3–4/8 / 6–8 | no gain |
| cases / tenses in a fixed 100–200-word window (length-free) | single measure 0.26–0.37 (now 0.48) | | | | single 0.44–0.57 (now 0.53) | | | worse: speech length carries real level signal (cas ~ log words r = 0.58) |
| pace (words / min from the ASR timestamps) | single 0.61–0.63 | | | | **0.36–0.41 (reversed: A2 course fastest)** | | | rejected: segment times are not a level signal |
| mean / median / 90th turn length, long-turn share, speaking-time share | single −0.01…0.72 | | | | single 0.59–0.67 | | | each weaker than today's formula (0.738) |
| worksheet accuracy (`worksheetAssignments.score`) as a 2nd signal | retest 0.17 (50 pairs) | | | | 0.72 (10 learners, no A2 course) | | | rejected: too few and too noisy; sheet difficulty follows the course |
| `progressPoints` kind `exam` | — | | | | | | | none in production (2 points, both `teacher`) |

Single measures of today's formula (for the next try): err is the best separator (0.767 / 0.710) but noisy; voc is almost
pure noise (noise/spread 1.69, no order between courses); cas reverses B1 / B2 and falls over time (−0.15 / 30 d).

**Taken (formula, no profile change, no backfill):** `enoughSpeech(profile)` = ≥ 150 words **and** ≥ 60 words in own
statements (`statements.words`, sentences of ≥ 3 words; a profile without the count is judged by words only). A lesson of
short exercise answers („jah”, „kolm”, „ei tea”) is not free speech: in production one lesson (171 words, 46 in
statements, 90 % short answers) — the rule mostly guards the coming kids' / A2 lessons. Used by `usableLessons`,
`speechLevelView` month points and `speechQuality`. After the change (quality.mjs, same production data):
reliability 0.640 → 0.645, level jump 0.071 → 0.070, growth −0.006 → +0.007 / 30 d (falling 9 → 8 of 17), lesson
concordance 0.617 → 0.633, learner concordance 0.708 = 0.708, owner 4/8, Σ 5 = unchanged. (quality.mjs counts learners
with ≥ 3 counted lessons, the research harness with ≥ 3 analysed lessons, so its absolute numbers differ a little.)
`profile.py` is unchanged (`VERSION = 2`), so the Mac transcriber needs no update and no backfill.

**Next (when there is more data):** with 16 learners a 0.03 change is inside the noise; re-run `quality.mjs` monthly and
at ≥ 30 learners per course try again: err with its own reliability weight, a lower voc weight, a length-aware cas.

## EVKK võrdlus: the norms against learner texts with a known level (2026-12-09)

Owner 2026-12-09: „берём EVKK и сверяем данные”. Source: Eesti vahekeele korpus (EVKK) in ELLE, Tallinn University
(https://elle.tlu.ee; the old evkk.tlu.ee redirects there, `vers1` is broken). **License:** ELLE „Meist” — „ELLE tarkvara
on kasutatav MIT-litsentsi alusel ja EVKK tekstikogu CC BY 4.0 litsentsi alusel. Palume viidata Tallinna Ülikooli
digitehnoloogiate instituudile ja leheküljele elle.tlu.ee.” The download window says „Litsents: CC BY 4.0” too. So
internal analysis is allowed with attribution; the repository keeps only aggregated numbers (the texts carry the
writers' background data — never committed, they stay in `/tmp/evkk`). Access: the public ELLE API, the same calls as
„Päring” → „Laadi alla”, no login (`POST /api/texts/detailneparing`, `POST /api/texts/tekstidfailina`); 9 list queries
and 8 ZIP downloads with pauses.

**What the corpus has:** subcorpus „Eesti keele tasemeeksamid” (`clWmOIrLa`, 8 520 texts, 1 065 with a level: A2 303,
B1 290, B2 243, C1 229 — the level of the exam taken; passed or not is not public) and „Eesti keel teise keelena”
(`cFOoRQekA`, level assessed by ≥ 2 specialists: A2 92, B1 297, B2 152, C1 46). **No spoken subcorpus** (only 2 written
„kõne” exercise texts) and **no public error annotation** → errors are counted by our own rules (profile.py).

**Method** (`tools/speech-calibration/evkk.py` download / profile → `evkk.mjs`): every text goes through the same
`profile.py` v2 as a lesson (one text line = one learner line, no worksheet sources). Texts with ≥ 150 words (as
`MIN_WORDS`): 1 067 of 1 652. Medians (quartiles: `node tools/speech-calibration/evkk.mjs`):

| EVKK level (both subcorpora) | n | words | len | sub % | cas | ten | err /100 | voc % | today's score → step |
|---|---|---|---|---|---|---|---|---|---|
| A2 | 126 | 165 | 6.9 | 0 | 6 | 2 | 7.3 | 18.9 | 2.42 → A2+ |
| B1 | 325 | 238 | 9.4 | 31 | 8 | 2 | 5.2 | 16.8 | 3.25 → B1 |
| B2 | 345 | 250 | 11.0 | 40 | 8 | 2 | 3.7 | 23.5 | 3.57 → B1+ |
| C1 | 271 | 277 | 12.9 | 45 | 9 | 2 | 2.8 | 36.6 | 3.85 → B2− |
| *our speech, owner A2 / B1 / B2 (4 / 3 / 1 learners)* | | 325 / 604 / 676 | 5.3 / 7.4 / 7.6 | 17 / 28 / 28 | 6.8 / 9 / 9 | 2 / 2 / 2 | 5.5 / 3.9 / 4.6 | 17.5 / 15.9 / 23.1 | |

Level order (share of text pairs of two levels that the score puts in the right order, 0.5 = chance): **today's formula
0.888**; single measures voc 0.828, len 0.786, err 0.777, sub 0.747, cas 0.679, ten 0.612.

**Writing vs speech:** comparable — voc (the same values at the same level, and the same A2 ≥ B1 inversion), cas (speech
lessons are longer, ~500 words, and reach the same 6–9 kinds), ten (2 kinds at every level in both: it separates nothing
above A2). Not comparable — len (speech ≈ 0.78 × writing at the same level), sub (A2 exam letters have none, A2 speech
17 % from „kui / et / kas” in dialogue), err (speech has fewer errors per 100 words at the same level, and 63 % of speech
errors are `form` — non-existent forms, partly ASR / cut words — against 40–45 % in writing, where V2 is 35–46 %).

**Where our anchors sit:** voc [20, 35, 50] is far above both (written C1 median 36.6 ≈ our B1 start); cas B2 start 10
and ten B1 start 3 are hardly ever reached; err B2 start 3 ≈ the written B2/C1 border. So the top of the scale is
compressed: written B2 comes out B1+, C1 comes out B2−. A2 and B1 land on their own step.

**Candidates checked** (speech: `speechQuality` on production numbers, read-only, 18 learners / 113 lessons; corpus:
level order):

| Candidate | reliability | growth /30 d | learner conc. | lesson conc. | owner exact / Σ | corpus order |
|---|---|---|---|---|---|---|
| **today** | 0.645 | +0.007 | 0.708 | 0.633 | 4/8 / 5 | 0.888 |
| all anchors from EVKK (voc 15/20/30, cas 5/7/9, ten 1/2/3, err 7.5/4.7/3.3, len 5/6.4/8) | 0.631 | +0.019 | 0.708 | 0.631 | 1/8 / 9 | 0.885 |
| voc 15/20/30 (also 14/18/22, 12/17/22, 12/20/28, 14/22/30) | 0.628–0.637 | +0.015…0.022 | 0.708–0.723 | 0.631–0.636 | 1–2/8 / 7–9 | 0.895 (15/20/30) |
| cas 5/7/9 · ten 1/2/3 · len 5/6.4/8 | 0.632–0.658 | +0.005…0.014 | 0.708–0.738 | 0.621–0.634 | 1–2/8 / 7–8 | — |
| err 9/6.25/4.45 (writing borders) · 7.5/4.7/3.3 (speech-scaled) | 0.677 · 0.630 | −0.001 · −0.006 | 0.723 · 0.738 | 0.643 · 0.649 | 2/8 / 7 · 4/8 / 6 | — |
| only the B2 end (cas 5/8/9, voc 20/35/40, err 10/6/3.5) | 0.622 | +0.004 | 0.708 | 0.622 | 1/8 / 8 | 0.888 |
| len 5/7/8.5 | 0.653 | +0.018 | 0.708 | 0.631 | 4/8 / 5 | 0.886 |
| weights ten 0.05 → voc 0.15 / ten 0 → voc 0.2 / cas 0.1 → voc 0.15 | 0.637–0.645 | +0.014…0.022 | 0.692–0.723 | 0.627–0.640 | 3–4/8 / 6–8 | 0.899–0.909 |

**Verdict: no change.** Every anchor move towards the corpus lifts all our learners by about a third of a step and the
owner check falls from 4/8 to 1–2/8; weight moves that help the written order (more voc, less ten) make the speech
learner order or the owner check worse. Only len 5/7/8.5 is „not worse” everywhere, but its gain (+0.008 reliability)
is inside the noise (90 % range 0.52–0.73), so it is not taken. What EVKK does tell us: (1) the formula orders 1 067
independent learner texts by CEFR level well (0.888) — it measures a real level signal, not our lesson setup; (2) the B2
end is compressed — the B2 anchors of cas / ten / voc can move only when there are B2 learners with an owner level;
(3) ten is the weakest measure in writing too — the first candidate to lose weight at ≥ 30 learners per course.
Re-run: `python3 tools/speech-calibration/evkk.py download`, then
`$HOME/KeeleSeppTranscriber/venv/bin/python tools/speech-calibration/evkk.py profile`, then
`node tools/speech-calibration/evkk.mjs`.

## Informatiivsed mõõdikud (kaalu pole) (2026-12-09)

> Research basis and the standard CAF measures this profile lacks (fluency, MATTR, error-free clauses): `docs/RESEARCH_BASIS.md`,
> `docs/MEASURES_SPEC.md`; evaluating the system against ordinary lessons: `docs/PILOT_EVALUATION_PROTOCOL.md`.

Owner 2026-12-09 („yes” to the next step of the research arendaja 2026-12-09 23:04): `profile.py` now also records three
measures that may separate B2 speech from B1+, **without any weight in the level**. They live in
`analysis.profile.info`, are optional, and change nothing else:

- the profile `version` stays **2** — `profileVersion.js`, `speechLevel.js`, „Kõne areng”, „Kõne tase” and the parent's
  summary compare and count exactly as before; old v2 profiles simply have no `info` (no backfill, no recalculation);
- the old measures are byte-for-byte the same (pytest: the same lessons with and without `turn` give the same profile
  apart from `info`);
- nothing shows them in the CRM (not even a hidden admin line).

| field | what | research (10 pilot learners A–J, owner levels; EVKK 1 652 texts) |
|---|---|---|
| `info.longTurnShare` | % of the learner's own words (not read aloud, not repeated) said in turns of ≥ 20 own words. A turn = the learner's lines with no teacher line between (`turn` from `speechProfile.js` = number of teacher lines before; without it, consecutive lines with the same `prev`). Also `info.turns`, `info.longTurns`. | the only measure where the three B2 learners (70–78 %) are above all others (≤ 57 %); not testable on EVKK (written texts have no turns); leave-one-out not better than today |
| `info.lexB1Share` | % of the distinct content lemmas (S, V, A, D, known to Vabamorf) with a level that are B1 or higher; a lemma's level = its first occurrence (`word_level`, as `vocabulary.levels`). `null` without leveled lemmas. | best on EVKK (medians A2 9.5 / B1 12 / B2 22 / C1 32 %), but in lessons the topic sets the vocabulary (A2+ = B1+) |
| `info.b2Connectors` | connectors of `INFO_CONNECTORS` (seega, siiski, seetõttu, kuigi, pealegi, …) per 100 own words | EVKK medians 0 / 0 / 0.4 / 0.8, weak (AUC B1/B2 0.59) |

Why no weight yet: on 10 rated learners a fitted weight is overfitting, and `longTurnShare` depends on how well the
recogniser splits teacher and learner and on the lesson format (monologue tasks). **Re-check on 2027-01-06**, when the
owner has rated ≥ 20 learners (`tools/speech-calibration`: `loo.mjs`, `quality.mjs`) and enough new lessons have `info`.
Only then a weight may be proposed — as a new profile version, its own PR and the owner's yes.

Mac: the measures appear only after the installed copy `~/KeeleSeppTranscriber/app` gets the new `profile.py` and
`speechProfile.js` (see the PR / PROJECT_STATE entry for the exact commands); lessons before that have no `info`.

## „Salvesta tund klassis”: a classroom lesson on the teacher's device (2026-12-11)

Owner 2026-12-11: a lesson in the classroom (not online) is recorded with ONE button on the teacher's device; the
student does nothing (no QR, no phone).

- **Where:** the calendar lesson card (`LessonPanel.jsx`) of an individual lesson **today**, for staff, under
  „Alusta tundi”: „● Salvesta tund klassis” (`ClassroomRecordButton.jsx`). While it records: „Salvestan klassis ·
  12:34” + „■ Lõpeta”, „laen üles N”. Needs `recordingConsent == true` on the card (otherwise the button is off with
  the hint). Group lessons: not yet (a recording belongs to one student card).
- **Recorder (`classroomRecorder.js`):** `getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true,
  autoGainControl: true } })` → the same `TrackRecorder` as the room (now in `trackRecorder.js`; 5-minute standalone
  files, `AUDIO_BITS` 32 kbit/s), ONE track `room` → Storage `lessonRecordings/{id}/room_NNN.webm`. It lives outside
  React: closing the card or opening another CRM page does not stop it; the shell shows a pill „Salvestan klassis ·
  12:34 · ■ Lõpeta” (`ClassroomRecordingPill.jsx`, hidden while the card itself shows the recording); closing or
  reloading the tab asks first (`beforeunload`). One recording per tab. State: `classroomRecordingState.js`.
- **Screen lock:** the Wake Lock API keeps the screen on (asked again when the tab is visible again); without it (or
  refused) the card says „Hoia ekraan sees — lukus ekraaniga võib salvestus katkeda.” A microphone taken by a call
  or another app says so at once (`ended` event); the files recorded so far stay.
- **Document** `lessonRecordings/class_<studentId>_<ms>`: `mode: 'classroom'`, `tracks: ['room']`, `teacherUid`,
  `teacherName`, `studentId`, `studentUid: ''`, `studentName`, `title`, `language`, `status`, `segments`,
  `startedAt`, `updatedAt`, and the calendar lesson `scheduleId` + `occurrenceDate` (the same link as a Live
  invitation's `lesson`). No `invitationId`. `studentUid` is empty on purpose: the student's „Tundi salvestatakse”
  read rule never matches, the student and the parent see nothing.
- **Rules (`firestore.rules` `lessonRecordings` create):** two branches. Classroom: `mode == 'classroom'`,
  `tracks == ['room']`, `studentUid == ''`, no `invitationId`, id `^class_<studentId>_[0-9]+$`, the card's teacher
  (`teacherUid`/`teacherUids`) or an admin (`teacherCanInviteStudent`), consent on the card. Live: no `mode`, the
  accepted invitation as before. Update / read / Storage rules unchanged (Storage checks the recording's teacher and
  `status == 'recording'`, any track name). Emulator: `functions/lesson-recording-emulator.integration.js`
  („classroom recordings …”), `functions/storage-rules-emulator.integration.js` („classroom recording: room track …”).
- **School Mac:** transcribes `room` like any track (speaker `room`, shown as „Klass”); separating teacher and
  student voices is a separate task. Until then the speaking share leaves `room` lines out (`lessonAnalysis`), and
  „▶ Kuula” plays the `room` file (`clipAt`). `analysis.js` writes no `petLessonStats` without `studentUid`, so the
  learner's Harjuta gets nothing from classroom lessons yet.

## Kontaktitund: one `room` track, voices separated on the Mac (2026-12-11)

Owner 2026-12-11 („давай сейчас”). A classroom lesson is recorded as one track `room` (`lessonRecordings.mode:
'classroom'`, `tracks: ['room']`; the site part is a separate task). The Mac transcriber separates the voices fully
locally and free: sherpa-onnx (`sherpa-onnx-node` 2.0.3, Apache-2.0), pyannote segmentation 3.0 + WeSpeaker ResNet34-LM
embedding from k2-fsa's GitHub releases (`tools/lesson-transcriber/models/download.sh`, SHA-256 checked). No account,
no token, no audio leaves the Mac. Code: `diarize.js` (pure parts tested in `diarize.test.js`), `teacherVoice.js`
(`teacherVoice.test.js`), wiring in `index.js` `roomChunks` / `transcribeSegment`. Details: the transcriber README.

- **Teacher = his web-lesson voice.** Profile = mean speaker embedding of his `teacher` track (same `teacherUid`, 3 newest
  finished web lessons × 2 files), cached as numbers in `~/KeeleSeppTranscriber/voices/`. In a room file: closest cluster
  → teacher, the cluster least like him → learner, every other cluster to the nearer of the two.
- **No profile** → most talk = teacher, carried over to the later files of the same recording; `speakerConfidence: 'low'`.
- **No models / error / nobody heard** → speaker `room` (summary: „Klass”), never counted as the learner; `'none'`.
- Each whisper chunk has one speaker, so lines keep their real time (▶ Kuula) and errors come only from `student` lines.
- New fields on the recording (written by the Mac, admin SDK; rules unchanged): `speakerConfidence`, `diarization`
  (`model`, `parts[]` with `method`, `clusters`, `teacherMs`, `studentMs`, `bestScore`; numbers only).
- **Site must** play a `room` segment for ▶ Kuula: `recordingAudio.js` `clipAt` looks for `student`, then `teacher`
  track — a `room` fallback belongs to the site task.

### Täpsus (simulation, 2026-12-11/12, read-only)

`diarize-eval.js` mixed the teacher and student tracks of real web lessons into one track and compared the separation
with the separate tracks (10 ms frames where exactly one person speaks; truth = silero VAD per track). 4 lessons of 2
teachers, 3 five-minute parts each, profile from the teacher's other lessons (6 pieces), clustering threshold 0.9:

| | parts | accuracy | „student” time really the student |
|---|---|---|---|
| with profile | 12 | 94.2–99.7 %, mean 97.8 % | 64.8–100 %, mean 93.5 % (64.8 % = a part with only seconds of student speech) |
| no profile (talk time) | 12 | 11 parts same as above; 1 part flipped (5.3 %) | — |

End to end with whisper (TalTech model) on 2 mixed parts: 64 of 67 lines with a known speaker went to the right person;
3 wrong words out of 653; every line's time inside its own 5-min file. A fifth lesson was left out: its middle was
almost silent (student 2 short phrases in 15 min). Speed on the M-series Mac: 12–23 s per 5-min file (whisper itself
takes longer). Thresholds 0.6 → 0.8 → 0.9: 11–14 → 2–6 clusters, accuracy 94.7–99.3 → 96.5–99.3 → 96.9–99.3 %.
Limits: a real classroom has room echo, one laptop microphone and maybe several learners — the simulation is two clean
headset tracks; check the first real kontaktitund by ear.

## Weak learners: ASR audit fixes (2026-12-18, PR „asr-weak-learners”)

Basis: the ASR audit 17–18.12 (24 fragments, 4 lessons A1/A2/B1/B1, `docs/ASR_ACCURACY_AUDIT_2026-12.md`). Owner approved
three fixes; all in `tools/lesson-transcriber` (`lib.js`, new `asrPipeline.js`, `index.js`, `analysis.js`,
`speechProfile.js`, `profile.py` revision 3). Only the **learner's track** of an Estonian lesson changes; the teacher's
track, the CRM, rules and functions do not. Old lessons are not re-transcribed (separate owner decision).

1. **Grouping** (`STUDENT_CHUNKS`): the learner's VAD segments are joined across pauses ≤ 2 s into chunks ≤ 28 s
   (teacher: 1.2 s / 25 s as before). Plist switch `ASR_STUDENT_GROUPING=off`.
2. **Second pass** (`asrPipeline.js`, `lib.js withParts / markDisagreement`): every Estonian chunk of the learner is read
   again *cut differently* — its finer parts (the old 1.2 s grouping) one by one; a chunk of one part is read with beam 8.
   Words of the first reading that the second did not hear the same way go into the line's `unsure` (+ `asrCheck` =
   their number). An error in a sentence with an unsure word was already „kontrolli salvestisest” (not counted, not in
   homework / Harjuta / pet); a sentence with more than a third of its words unsure is not judged at all (as before).
   `profile.py` revision 3: an error whose evidence contains an unsure word is left out of `errors`, `errorCount`,
   `errorsPer100` and the map, and counted in `profile.asrDoubt {errors, words}` (`speechProfile.js` sends `doubt`).
   Switch `ASR_SECOND_PASS=off`.
3. **Mixed phrases** (`lib.js mixedCandidate / estonianRuns`): a learner chunk the Russian model took is also read by the
   TalTech Estonian model, but only when the Russian is doubtful (detection p < 0.95, or Latin letters in the Russian
   text — the audit's clear Russian was 0.98–1.0, its mixed phrases 0.83 / 0.92; trying every Russian chunk made
   TalTech „translate” clear Russian into fluent invented Estonian). Runs of ≥ 3 words with ≥ 2 known Estonian words of
   3+ letters (level lists A1–C1) become an extra line `{lang: 'et', mixed: true}` right after the Russian one; its
   sentences are always „kontrolli”; `learnerSpeech` counts it in Estonian words, not again in all words; monologues
   (the student reads them) leave it out. A long English sentence (5+ words, mostly English) in an Estonian line gets
   all words `unsure` and `english: true`. Switch `ASR_MIXED=off`.

The recording gets `asrChecks: { version: 1, grouping, secondPass, secondPassCut, mixedTried, mixedLines, mixedWords }`.

**Fluency data for `docs/MEASURES_SPEC.md` §7** (same PR, new optional fields, read by `fluency.py` since 2026-12-18, `analysis.profile.fluency`, see `docs/MEASURES_SPEC.md` §9):
- learner line `wordMs`: the time of every word of `text.split(' ')` as a **flat** list `[start0, end0, start1, …]` in
  ms from the line's `startMs` (Firestore stores no arrays inside arrays; small numbers keep the document small); from
  whisper's token offsets (`-ojf`, no DTW); only when the words match the text (92 % of learner lines in the test);
  merged lines join their lists, a part without times drops them for the whole line;
- line `repeats`: how many repeated words / groups `collapseRepeats` took out;
- recording `studentVad`: the learner's raw VAD intervals, flat `[start, end, …]` in lesson ms (live parts appended);
- size: ~10 bytes a word in `rawLines` and `transcript`; the longest audit lesson (2 500 learner words) was 310 KB. If
  `rawLines` + `transcript` JSON exceed 700 KB, `fitWordTimes` drops `wordMs` first from `rawLines`, then from the
  transcript (logged). No subcollection needed so far.

**Before → after on the audit set** (26 learner 5-min files = 130 min, and the 24 clips; local only, nothing written;
scripts in the audit's scratch folder, not in the repo):

| | before | after |
|---|---|---|
| same sound cut differently (5-min file ↔ clip), words that differ: A1 / A2 / B1 / all | 57 / 35 / 29 / 36 % | 62 / 34 / 36 / 41 % |
| difference from TalTech on the whole fragment (context reading): A1 / A2 / B1 | 58 / 38 / 10 % | 58 / 27 / 15 % |
| median learner chunk | 1.8 s | 2.4 s |
| learner's Estonian words marked unsure: A1 / A2 / B1 / all | 11 / 16 / 16 / 15 % | 23 / 26 / 24 / 24 % |
| GEC errors (recasts + llammas-gec + noise + guard, no AI second look): all / counted / „kontrolli” | 48 / 16 / 32 | 39 / 14 / 25 |
| speech profile errors counted (before = revision 2, which ignored unsure words): A1 / A2 / B1 | 6 / 6 / 29 | 4 / 2 / 16 |
| Estonian words brought back from mixed phrases | 0 | 32 (4 lines, incl. the audit's example 5) |
| long invented English marked unsure | 0 | 2 lines (incl. example 4) |
| learner track processing time (seconds per audio minute) | 8.5 | 9.7 (+14 %) |

Honest reading: the grouping **did not** make the text itself more stable on this small set (100–300 words per level is
within noise); an A1 learner's pauses are mostly longer than 2 s (median 4.5 s — the teacher speaks between), so a pause
rule cannot help him. The gain is in marking: unsure words up from 15 % to 24 %, so fewer misheard words feed the counts
— profile errors from 41 to 22, GEC counted from 16 to 14. The audit's example 1 („Ma ei jõu” → „jõua”) is still
counted: both readings heard „jõu”. A whole lesson costs about +1 min of transcription (the window 02–07 used ≤ 2 h on
the busiest night). A human-labelled set (the audit's review page) is still needed for real accuracy.

**Rollback** (Mac): `ASR_STUDENT_GROUPING` / `ASR_SECOND_PASS` / `ASR_MIXED` = `off` in the plist and
`launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber`; or the whole copy:
`cd ~/KeeleSeppTranscriber && rm -rf app && mv app-backup-<date>-asr app && launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber`.
Code: revert the PR.

## Level gate: what is counted and what is „kontrolli” (2026-12-18, PR „asr-level-gate”)

Basis: the machine-labelled ASR audit (AUTO_LABEL 18.12: 24 learner windows, every window read by 6 recogniser
variants and voted word by word; an estimate, not a human label). Word accuracy of the saved text on the learner's
Estonian:

| learner | accuracy (estimate) | range | wrong words whisper marked „unsure” |
|---|---|---|---|
| A1 | ~36 % | 20–77 % | |
| A2 | ~58 % | 46–82 % | |
| B1, fluent | ~89 % | 84–95 % | 4 of 14 |
| B1 speaking mostly Russian (Estonian fragments) | ~10 % | 0–47 % | |
| all learners | ~63 % | 52–84 % | 37 of 117 (32 %) |
| teacher (B1 lessons / A1–A2 lessons) | ~83 % / ~70 % | | |

Of the 19 errors the analysis showed in those windows, ~8 were confirmed by all variants, 7 looked like recogniser
errors, 4 were disputed. Two of the 7 were **counted** („Ma ei jõu” → „jõua”, „lahkeks” → „lahkelt”), and one lost
word („Mul” in „Mul on kõik korras”) made a false word-order error.

**Counting rules** (`tools/lesson-transcriber/asrGate.js`, run in `index.js` after the noise filter, before the GEC
guard; nothing is dropped — an error that fails a rule gets `unsure: true` + `asrGate: <reason>`, i.e. „kontrolli
salvestisest”: shown to the teacher, not counted, not in homework / Harjuta / the pet):

1. **Weak learner** — the student card's `level` is A0/A1/A2 (first CEFR level in it, „A2→B1” = A2), or under half of
   the learner's words in the lesson were Estonian, or the line is a mixed phrase (`mixed: true`): an error counts only
   when **both readings agree on the words involved** (the words the correction changed or moved; the whole sentence
   when it only added a word): read twice, none of them read differently or lost, no extra word right before / after
   one of them. A transcript without a second reading (`ASR_SECOND_PASS=off`, transcribed before this PR) → not
   counted for a weak learner. Reason: `nõrk tase: kaks lugemist ei ühti` / `nõrk tase: teist lugemist pole`.
2. **Word order** (kind `sõnajärg`), every level: not counted when the two readings differ in word count for the
   sentence (a dropped word moves the others). Reason: `sõnajärg: lugemistes eri arv sõnu (sõna kadunud?)`.
3. **Ending only** (every changed word is another form of the same word, `jõu → jõua`), every level: not counted when
   the readings disagree on the changed word. Reason: `ainult lõpp: kaks lugemist ei ühti`.

A line the teacher corrected in the CRM (`corrected: true`) is ground truth and is not gated. An error already
`unsure` is left alone. Old lessons are **not** re-analysed (`ANALYSIS_VERSION` stays 7; a new version would re-run
every old lesson).

**New transcript line fields** (`lib.js markDisagreement`, learner's Estonian lines with the second pass): `asr2: true`
(read twice), `asrDel` (word indexes the second reading did not hear), `asrIns` (word indexes before which only the
second reading heard a word; an extra word between two lines goes to the later line). `mergeDialogue` shifts them like
`unsure`; a merged line is `asr2` only when both parts were. New analysis field `analysis.asrGate { checked, marked,
weak, share, level, reasons }`. The level is read (read only) from `students/{studentId}.level`.

**Effect on the audit set** (simulation: the saved text vs one other variant as the „second reading”; the 6 errors
that were counted): with the VAD-chunk variant counted 6 → 3 (both false ones and one disputed out, the 3 kept are all
confirmed); with the greedy variant also 6 → 3; with the slowed-audio variant 6 → 1 (2 confirmed real errors also go to
„kontrolli”). The 13 that were already „kontrolli” stay so. **Limit:** our own second reading is the same TalTech
model on the same sound; where both readings hear the same wrong word (the earlier PR found „jõu” in both), no rule can
see it — then only listening helps. The rules make the count stricter for A1/A2: fewer counted errors, more „kontrolli”.

Rollback: revert the PR (no data migration; the new line fields are ignored by older code).

## Brain check: style and teacher „recasts” are not the learner's errors (2026-12-18, PR „bank-brain-1218”)

Basis: 10 recent analysed B1 lessons (14–17.12; the school had no B2 learner lesson in the window), prod read only;
158 errors in `analysis.errors` labelled by hand (methodist): **R** real learner error, **F** the learner's sentence was
fine (GEC style), **N** recogniser noise / fragment, **T** a teacher „recast” that was not one. Labels and scripts are
local (scratch), not in the repo (real lesson text).

Rules (all in `tools/lesson-transcriber`, no model except the GEC call for recasts):
1. **Style, not an error** (`gecNoise.js styleOnly`, drop): a long / short form of one word (`temal → tal`, `nemad → nad`,
   `kõigil → kõikidel`, `oleksid → oleks`); **word order only**, except the verb-second inversion after a fronted
   adverbial („Esmaspäeval ma mängisin” → „… mängisin ma” stays a real error; „Näiteks nad võiksid…”, „Mis on tähtis
   teise inimese jaoks?” no longer count); **only words taken out** when the learner repeated a word („annad, annad”).
2. **One line repeating a sentence = one error** (`gecNoise` drops the same `startMs + said + corrected` twice).
3. **Teacher recast must hold in GEC** (`analysis.js recastHolds`, `index.js`): the words the teacher „changed” must
   survive the GEC model run on the teacher's sentence; else dropped into `analysis.noise.dropped` (`source: teacher`).
   Caught: „lugeb raamatuid” → „lugemine raamatuid”, „kättesaadavad” → „kätesse”.
4. **Short line with a word in no level vocabulary** (`gecNoise(…, { known })`, ≤ 3 words): kept for the teacher but
   `unsure` (not counted): „Teedab väga.”, „Hobse taga.”, „Teistad läksid.”.

**Before → after on the 158** (counted = not `unsure`, what feeds percentages, topics, homework, Harjuta, pet):

| | before | after |
|---|---|---|
| shown errors (R / F / N / T) | 158 (52 / 30 / 73 / 3) | 137 (52 / 16 / 69 / 0) |
| counted errors | 76 | 56 |
| counted: real / false (F+T) / noise | 30 / 18 / 28 | 29 / 7 / 20 |
| precision of counted errors | 39 % | 52 % |
| real errors dropped | — | 0 (1 real „koeru” moved to „kontrolli”) |

**Still open (needs labelled data, not rules):** (a) recogniser noise is the biggest group (69 shown, 20 counted): a
misheard sentence that happens to be a plausible Estonian form cannot be told from a learner error without the audio;
(b) **missed errors**: the noise filter drops some real ones (about 10 of the 110 dropped in these lessons, e.g. „ta ei
saa mõtta” → „mõelda”, „pojad on vaja” → „poegi”): its „swap” rule sees a content-word swap; (c) **wrong speaker**: a few
counted „errors” are the teacher's line or a task text read aloud on the learner's track („Kas sa tegid kodutööd
valmis?”, „Kui soovid, võid vastust muuta”) — needs diarization labels; (d) GEC rewrites of correct sentences that are
not order / variant / repetition („Ei unusta olulist asja” → „… olulist”, „pidin kohvi keetma” → „keeta”) — 7 left.
The audit review page (`docs/ASR_ACCURACY_AUDIT_2026-12.md`) is the place to label them.

**Rollback:** the copy `~/KeeleSeppTranscriber/app-backup-20261218-bankbrain` (`rm -rf app && mv app-backup-… app`
keeps `node_modules`, `models`, `didactics` inside the backup only if they were there — they were not copied, so move the
three files back instead: `cp app-backup-20261218-bankbrain/{analysis.js,gecNoise.js,index.js} app/`), then
`launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber`. Code: revert the PR.

## Täpsus 2: accepted variants, meaning changes, fragments (2026-12-22, PR „analysis-precision”)

Owner 22.12: „проверь все данные и исправь / улучши что надо” — too many shown errors were not errors. Basis: the night
analysis of three lessons of 21.12 (A2 + 2 × B1, 183 shown errors) and, as an unseen check, two lessons of 20.12 (A1,
B2, 59), prod read only. Every shown error labelled by hand: **R** real learner error with a usable correction, **F** the
learner's sentence was right, **B** a real error but the correction is wrong or changes the meaning, **U** unclear
(misheard speech, a fragment, a text read aloud). Labels and scripts stay local (real lesson text), not in the repo.

Rules (`tools/lesson-transcriber`, no new model):
1. **Accepted variants are put back** (`gecNoise.js acceptedVariants`, after the old word rules). Each change of a
   correction (a gap between the words both sentences share) is judged alone and put back to what the learner said when
   it is: words added after the learner's last word / a trailing „ja” taken out (the line was cut); „ei” added after
   „ega”; indicative ↔ conditional of one verb outside an et- / kui-clause („ei tea” → „ei teaks”); olema's past ↔
   present or a negated past ↔ present (a tense change changes the meaning); one modal verb for another („ei pea
   tulema” → „ei tohi tulla”); a plural total object in the nominative after a finished action („saime uued raamatud”);
   the last word of a short line that is a subject pronoun („Ma arvan nad…”); a verb added to, or the conjunction
   swapped in, a cut clause of ≤ 3 words at the end („…, sest tihti internet.”); a discourse word („samuti
   esiteks”, „nagu”), the learner's own try next to it („puhkata, puhata”, „kinnis, kinnisvara”), a restart („kui lund
   sajab, vihma sajab”); words only joined or split („üllatus pidu”); the shared ending of two joined words
   („sõpradega või vendadega”). Nothing left → the error is dropped (`noise.dropped`, why „õige variant: …”); something
   left → judged again by the word rules on the cleaned correction, which the error then shows (`corrected`, `kind` made
   again, `reverted: [reasons]`; `noise.trimmed` counts them). Word order alone stays free except verb-second, which is
   now also found after a two-word front („Minu arvates see film on…”) and after a clause in front („Kui ilm on ilus,
   lapsed mängivad…”); a front with a subject or a verb in it („Ma olen rahul sellega”) is free order.
2. **A correction that says one word twice** („sinult või sinust” → „sinust või sinust”) is dropped.
3. **GEC fragments** (`fragmentOnly`): ≤ 3 words, no subject pronoun and no finite verb („Pildistada metsas.”, „Korra
   päev.”) — dropped when the line was already doubtful (misheard words), else „kontrolli”. Teacher recasts are not
   touched by this rule.
4. **Teacher recast = the base of the learner's word** („Pühapäevane turg …” — „Pühapäev.”: the teacher names the word,
   does not correct it) is not a recast (`analysis.js baseOf`).
5. **Second look** in batches, never „answered 0” silently; long „noise” → „kontrolli” (see „Second look” above).
6. **Topics by what changed** (`analysis.js pairTopic`, the same in `crm-v2/…/errorReview.js`): a pronoun's form → cases
   („segavad neil → neid” was „verb forms”), a verb's person / tense / infinitive → verb, a place or „with” case → cases,
   any other ending → form („kodutööd → kodutöid” was „verb forms” because of the final -d).
7. **The topics count only sure errors** (`errorTopics`): the Mac counted „kontrolli” errors in `focus` and in the
   „— N раз” lines of `summary.raske` (the CRM recounted them, the summary text did not). `withFocus` leaves out the
   model's own „raske” lines that repeat a counted topic (the model is told the topics and said them again).
8. The steps between the transcript and the summary are one module, `errorPipeline.js` (`lessonErrors`), used by the
   night worker (`index.js analyzeNext`) and by `reanalyze.js` — the same code for a re-run.

**Before → after** (simulation: the new filters on the stored errors, the second look run again with the local model;
the GEC model itself was not re-run). Shown = what the teacher sees; counted = not „kontrolli”.

| | shown before | shown after | counted before | counted after |
|---|---|---|---|---|
| tuned on: 21.12 A2 + 21.12 B1 (134) | 134 (R 39 / F 19 / B 8 / U 68), P 29 % | 103 (R 39 / F 2 / B 6 / U 56), P 38 % | 28, P 50 % | 19, P 74 % |
| checked on: 21.12 B1 + 20.12 A1 + 20.12 B2 (108) | 108 (R 28 / F 15 / B 8 / U 57), P 26 % | 94 (R 28 / F 11 / B 8 / U 47), P 30 % | 20, P 35 % | 14, P 50 % |
| all five (242) | 242, P 28 % | 197, P 34 % | 48, P 44 % | 33, P 64 % |

Recall: no real error was lost from the shown list (67 / 67) nor from the counted list (21 / 21). False errors (F)
shown 34 → 13. The tuned rules generalise only partly to the unseen B2 lesson: most of its F are other kinds („autoid”
→ „autosid”, „kõikides kohtades” → „kõikjal”, past → conditional).

**Still open:** U (misheard speech, a text read aloud that is not on the lesson's worksheets) is the largest group (47 of
94 shown on the check set) and is mostly „kontrolli” already; a reader-side fold for „kontrolli” errors in the CRM list
needs a mockup first. Partitive ↔ total object of a singular noun („valin rahulikku puhkust” → „rahuliku puhkuse”) is
left to the GEC guard's „osastav võis olla õige”.

**Re-run of chosen lessons** (`reanalyze.js`, dry run by default): backs up each lesson's `analysis` to
`~/.keelesepp-helpers/backups/analysis-<YYYYMMDD>-<id>.json` (never overwritten), runs `lessonErrors` with the local
GEC and review models and the GEC guard, prints old vs new counts (`--list`: every error and every drop). `--write`
updates only the error fields of the first part (errors, noise, asrGate, guard, review, focus, checked, the counted
lines of `summary.raske`, `reanalyzedAt`) and refuses when the analysis changed since the backup; `--pet` also rewrites
the learner's practice in `petLessonStats` (student-visible). The audio cross-check is not run again (its „kontrolli”
marks are carried over). Restore: `node reanalyze.js --restore <backup.json> --write`. Writing needs the owner's yes.
`ANALYSIS_VERSION` stays 7: old lessons are not re-analysed by the worker.

**Rollback:** revert the PR; for re-analysed lessons, `reanalyze.js --restore` with the backup file.

## Täpsus: teacher corrections as ground truth (2026-12-18, PR „asr-corrections”)

Basis: the ASR audit's item 1 (owner wants the system „even more accurate”). Without a human reference the real
accuracy cannot be measured (the audit measured only disagreement between readings), and teachers had pressed „Pole
viga” / „Viga” 0 times in a month. The loop:

1. **Correct a line** (CRM UI, built 2026-12-20 from the approved mockup `accuracy/`, PR „transcript-corrections”):
   „Tunni tekst” (`TranscriptView.jsx Transcript editable`, inside `RecordingText` — student card → Areng → Tunnid →
   „Tunni analüüs”, and Tunnid → a lesson row) gives every line ▶ (that line: start −1 s … end +1 s, a line without
   `endMs` until the next line's start; `transcriptCorrection.js lineClip` + `recordingAudio.js useClipPlayer`) and ✎
   (textarea + „Salvesta” / „Tühista” / „Rida oli müra” = empty correction; hint „Kirjuta nii, nagu õpilane päriselt
   ütles — ka vigadega.”). A corrected line shows the corrected text, a green „parandatud” and „oli: ~~original~~” — only
   while the line still has that original (as the Mac). Default filter „Õpilane” (the training data). The live view
   during the lesson (RoomRecorder) stays read-only. The document is `transcriptCorrections/{recordingId}_{lineIdx}`
   (`lineIdx` = index in that part's own `transcript` array; a joined lesson keeps each line's `src`, `srcIdx`,
   `srcStartMs` from `lessonTimeline.js joinRecordingParts`), built by `transcriptCorrection.js correctionEntry`
   and written by `services/firebase/transcriptCorrections.js save` (setDoc; no delete — saving again overwrites; taking
   a correction back writes the recogniser's text with `keepSame`). `listForLesson` reads a lesson's corrections in one
   `recordingId in [...]` query (+ `teacherUid == uid` for a teacher).
   **Rules** (`firestore.rules` `match /transcriptCorrections/{id}`): read = admin or the doc's `teacherUid`; create/update
   only by **the recording's own teacher** (`get(lessonRecordings/{recordingId}).teacherUid == uid`, `teacherUid ==
   byUid == uid`, id = `recordingId + '_' + string(lineIdx)`); no delete. Admins see others' corrections read-only. No
   key list or size limits in the rule: the compiled rules were ≈ 19 bytes under the 256 000 B limit with it (measured
   2026-12-20 in `rules-size-probe-c1939a`); the Mac's `accuracy.js usableCorrection` checks types and applies a
   correction only when `original` equals the stored line. Emulator test `functions/transcript-corrections-emulator.integration.js`.
2. **The analysis uses it** (`tools/lesson-transcriber/accuracy.js applyCorrections`, `index.js lessonCorrections`):
   when a lesson is analysed, the Mac reads its parts' corrections (one `in` query) and puts the corrected text in place
   of the recogniser's — only while the stored line still has the text that was corrected (a re-transcription changes
   the lines; then the old correction is ignored). A corrected line has no unsure words and `corrected: true`, its
   sentences are never „kontrolli”. An empty correction removes the line. A correction does **not** re-trigger the
   analysis of an already analysed lesson yet (next step: a „Analüüsi uuesti” request, or bump on correction).
3. **Measure** (`tools/lesson-transcriber/accuracy-report.js`, read-only, Admin SDK, pseudonyms T-A…, no sentences):
   WER/CER per level (the correction's `level`), per teacher (recording's `teacherUid` → pseudonym), per speaker; the
   false-error rate = „Pole viga” / („Pole viga” + „Viga”) of decided errors, and „Pole viga” share of all shown errors
   (a floor) from `lessonRecordings.errorReview`. `--since YYYY-MM-DD` (default 60 days = the audio's lifetime),
   `--json <file>` saves locally; `--write` is refused. WER = word edit distance (punctuation and capitals ignored) /
   words of the teacher's text; CER the same on characters.
4. **Later:** the pairs (line audio window + corrected text) are the training set for a TalTech LoRA fine-tune
   (audit item 5) — collect 200–300 corrected learner lines first. Audio is deleted after 60 days: the fine-tune must
   cut its clips before that.

**Weak learners' sentences no longer disappear** (same PR, `analysis.js`):
- `MAX_SENTENCES` 60 → **200** (60 cut long B1 lessons after ~40 min: 5 of 105 lessons). GEC is local, ≈ 1–2 s a
  sentence at night; the second look (gemma) reads errors, not sentences.
- `vocabularyCheck`: a sentence with 2+ words outside the EKI level lists (how A1/A2 learners speak) was dropped; now,
  if at most half of its words are unknown, it is judged and its error is **„kontrolli salvestisest”** (unsure: not
  counted, not in homework / Harjuta / pet). More than half unknown → still dropped (mostly words that do not exist).
- `ANALYSIS_VERSION` is unchanged on purpose: old lessons are not re-analysed (owner decision if wanted).
- Risk: more „kontrolli” lines in the teacher's error list for A1/A2 lessons; the gemma second look still drops noise.

## Otse transkriptsioon (live): „Õpilane räägib · otse” (2026-12-20, PR „live-transcript”)

Owner 2026-12-20: „учитель входит в урок, ведёт его, система сама подсказывает где ошибки, что с ними делать, как ученик
говорит”. During a recorded web lesson the teacher sees, a few seconds after the learner spoke, the learner's own words
(only the learner's audio track) with possible errors underlined and the fix next to them, plus one-tap actions.
Approved mockup: card „Õpilane räägib · otse” + „Abiline” (`printimiseks/live-abiline-makett/makett.png`, outside the repo).

**Data path — no Firestore rule, no Storage rule change.** `firestore.rules` is at its compiled-size limit (≈ 255 981 /
256 000 B after the transcript-corrections PR), and the learner may read the `lessonRecordings` doc while it records
(„Tundi salvestatakse” indicator), so nothing live goes into Firestore. Everything sits in the recording's own Storage
folder, whose existing rule (`storage.rules` `lessonRecordings/{recordingId}/{fileName}`) lets only the recording's
teacher write (while `recording`, audio < 20 MB) and only that teacher and admins read:

1. **Browser (teacher's room, `RoomRecorder.jsx` + `liveChunker.js`).** Only while the recording runs (so only with
   `recordingConsent` on the card — the same gate), only for Estonian lessons (`recordingLanguage(subject) === 'et'`) and
   only while a fresh Mac heartbeat says `live.on` (`transcriberStatus.js` → `live`). A second MediaRecorder on the
   learner's incoming track (the 5-minute recording is untouched) cuts short standalone files: at a pause ≥ 600 ms after
   ≥ 2.5 s, at most 8 s; a file with < 400 ms of speech is thrown away in the browser (the VAD is `talkMeter.js`
   `createVad` on an AnalyserNode that is never connected to the speakers). Upload:
   `lessonRecordings/{recordingId}/live-{seq 6 digits}-{startMs}.{webm|m4a|ogg}` (`lessonRecordingsService.uploadLiveChunk`;
   `startMs` = ms from the recording start, the clock of the 5-minute files and „Hetk”). A lost upload is ignored.
2. **School Mac (`tools/lesson-transcriber/liveTranscript.js`, wired in `index.js` `liveLoop`).** A separate loop that runs
   at **any hour** (not limited by `TRANSCRIBE_HOURS`), beside the night batch and the old 5-minute `liveWork`. It listens
   (`onSnapshot`, Admin SDK) to `lessonRecordings` with `status == 'recording'` (not `mode: 'classroom'`, not English),
   lists `live-*` files of the newest **3** such lessons (`MAX_LESSONS`; every 1 s while files come, every 3 s otherwise),
   and for each file oldest first: download → 16 kHz WAV → whisper.cpp with TalTech's Estonian model (`-l et`, beam
   `LIVE_BEAM` = 5, `--vad` with the Silero model, `-mc 0 -sns`, no language detection, no second pass) → one line →
   every Estonian sentence of 2+ words to the GEC model (`llammas-gec`, 15 s timeout, `keep_alive 15m`) → `judgeCorrection`
   + `gecNoise` (the same filters as the lesson analysis; a sentence with an unsure word keeps its errors `unsure`) → word
   spans (`wordChanges`; a word-order fix or more than two changes = one span over the changed part, `wholeChange`).
   A file older than **30 s** (`MAX_LAG_MS`) when its turn comes is **skipped** (a `skipped` line, the card counts them):
   late live text is useless and the queue must never grow. **The files are kept** (owner 2026-12-20: audio + ASR text +
   the teacher-confirmed error = training data; also late and unworked ones) and are kept up to 5 years
   (`CLIP_KEEP_DAYS`, „Säilitamine”; the full audio still goes after 60 days). The worker lists from near the newest handled seq (`fromSeq`, GCS
   `startOffset`) and after a restart skips the seqs already in the lines file. Each line is logged
   with `asr … ms`, `gec … ms`, `lag … ms`.
3. **Lines file.** The Mac writes the lines of a lesson into Storage (since Abiline v2, 2026-12-21: **all** lines — the
   newest 200–300 in `live-lines.json`, older ones moved in steps of 100 to `live-lines-archive.json`; `v: 2` adds
   `hints[]`, `summary`, `archivedUpTo` and per line `filter` / `glued`, see „Abiline v2” below):
   `lessonRecordings/{recordingId}/live-lines.json` = `{ v: 1, updatedAt, lines: [{ seq, startMs, endMs, text, unsure[],
   errors[{ from, to, fix, kind, unsure? }], status: 'checking' | 'done' | 'skipped', lagMs, at, checked?, audio,
   audioOffsetMs? }] }` — `audio` = the line's kept short file, `audioOffsetMs` = where its speech starts in that file.
   `from` / `to` are word indexes in `text.split(' ')` (from == to: a missing word). A line is written twice: first
   `checking` (the text, as soon as whisper is done), then `done` with the errors. It is kept with the live files
   (up to 5 years, „Säilitamine”). After a Mac restart mid-lesson the file is read back first.
4. **Teacher card (`live-classroom/LiveSpeechCard.jsx`, `liveSpeech.js`, `liveSpeech.css`).** On top of the teacher's side
   panel (`TeacherSidePanel` `top`), visible on every tab, desktop/tablet only; never rendered for the learner or a guest
   link. It polls the lines file (`subscribeLiveLines`: `getMetadata` every 1.5 s, the file itself only when its generation
   changed; 4.5 s while the file does not exist yet). Newest line at the bottom, autoscroll unless the teacher scrolled
   up; time = minute:second of the recording; errors red underlined + „→ fix” in green, `unsure` ones dashed grey
   („võib olla valesti kuuldud”). Status dot: **kuulab** / **Mac pole kättesaadav** (no fresh heartbeat) / **otse tekst on
   Macis välja lülitatud** (`LIVE_TRANSCRIPT=off`) / **nõusolekut pole** / **ootab salvestust**. A tap on an error opens
   „Abiline”: **✓ Vigade hulka** saves a „Hetk” (`lessonMoments`, existing rules) labelled `Viga: <said> → <fix>` at the
   place of the line in the recording (`atMs = line.startMs`), so it is listed in „Tunni analüüs” → „Hetked” and plays from
   there; **Lisa kodutöösse** gives „Paranda oma lause tunnist: „<sentence>”” as a homework task of this lesson
   (`homework.createFromLesson`, due in 7 days, the answer is not given away). The whole text stays in the nightly
   transcript and analysis as before. **▶** next to a line (and on Abiline's live hint) plays the learner's own short file
   from `audioOffsetMs` (`LiveAudioButton.jsx`; the URL is asked with `lessonRecordings.audioUrl` only on the press — the
   existing Storage read of the folder by the recording's teacher and admins). Training pair: a „Hetk” saved from a live
   error has `recordingId` + `atMs` == the line's `startMs` → its line in `live-lines.json` (ASR text, fix) and its `audio`
   file; `lessonMoments` rules allow no extra fields (`hasOnly`), so nothing more is written there.
5. **Heartbeat.** `transcriberStatus/{host}.live = { on, lessons, lagMs }` (lib.js `heartbeat`); staff read it already.

### Abiline v2 — one hint at a time (2026-12-21, PR „abiline-v2”)

Owner approved mockup A (`printimiseks/abiline-makett-v2/`, outside the repo). Why: on the first live day (21.12.2026,
3 lessons, `printimiseks/abiline-analuus/raport.md`) only 23 % of the flagged lines were errors worth saying (53 %
recognition noise — Russian in Latin letters, misheard words, reading aloud; 13 % fragments cut mid-sentence; 11 %
wrong GEC fixes), 1.4–2.1 red marks per minute, and the teacher pressed nothing. The card now shows one checked hint
with a ready teacher question; the running text is folded.

**Mac (`tools/lesson-transcriber/liveHints.js`, pure; used by `liveTranscript.js` `checkLine` and `linesFiles`).**
1. *Line filter* (`lineFilter`): `foreign` — Cyrillic, or Russian written in Latin letters (`RU_LATIN` word list +
   letter shapes such as a final „-õ” for „ы”, „zh”), or > 60 % of the content words unknown to the EKI level
   vocabularies (`known`, loaded once in `liveLoop`); `reading` — the line matches the lesson's worksheet texts
   (`readAloud.js` `readMatcher` on `lessonSources.js`, the same sources as the night analysis; loaded in the background
   per live lesson, again every 3 min); `fragment` — fewer than 3 real words. Foreign and reading lines get **no GEC**.
2. *Gluing* (`glueWindow`): the next file (seq + 1) within 1.5 s of the previous one is the same utterance (the browser
   cuts on a 0.6-s pause): the GEC sees both together (whisper's closing full stop out, the capital lowered); errors in
   this file's words stay on this line, errors in the previous file's words go to that line, and the previous line's
   „extra word / missing word at the cut” errors are dropped when the glued check does not repeat them. A lone
   fragment is not checked until the next file is glued to it.
3. *Hint queue* (`buildHints`, from ALL lines each time the file is written — deterministic, a restart rebuilds it):
   an error becomes a candidate only if it is sure (not `unsure`), in checked speech, not at a cut, at most 3 words,
   not a known wrong GEC fix (`knownWrongFix`: „koos …-ga” → genitive, valmistuma → valmistama, numerals, names,
   digits) and not self-corrected (`selfCorrected`: the fix said in one of the next 3 lines within 15 s; counted as
   `summary.selfCorrected` → „Ise parandas N×”). `hintKind` names it: **strong** patterns shown after one occurrence —
   eitus („ei tahavad → ei taha”), palju + partitive plural, missing „on/olla”, verb-second word order with a
   pronoun, da-/ma-infinitive after a modal verb; **repeated-only** — another form of the same word, a missing or an
   extra word (the same said → fix twice). Vocabulary swaps are never hints (mostly misheard). Each kind has an Estonian
   question template (`prompt`, no model): „„Nad tahavad töötada”. Aga eitavalt?”, „„Ja see … väga raske.” — mis sõna
   puudub?”. At most one new hint per **2.5 min** of lesson time (`HINT_GAP_MS`); a hint keeps the example it was
   released with, its `count` keeps growing. `hints[] = { id, lineSeq, startMs, atMs, sentence, from, to, said, fix,
   context, kind, label, prompt, count, seqs[] }`; `summary = { total, selfCorrected, reading, lagMs, waiting }`.
4. *Reliability:* the lines file is saved at most once per 1.5 s per lesson (`createSaver`, coalesced; Storage allows
   1 write/s per object — 21.12 a line was lost to the limit); the archive is written only when lines move; every
   line's log has `load` (os.loadavg 1 min) so a slow whisper can be explained; the 30-s skip stays. Retention
   (`index.js`, 60 days) reads both files, keeps the kept files' lines in `live-lines.json` and deletes the archive;
   „Ei salvesta” deletes both (`retention.js` `isKeptClip`).

**Measured offline (replay of the three 21.12 lessons' kept `live-lines.json` — the last 200 lines each, ≈ 82 min — with
the same local GEC; script outside the repo, no production writes).** Before: 150 flagged lines ≈ 110 per hour, 23 %
of them errors worth saying. After: 4 hints in 82 min ≈ 2.9 per hour, all 4 real errors (palju korda → kordi;
„Pärast valmistumist ma leian” → leian ma; „Ei unustasid” → ei unustanud; „Ja see väga raske” → on, 4×); 8
self-corrections recognised (e.g. „Nad ei tahavad töötada.” → next line „Aa, nad ei taha töötada.” is not shown).
Lines filtered: 25 foreign, 1 reading (the read text of lesson 1 was not on an assigned worksheet, so the Mac could
not see it — its misreads did not repeat and gave no hint), 148 fragments. The hint rate is under the 4–8/h target:
the gate prefers precision; loosening = more kinds in `hintKind` or `strong` for more patterns, measured again.

**Card (`LiveSpeechCard.jsx`, region „Abiline · kõne”, Rahulik tokens in `liveSpeech.css`).** Header „Abiline”, „1 / N”,
status (kuulab / „~N s hiljem” when `summary.lagMs` > 12 s or ≥ 3 files wait). One hint: kind chip, „N× tunnis”,
„praegu / N min tagasi”, ▶ (the learner's file of that line), the sentence with the wrong word struck on pale red (a
missing word as ‸), „→ context **fix**” + „✓ õige”, „Küsi” box, buttons **✓ Ütlesin** (a „Hetk” `Viga: said → fix`
at the line's place and the error's „Vea ring” in Harjuta, the same `useLiveErrorActions` 'mark' as before; next hint), **Kodutöösse** (the sentence as homework, as before), **Pole viga** (hidden
and a „Pole viga” mark through the existing `dismissError` — `errorReview` on the recording + `analyzerFeedback`,
reason „Otse tunnis (Abiline)” — no new field or rule). What the teacher did is kept per recording in
`localStorage` `ks-abiline:{recordingId}`. A hint not acted on for 5 min of lesson time gives way to newer ones
(`hintQueue`). No hint: „Loeb lehelt — ei kontrolli” (`summary.reading`), „Mac jääb maha” (lag), else „Kõik korras.”.
„Kõik read (N)” opens the lines in grey: filtered lines with a chip (teine keel / pooleli / loeb lehelt), sure errors
dotted red + „→ fix” (a tap gives the earlier actions: Vigade hulka · Kodutöösse · Valesti kuuldud), unsure ones plain. An old `v: 1` file (no hints) shows „Kõik korras.” and the lines. Kiht 1's
assistant („Abiline · leht” while the live card is there) no longer gets the raw live errors (no double hints).
Lab: `sheet-lab.html?room=1&live=1&liveRole=teacher&speech=1&plan=1&abiline=hint|ok|reading|lag`.

**Mac update:** only `tools/lesson-transcriber` (no rules, no functions). Old browsers keep working with the new file
(they read `lines`); the new card works with an old Mac (no hints → „Kõik korras.” + lines).

**Limits.** At most 3 lessons at once (the newest); files later than 30 s are skipped; the GEC is a model's guess — the
card says „võimalik viga” and a teacher confirms with one tap; English lessons get no live text (the GEC is Estonian);
the browser stops cutting files as soon as the Mac's heartbeat is older than 3 min or says `live.on: false`, so no audio
waits for a Mac that is not there. Switch off on the Mac: `LIVE_TRANSCRIPT=off` in the plist. Costs: no new service;
Storage ops ≈ 1 list/s per live lesson + 1 metadata read / 1.5 s per teacher card (a few cents per lesson-hour at most).

**Measured (2026-12-20, school Mac M5 Pro, while the production worker was transcribing; load 16–20).** A 5-s file
(learner-like speech, synthetic voice): ffmpeg 25–45 ms, whisper 1.0–1.9 s (beam 1 and 5 alike, model load included),
GEC 0.9–2.4 s for two sentences → 2.0–4.1 s per file. Expected delay from the end of the learner's sentence to the line
in the card ≈ 0.6 s pause + upload ≈ 0.5 s + Mac poll ≤ 1 s + 2–4 s work + card poll ≤ 1.5 s ≈ **5–8 s**.

**Deploy:** nothing in `firestore.rules` / `storage.rules` / `functions/`. The site (release) and the **Mac worker update**
(repo `git pull` on the school Mac + `tools/lesson-transcriber/install-mac.sh`, or the coordinator's copy to
`~/KeeleSeppTranscriber/app` + `launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber`). Order does not matter: the
browser cuts files only after the updated Mac announces `live.on`.

## Kakskeelne tuvastus (et + ru) ja tunni kaitse (2026-12-21/22, PR „asr-ru-et”)

Owner 2026-12-21 („делай все 3”): the learners switch to Russian to ask, think aloud or take a phone call; TalTech's
Estonian-only model then writes Russian in Latin letters („Dvaza ja dva prouasija argumente”) or invents fluent
Estonian („Et saab kogu aeg, kui ta on vaja” for „Вот когда берёшь ипотеку…”). 53 % of the bad live hints of 21.12 were
such noise (`printimiseks/abiline-analuus/raport.md`). Three parts: night, measurement, live + lesson guard.

**Night (`asrPipeline.js`) — what was already there and what changed.** The night pipeline has detected the language
of every chunk since the ASR audit (large-v3-turbo `-dl`; learner Russian from p ≥ 0.8, teacher from 0.5; Russian
chunks read by large-v3-turbo `-l ru`, Estonian by TalTech; lines carry `lang`; analysis, GEC and the speech profile
already use only the lesson language's lines; the transcript already showed „RU”). New: Russian lines keep the
detector's certainty `langP`; `asrChecks` counts `chunks`, `ruChunks` (and `ruToEt`, `langUnsure` with the optional
reading check); `analysis.speech` gets the learner's speaking time per language `langMs: { et, ru, other }` (ms, a mixed
phrase's Estonian part not counted twice; staff-only like the rest of the recording) and `langTimeShare` (% in the
lesson language). The optional live rule (`NIGHT_RU_CONF`, below) is **off** at night: measured on 60 min of learner
audio it turned 44 Russian chunks into Estonian and only about 10 of them were Estonian (long chunks: the Russian
reading's word probabilities are lower than on clean short files). A line marked `langUnsure` (only with that switch)
is „kontrolli” in the analysis and all its words are doubtful in the speech profile.

**Transcript view (CRM).** The language chip is a small grey pill („ET”, „RU”, dashed „ET?” for `langUnsure`); a line
in another language than the learned one is grey. The stats line adds „· kõneajast eesti keeles N %” (the learner's
speaking time, counted in the browser from the transcript, `transcriptLanguage.js`). Lab: `tunni-lab.html` (open
„Tunni tekst”).

**Live (`liveAsr.js`, `whisperServer.js`, `liveTranscript.js`).** Each short file: large-v3-turbo's language detection
(warm `whisper-server`, the plain answer + the probability from the server's own log line); if Russian p ≥ 0.95,
large-v3-turbo also reads the file in Russian, and the line is
- **Russian** when the reading is sure (mean word probability ≥ 0.85): the Cyrillic text, `lang: 'ru'`, `langP`, filter
  `foreign` → no GEC, never a hint, never glued; the card shows it grey with „RU” in „Kõik read”;
- **doubtful** at 0.75–0.85 (or the Russian reading failed): TalTech's Estonian text, `langUnsure`, also `foreign`;
- otherwise **Estonian** with TalTech's model as before.
Both models stay loaded (ports 18431 / 18432 on 127.0.0.1, ≈ 2 GB each) from the start of a recorded web lesson until
10 min after the last one; no server → the old whisper-cli path (no detection). Switches (plist): `LIVE_LID=off`,
`LIVE_WHISPER_SERVER=off`, `LIVE_RU_SURE` (0.95), `LIVE_RU_CONF` (0.85), `LIVE_SERVER_IDLE_MIN` (10). Old cards keep
working (they show a Russian line with „teine keel”); the new card works with an old Mac.

**Lesson guard („Tunni kaitse”, `lessonGuard.js`, `lesson-guard.sh`).** While any lesson is being recorded (a
`recording` document updated in the last 20 min; classroom and English lessons too) the worker's heavy jobs wait: night
transcription (a running one saves its finished segments — `rawLines`, `doneSegments` — and goes back to `uploaded`,
`pausedForLessonAt`), the 5-min files (`liveWork`), analysis with the audio check and teacher review, monologues, clips,
pet stats, writing profiles, audio deletion. Not paused: the site's AI text requests (a teacher waits for them), the
heartbeat, handing over abandoned recordings. Log: `lesson guard on N lesson(s)`, `lesson guard: waits <job>`,
`lesson guard off M min <job> ×n`; after 4 h of one guard the jobs run anyway. Outside the worker:
`~/KeeleSeppTranscriber/lesson-active.json` is rewritten every ~15 s while guarded; `lesson-guard.sh <command>` waits
while it is fresher than 2 min (max `LESSON_GUARD_MAX_WAIT` 4 h), then runs the command. Off: `LESSON_GUARD=off`.
The 20–40-s whisper stalls of 21.12 happened while the worker's own window was closed, so their cause was outside the
worker (not logged); the guard stops the worker's own jobs and gives other scripts a flag to wait on — it cannot stop
programs that do not check it.

### Measured 22.12.2026 (prod read only, the 3 lessons of 21.12, everything local, audio deleted after)

Kept live files: 1 744, of which 1 336 had speech. Hand-checked: 246 lines (90 Estonian, 101 Russian, 11 mixed, 44 undecidable), read in both models' transcripts (TalTech
Estonian + large-v3-turbo Russian); thresholds chosen on lessons 1–2, checked on lesson 3.

| | lesson 1 | lesson 2 | lesson 3 | all |
|---|---|---|---|---|
| live lines Russian / doubtful / Estonian (new rule) | 8.5 / 3.5 / 88 % | 12.8 / 6.5 / 80.7 % | 5.5 / 2.0 / 92.5 % | 9.2 / 4.1 / 86.7 % |
| detector alone ≥ 0.8 (the night's rule) on the same live files | 20.7 % ru | 27.0 % ru | 10.7 % ru | |
| learner speaking time in Estonian (night pipeline, 4 × 5 min per lesson) | 63 % | 71 % | 91 % | |

Language decision on the hand-checked lines (E = Estonian speech, R = Russian; mixed / unclear lines left out):

| | Estonian kept Estonian | Russian kept out of the GEC (ru + doubtful) |
|---|---|---|
| lessons 1–2 (thresholds chosen here) | 69 / 72 (2 doubtful, 1 → ru) | 75 / 80 (58 ru, 17 doubtful) |
| lesson 3 (check) | 18 / 18 | 20 / 21 (15 ru, 5 doubtful) |
| before, live (TalTech only) | all | 0 |
| detector alone ≥ 0.8 | 55 / 72 and 18 / 18 | 80 / 80 and 21 / 21 |

The detector alone calls a Russian speaker's Estonian „Russian” far too often on short files („Reklaamid võivad
rääkida.” ru 0.99, „Paljud inimesed töötavad.” 0.98; nearly every line between 0.5 and 0.95 was Estonian); the
Russian reading's word probability separates most of them (Russian mostly 0.80–0.98, lower on a phone call or poor
audio; Estonian 0.47–0.83, one Estonian line 0.90).

**GEC replay** (the 1 336 lines through Abiline v2 exactly as on the Mac — filter, gluing, the local `llammas-gec`,
hints; the lessons' worksheet texts not loaded, the same for both): lines kept out of the GEC 61 → 190; lines with a
sure (red) error 212 → 187, errors 521 → 454. Of the 21 red lines that went because the line is now Russian or
doubtful, the hand check had 8 Russian, 1 mixed, 1 Estonian („Paljud inimesed töötavad.”, ru 0.98 / reading 0.90), 3
undecidable, 8 unlabelled; 4 more changed because a Russian line before them is no longer glued to them. **Hints: the
same 7 in both** (Abiline v2's filters had already kept the Russian noise out of the hints); one count went down
(„olen” 3× → 2×: one occurrence was in a Russian line). So the gain is in the running text („Kõik read”: Russian in
Cyrillic with „RU” instead of red Latin noise), in correct counts, and in a safety margin for looser hint rules — not
in more or fewer hints today.

**Lag of the live ASR step** (10 Estonian learner files + 10 Russian clips of macOS „Milena”, 3 rounds, Mac otherwise
idle; upload, polling and the GEC are the same before and after): Estonian file median 1 033 → 1 025 ms (p90 1 132 →
1 077, max 1 643 → 1 158); Russian file 1 121 → 1 298 ms (it is read twice, never a hint). Warm start of both servers
1.0 s (20 s on the first cold start). The detection with probabilities in the answer would cost 0.75 s (the server
encodes twice for them), hence the log line. Before the change a cold whisper-cli load took 21 s once in the test.

**Night cost:** unchanged (the detection and Russian routing were already there); with `NIGHT_RU_CONF` on: +11 % on
the 60-min sample (Russian chunks decoded twice).

**Limits.** Labels are one reader's judgement of two transcripts, not listening; short replies („Aitäh”, „Nii”, „Da”)
are often undecidable and were left out. A Russian line with an unsure reading becomes „doubtful” Estonian (no
hints, but Latin-letter text in the card). The live detection is skipped when the servers are down. Recall of Russian
under 0.95 is not measured beyond the samples (some short Russian replies stay „Estonian”; Abiline v2's filters still
treat most of them as fragments or foreign).

## Kõnevigade märgistus: human labels of flagged errors (2026-12-21, PR „speech-labels”)

Gold set (Astra review 2026-12-21: precision of flagged errors can only be set by human labels; target 200–500). Without it
we cannot tell learner errors from recogniser mishearings, nor calibrate the xls-r „heli kontroll” (#1871).

- **Page `/margistus`** (`features/speech-labels/SpeechLabelsPage.jsx`, staff route): an admin gets the school's 40 newest
  recordings (`orderBy startedAt desc`), a teacher the own ones (`teacherUid == uid`). Queue (`speechLabels.js buildQueue`):
  lessons joined as everywhere (`joinRecordingParts`), newest lesson first, inside a lesson in time order; Estonian lessons
  only; (a) `analysis.errors` (raw, before „Pole viga”) except `source: 'teacher'` — key = `errorReview.js errorKey`
  (the same hash as „Pole viga”), `recordingId` = the lesson's first part, `atMs` = `startMs` on the joined clock;
  (b) errors of `live-lines.json` for recordings of the last 14 days (one Storage read each, lines still `checking`
  skipped) — key `l{seq}-{index}` (`index` = the error's place in `lineTokens`, as the live card), `recordingId` = that part.
  Already labelled ids are left out.
- **One item:** ▶ (Space) plays the clip — analysis: the lesson audio from `atMs − 1 s`, 5–12 s (≈ 0.45 s a word;
  `recordingAudio.js useClipPlayer`, student track, else room/teacher); live: the line's own short file from
  `audioOffsetMs − 0.3 s`. Once the labeller has answered once, each next item plays by itself; the next file's URL is
  asked in advance. The heard sentence with the learner's changed words in red (live: the error's word span; analysis: words
  not in the fix by LCS), the proposed fix in blue, chips `analüüs` / `otse`, `heli: kinnitatud|kontrolli`, „kontrolli
  salvestisest”. Answers (keys 1–4): `correct` „✓ Õige viga”, `wrongFix` „Parandus vale” (asks an optional right fix,
  `fixText`), `misheard` „Valesti kuuldud”, `unclear` „Pole selge”. Saved in the background (`setDoc`, overwrite); a failed
  save puts the item back with a note.
- **Header:** labelled N; precision of counted errors = ✓ / (✓ + Parandus vale + Valesti kuuldud) („Pole selge” not in
  it); the same split by `audioCheck` verdict (kinnitatud / kontrolli / none) — the calibration view for #1871.
- **Live room:** „Õpilane räägib · otse” and „Abiline” got a third action „Valesti kuuldud” (`useLiveErrorActions` kind
  `misheard`, `speechLabels.js liveItem`) — the same document as the page; `teacherUid` = the teacher in the room.
- **Data:** `speechLabels/{recordingId}_{errorKey}` = `{ recordingId, errorKey (≤ 40), teacherUid (the recording's teacher),
  src ('analysis' | 'live'), atMs (int ≥ 0), label ('correct' | 'wrongFix' | 'misheard' | 'unclear'), fixText (≤ 600, only
  with wrongFix), asrText (≤ 2000), said, fix, audioCheck ('' | 'kinnitatud' | 'kontrolli'), unsure, audio (live: the short
  file's Storage path, else ''), audioFromMs, byUid, at (ISO) }`. **Rules:** create/update by an admin or (staff and)
  `teacherUid == uid`, always `get(lessonRecordings/{recordingId}).teacherUid == teacherUid`, `byUid == uid`, id =
  `recordingId + '_' + errorKey`, only these keys; read admin or `teacherUid == uid` (a teacher's query must filter by it);
  no delete. Students and parents never (no student/parent view reads it). Emulator test
  `functions/speech-labels-emulator.integration.js`. Compiled rules ≈ 220 061 B (+1 623 B on #1877).
- **Export** `tools/speech-labels/export.mjs` (read-only, Admin SDK): `--out <file outside the repo> [--csv] [--since
  YYYY-MM-DD]` → JSONL/CSV rows `{ id, recordingId, errorKey, src, label, asrText, said, fix, fixText, audioCheck, unsure,
  audio, clipFromMs, clipToMs, teacher (T-A…), at }`; `audio` = Storage path of the learner's file, the clip's place in it
  in ms (joined parts on the first part's clock; nothing when the audio was deleted). No audio is copied anywhere; cut the
  clips within 60 days. Tests `tools/speech-labels/export.test.mjs`.
- **Lab:** `/margistus-lab.html` (`?admin`), fictional data, vite dev only.
- **Deploy:** rules only (#1877 first) → DEPLOY_LEDGER → site release. Nothing for the Mac, functions or Storage.

### Kuldkogum telefonis: `/margistus/asr` (2026-12-22, PR „asr-review-mobile”)

The recogniser's evaluation set (`tools/lesson-transcriber/asr-eval/`, PR #1918, section „Kõnetuvastuse kohandamine”) is
checked by the owner on his phone. **Page** `/margistus/asr?set=eval60` (`AsrReviewPage.jsx`, `asrReview.js`, admin
route): one clip at a time — a big ▶ (the next clip plays by itself after the first tap, the next file is fetched in
advance), the production model's reading of the clip already in the box, three big answers **„Õige”** (the text as it
stands; changed text = „Parandatud”), **„Paranda”** (opens the box; then „Salvesta”), **„Ei saa aru”**, plus „Pole eesti
keel”, „Müra”, „Teised lugemised” (night text, xls-r, Whisper) and „Tagasi”. The header says „Kirjuta, mida õppija päriselt
ütles — tema vead jäävad alles” (verbatim references). Order: **B1, then A2**, A1, B2; inside a level the clips where the
readers disagree first. Progress „x / 639” + per level + minutes of audio left; the page continues at the first open clip.
**Autosave:** every answer goes to the phone's localStorage at once and to Storage 0.6 s later (one JSON for the set;
phone and server copies merge, the newer answer per clip wins); „Salvestan… / Salvestatud / Ei salvestunud…”.
**Data** — Storage `asrReview/{set}/`: `clips/<id>.m4a` (AAC 48 kbit/s mono, plays in iPhone / iPad Safari) and
`items.json` = `{ v, set, createdAt, items: [{ id, audio, level, durMs, status agreed|disputed|unclear, text, alts }] }`
written only by the school Mac (`asr-eval/review-upload.js`, Admin SDK; ids are pseudonyms, no learner, no name);
`answers.json` = `{ v, set, updatedAt, answers: { <id>: { status human|excluded, verdict ok|fixed|unclear|foreign|noise,
text, why?, at, by } } }` written by the page. **storage.rules** `match /asrReview/{set}/{allPaths=**}`: read admins
(superAdmin or role admin), write nobody; `match /asrReview/{set}/answers.json`: read + write admins, JSON < 3 MB.
Teachers, students and parents read nothing. Emulator test in `functions/storage-rules-emulator.integration.js`. Back on
the Mac: `asr-eval/review-pull.js --set eval60` → `sets/eval60/review.json` → `asr_eval.py apply-review`.
**Deploy:** storage rules (`firebase deploy --only storage`) → DEPLOY_LEDGER row → site release; until then the page
says the set cannot be loaded. Lab: `/asr-review-lab.html` (fictional sentences, vite dev only).
**Limit:** iOS may refuse the automatic play of the next clip after an awaited URL; the big ▶ always works.

## Tunni tagasiside õpetajale (2026-12-20, PR „teacher-lesson-review”)

After each fresh lesson's analysis the Mac also writes an Estonian review for the lesson's teacher (numbers from the
transcript, 3 good + 3 to change with ▶, next lesson) into `lessonRecordings/{firstPartId}/teacher-review.json` +
`teacherReviews/…/index.json`; the teacher's answer goes to `teacher-review-response.json`. These two files are left out
of the folder's general read rule: only the lesson's teacher and the owner read them. Full description:
`docs/TEACHER_LESSON_REVIEW.md`.

## Audio cross-check: a second recogniser listens to every flagged error (2026-12-20, PR „asr-audio-check”)

**Basis.** Benchmark 20.12.2026 (prod read only, scripts and audio local, deleted): 16 learner errors from 6 lessons, the
learner's audio around each error read again by TalTech's `xls-r-300m-et` (CTC) and NVIDIA's Parakeet. Whisper's word
confidence was 0.76–1.0 on misheard words, i.e. useless as a filter; the CTC model separated real errors from mishearings
on that sample. Dry run of the built check (15 other errors, 10 audio files, all of them counted before): 9 confirmed,
6 → „kontrolli” (5 × the second recogniser does not hear the error's words, 1 × the corrected sentence fits the audio as
well); 0.08–0.36 s per piece, 4.8 s for all 15 after a 1.8 s model load.

**Rule** (`tools/lesson-transcriber/audioCheck.js` + `audio_check.py`, after the level gate, before the GEC guard; night
analysis only; `AUDIO_CHECK=on` after the deploy in the transcriber README): an error stays counted only when the second
recogniser hears the error's words (ratio ≥ 0.8) **and** the CTC score of the sentence as transcribed beats the corrected
sentence by ≥ 2 nats; otherwise `unsure: true`, `asrGate: "heli: …"` („kontrolli”, shown as before). A level-gate
„kontrolli” the audio confirms is counted again (`asrGateWas`). Each checked error carries `audioCheck { heard, scoreAsr,
scoreFix, margin, verdict, why?, text, model }`; the lesson `analysis.audioCheck { checked, confirmed, doubted, restored,
failed, skipped, minHeard, minMargin, seconds }`. No rules, functions or CRM changes; old lessons are not re-analysed.
**Limit:** both recognisers can mishear the same way (then only listening helps); a learner whose correct form sounds
like the wrong one (`läheks` / `laheks`) is decided by the CTC score only.

**Next (not built):**
- **„Valesti kuuldud” button** for the teacher on an error in the lesson analysis (and on a „kontrolli” one: „Õige viga”):
  one tap stores a label `{ recordingId, errorKey, label: 'misheard'|'real', by, at }`. Needs a mockup first and a
  rules change (a new staff-only collection), so a separate PR.
- **Gold set to calibrate the thresholds:** ~200 labelled errors (the button's labels + the methodist's listening),
  balanced over A2 / B1 / B2 and web / classroom; then choose `AUDIO_CHECK_MIN_HEARD` / `AUDIO_CHECK_MIN_MARGIN` for
  ≥ 90 % precision on „counted” and report recall. Labels and audio stay out of the public repository.
- **Fine-tuning** the Estonian recogniser on our learners' accented speech: 5–10 h of verified (teacher-corrected) learner
  speech. Needs a **new consent clause** for using recordings to train models (also see the TartuNLP cooperation
  decision); until then recordings are used only for the lesson's own analysis and deleted after 60 days.

## Õpilase oma heli: the learner's own microphone files (2026-12-22, PR „student-local-audio”)

Owner approved „улучшить звук ученика”. The Mac transcribed the learner from the teacher's `student_NNN` files: the
learner's voice after the call (Opus at a bitrate the network allows, packet loss concealed) coded a second time by the
teacher's MediaRecorder at 32 kbit/s.

**Measured first (prod, read only, 22.12.2026; 10 learner + 10 teacher 5-min files of 5 Estonian web lessons of
20–21.12, audio deleted after).** Learner files 19–30 kbit/s real (one browser 51), 48 kHz mono, full band; noise floor
−63 … −75 dBFS against −80 … −85 on the teacher's own microphone (10–20 dB more hiss on the learner's side, energy above
8 kHz −18 … −32 dB vs −34 … −40); peaks at 0 dBFS with 0–518 clipped samples per file; no digital-silence dropouts
(packet loss is concealed, not visible as gaps — its damage cannot be measured from these files); 1 of 10 learner
files was silent for its whole 5 minutes while the teacher talked (muted or lost incoming audio). Teacher's voice on the
learner's track: none (envelope correlation −0.24 … 0.09) — the learner's echo cancelling works, so it must stay on.
Over 14 days (63 web lessons) the learner's track covered 2 276 of 2 304 teacher minutes; 7 lessons lost > 1 min.

**What runs now**
- **Learner's browser** (`crm-v2/src/features/lesson-recording/studentLocalAudio.js`, used by `RecordingIndicator.jsx`
  in LiveRoom and GroupRoom): only while the indicator „Tundi salvestatakse” shows a running recording (the same
  recording, the same contract; no new UI, no new sign). It records `streams.local` — the very track sent into the call,
  after the browser's echo cancelling / noise suppression (the teacher's voice from the speakers stays out; a second
  raw `getUserMedia` was rejected: no echo cancelling, and on iPhones it can mute the call's microphone) — with the
  shared `TrackRecorder` at **64 kbit/s in 1-minute standalone files** and uploads them as
  `lessonRecordings/{id}/studentLocal_{startMs 8 digits}.{webm|m4a|ogg}` (custom metadata `durationMs`; `startMs` from the
  recording's `startedAt`, the learner's clock, never negative). Name = start time, so a reload never collides; the
  rule refuses overwrites anyway.
- **The call comes first** (`PacedUploader`): one file at a time (~480 KB, one plain request), 2 s pause between
  uploads, retries 5 / 15 / 45 s; a refused upload (rules not deployed, recording closed) stops all uploads; an upload
  taking more than half the file's length or more than 4 files waiting → the learner's side stops recording (the open
  file is still sent) and the teacher's files cover the rest. Not started at all on data saver or a 2G/3G estimate, or
  without MediaRecorder. CPU: one more Opus encoder of a mono track (estimate ≈ 1 % of a phone core, not measured on a phone). Upload ≈ 64 kbit/s on
  average next to the call's ≈ 0.5–1.5 Mbit/s video. The last file is sent when the recording ends (indicator off) or
  the room is left; a tab closed hard loses at most its last minute.
- **Teacher's room:** the incoming `student` track is recorded at 48 kbit/s (`STUDENT_TRACK_BITS`; teacher's own
  microphone stays 32) — it stays the fallback for old browsers, weak connections and lessons before this.
- **School Mac** (`tools/lesson-transcriber/studentLocal.js`, hooks in `index.js` `studentWav`): for every `student`
  segment the learner's files around it (± 8 s) are laid on one 16 kHz buffer; the offset to the teacher's timeline is
  found by correlating 20 ms loudness envelopes with the segment's own incoming audio (r ≥ 0.35); the segment's WAV is
  replaced by the learner's audio at that offset (same length, same `startMs`, everything after it — VAD, grouping,
  models, analysis — unchanged). Frames no learner file covers keep the incoming audio; < 50 % covered or no match →
  the incoming file as before; a silent incoming file with speech in the learner's files → learner's files at the clock
  offset. Choice noted per file on the recording: `studentAudio.<student_NNN>` = `{ src: 'local'|'incoming', reason,
  lagMs, r, cover, at }`; final pass totals in `asrChecks.localUsed / localFallback`.
- **Waiting for the files:** in the live pass a `student` segment waits up to `STUDENT_LOCAL_WAIT_SECONDS` (default
  150) after its end while learner files exist for the recording and do not yet cover it (not after „Tekst kohe”); a
  finished lesson with learner files is claimed only 150 s after `endedAt` (the rule accepts the last file while
  `uploaded`). Lessons without learner files: no wait. Room text of the learner's part can come ≈ 2.5 min later.
- **Switches:** Mac plist `ASR_STUDENT_LOCAL=off` (incoming only, no waiting); site `STUDENT_LOCAL_AUDIO` in
  `studentLocalAudio.js`; rules: removing the `studentLocal` allow stops uploads (the browser stops at the first refusal).
- **Retention:** the files go with the lesson audio after 60 days (never kept as clips; `retention.test` asserts it).
- **Not changed:** Firestore rules (no size growth), the live 1-line text (`live-*` files still from the incoming
  track), handover clip, audio check (`audioCheck.js`) and „Hetk” playback still use `student_NNN`.

**Expected gain (not yet measured on real lessons):** no network concealment, no bitrate drops, one Opus coding at 64
instead of two (≤ 30 kbit/s real) → clearer consonants and endings, fewer „unsure” words and fewer false learner
errors; the silent-incoming case (1 of 10 files above) is recovered. Check after a week: `studentAudio` notes (share
`local`, `r`, `lagMs` spread) and `asrChecks.secondPass / langUnsure` per learner minute vs the week before.

**Tests:** `tools/lesson-transcriber/studentLocal.test.js` (pieces, coverage, waits, WAV, offset on synthetic speech
± clock error, gap fill, no match, silent incoming; retention), `crm-v2/.../studentLocalAudio.test.js` (names, 1-minute
64 kbit/s files, clock, pacing, retries, refusal, weak connection), `lessonRecording.test.jsx` (48 kbit/s student
track; the indicator records only while the recording runs), Storage emulator „student local audio …”.

**After merge (any order is safe: before the rules the browser's first upload is refused and it stops; before the Mac update the files only wait and go at 60 days):**
1. `firebase deploy --only storage` from a fresh `origin/main` worktree → „Deploy complete” → line in `DEPLOY_LEDGER.md`.
2. Release the site (`[deploy]` batch as usual).
3. School Mac: copy `tools/lesson-transcriber/{studentLocal.js,index.js,README.md,package.json}` to
   `~/KeeleSeppTranscriber/app` (backup first), `launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber`; log
   shows `student audio <id> …/student_NNN.webm local match …` after the first 5 minutes of a web lesson.
4. After the first real lesson: read `studentAudio` on its recording; listen to one `studentLocal_*` file.

## Data and rules

- `lessonRecordings/{invitationId}_{ms}`: `invitationId, teacherUid, teacherName, studentId, studentUid, studentName,
  title, language, status, segments[], startedAt, endedAt, updatedAt`; worker adds `transcript, transcribedAt,
  transcriptModel, audioDeletedAt, error`.
- Firestore: create only by the teacher of an accepted invitation with consent on the student card; browser updates
  only `status, endedAt, segments, updatedAt` while `recording`; transcript is written by the worker (Admin SDK).
- `lessonRecordings/{id}.errorReview.{key}` (on the lesson's first part; `key` = `errorKey(error)`, a hash of
  startMs | said | corrected): `{ said, corrected, kind, source, startMs, reason, byUid, byName, at }`, an undo adds
  `undoneAt, undoneByUid, undoneByName` (the mark is kept for the audit; a new „Pole viga” overwrites it). Kept outside
  `analysis`, so a new analysis does not wipe it. Rule: the recording's teacher or an admin may change only
  `errorReview` (map, ≤ 300 keys), in any status.
- `transcriptCorrections/{recordingId}_{lineIdx}` (2026-12-18, „Täpsus”): `{ recordingId, lineIdx (int 0…5000),
  startMs, speaker ('' | student | teacher), lang ('' | et | ru | en), original (≤ 2000), corrected (≤ 2000, '' = noise),
  level (≤ 10), teacherUid, byUid, byName, at, undoneAt? }`. No client rule: firestore.rules is at the compiled-size limit (with a rule it measured 256 782 B > 256 000 B in
  rules-size-probe-c1939a, 2026-12-18), so the collection is Admin SDK only; the line-edit UI will write through a
  staff function that checks: the recording's teacher or an admin, own `byUid`, id = `recordingId + '_' + lineIdx`.
  Students and parents never. Read by the Mac (analysis) and `accuracy-report.js`.
- `analyzerFeedback/{recordingId}_{key}`: `{ said, corrected, kind, source, reason, lang, recordingId, byUid, byName,
  at }`, written in the same batch as the mark; created by the recording's teacher or an admin with their own uid;
  read by admins only (and the worker); deleted on undo (author, the recording's teacher or an admin; deleting a
  missing copy is allowed). Rules tests: `functions/lesson-recording-emulator.integration.js` („Pole viga” test).
- `lessonMoments/{auto id}` („Hetk”): `{ invitationId, recordingId ('' without a recording), teacherUid (the
  invitation's teacher), studentId, atMs (int ≥ 0 ≤ 8 h, or null), at, label (≤ 80), byUid, byName, createdAt }`.
  Rules: read / delete by the lesson's teacher or an admin; create by staff with `byUid == uid`, the invitation must
  exist with the same teacherUid and studentId, a teacher only for his own lessons, `recordingId` must be
  `<invitationId>_<ms>` and `atMs` needs a `recordingId`; update only `label`. Optional `groupRoomId` (≤ 200, group
  rooms): then the invitation's `roomKey` must equal it and `liveGroupRooms/{groupRoomId}` must exist with the same
  `teacherUid` (`lessonMomentRoomValid`). Students and parents: no access. Tests:
  `functions/lesson-moments-emulator.integration.js` (in `test:emulator`).
- `petLessonStats/{first part id}` (the learner's pet and Harjuta; written only by the worker, merged so a CRM field
  added later stays): `{ studentId, studentUid, date, minutes, studentWords, estonianWords, share, longest, lang,
  practice[], teacherUid?, visibleFrom?, updatedAt }`. Read: staff, or the learner (`studentUid == uid`); parents not.
  „Harjuta õpilase enda lausetest” (owner 2026-12-09, PR 1 of 3 — the Mac only): `practice` holds at most 6 of the
  learner's own sentences, chosen as in `errorHomework.js` `ownRows` (`analysis.js` `petPractice` / `practiceProblem`):
  3–22 words, a fix of at most a third of the line, not unsure, not a teacher's recast, not marked „Pole viga”
  (`errorReview` of the first part, by key or the same pair), one sentence once, the lesson's main topic (counted
  without „Pole viga”) first, then in lesson order. Item: `{ said, corrected, key, kind, topic, rule, startMs, span }` —
  `key` = `errorKey` (the same hash as „Pole viga”; a test compares it with the CRM function), `topic` = the Mac's
  topic key (`order, cases, form, verb, missing, extra, vocab`), `rule` = the „Miks?” card id in
  `practice/engine/ruleCards.js` (`order → word-order`, `cases → locatives`, `form → forms`, else `''` = no rule),
  `span = { said: [from, to), corrected: [from, to) }` word indexes (text split on spaces) of the changed words.
  `visibleFrom` = the next morning 8:00 Tallinn time after the lesson start; `teacherUid` = the recording's teacher.
  Old documents (written before 2026-12-09) have only `{ said, corrected }` items and no `visibleFrom`: readers must
  treat them as visible at once. A lesson is rewritten only when it is analysed again (`backfillPetStats` touches only
  lessons that never had pet stats).
  The teacher's switch (PR 2, rules live 2026-12-09): `hidden: { <key>: { byUid, at } }` — the lesson's teacher
  (`teacherUid`) or an admin, only this field, ≤ 10 keys; written `updateDoc(ref, { 'hidden.<key>': { byUid,
  at: serverTimestamp() } })`, turned back on with `deleteField()` (`lessonRecordings.js` `setPracticeHidden`).
  The client (PR 3, 2026-12-09):
  - Cabinet „Täna” (`practice/engine/ownSentences.js`, `ownSchedule.js`): a lesson item with `key` comes only from
    `visibleFrom` on, never when `hidden[key]` is set, and only when due on its schedule in
    `users/{uid}.practice.own` = `{ <key>: { step, next?, done?, at } }` — the day after the lesson, then +3, then +7
    days (a right answer moves on; „almost” counts as right), then learned; a wrong answer → the next day from step 0.
    The map is written whole (`presence.saveOwn`, `mergeFields: ['practice.own']`), at most 120 keys. The card
    „Paranda oma lause”: chip „Sinu lause tunnist · <date>”, his sentence with `span.said` framed; one word changed and
    ≤ 8 words → pick of 3 (right, his word, one more form of the same word from the generator lexicon, loaded lazily;
    without it 2), one word in a longer sentence → type the word, more words → tiles / typed as before. After the
    answer: the whole right sentence, the „Reegel” card of `rule` (`RULE_CARDS`; empty → no rule) and when it comes
    back. Items without `key` (old documents) work exactly as before; „Minu vead” and the pet's „Paranda” skip hidden
    and not-yet-visible sentences but keep no schedule.
  - „Tunni analüüs” (`lesson-recording/OwnPracticeBlock.jsx`, rows in `ownPracticeRows.js`): block „Harjutusse lähevad
    · N lauset” under the lesson report — said (the error struck out) / right (the fix in green) / topic / task /
    switch, the model's doubtful fixes and „Pole viga” sentences shown switched off with the reason, „Õpilasele homme
    <date> kell 8:00”, „Lülita kõik välja”. Switches work for the lesson's teacher or an admin; others see them disabled.
    Nothing is shown when the lesson has no practice sentences.
  - „Pole viga” (`lessonRecordings.dismissError`) also sets `hidden.<key>` when that sentence is in the lesson's
    practice (best effort; the mark is saved either way). „Taasta” does not turn it back on — the switch does.
  - Labs (fictional data): `/own-lab.html` (the card), `/tunni-lab.html?teacher` (the block).
- `speechLabels/{recordingId}_{errorKey}` (2026-12-21): human labels of flagged errors — „Kõnevigade märgistus” above.
- `transcriberStatus/{workerId}`: staff read, written only by the worker (Admin SDK).
- Storage: `lessonRecordings/{recordingId}/*` written only by the recording teacher while `recording`, audio < 20 MB.
  Exception (2026-12-22, „Õpilase oma heli”): `studentLocal_{8 digits}.{webm|m4a|ogg}` is **created** (never overwritten)
  by the recording's own learner (`studentUid == uid`) while `recording` or `uploaded`, audio < 5 MB; the learner reads
  nothing. Test: `functions/storage-rules-emulator.integration.js` („student local audio …”).
  The same folder also holds the live text's short files `live-{seq}-{startMs}.webm` (kept up to 5 years, „Säilitamine”) and
  `live-lines.json` (written by the Mac, read by the teacher's card) — „Otse transkriptsioon (live)” above.
- Tests: `functions/lesson-recording-emulator.integration.js` (rules; not in `test:emulator`, run it by name),
  `tools/lesson-transcriber` `npm test` (`lib.test.js` merging, junk filter, retention; `analysis.test.js` analysis
  helpers and the „Pole viga” filter; `monologue.test.js` the monthly monologue job), `crm-v2/src/features/lesson-recording/lessonRecording.test.jsx` (UI),
  `errorReview.test.jsx`, `lessonTrend.test.jsx`.

## „Kuu monoloog” on the same Mac (2026-11-04)

The same worker (`tools/lesson-transcriber`, no new service) also turns the students' monthly two-minute monologues
into text. Code: `tools/lesson-transcriber/monologue.js` (job selection and writes, I/O injected), wired in `index.js`
(`monologueWork`, after the lessons in every tick; lessons always go first). Tests: `monologue.test.js` (fake
Firestore: field-limited scan, the text and words/min written, the staff-only analysis, a re-record during the work is
not overwritten, three attempts at most).

- What it picks up: `studentMonologues/{studentId}_{YYYY-MM}` with an `audioPath` whose current take (the doc's
  `updatedAt`) has no text yet (`transcribedTake != updatedAt`). Recent months (from 40 days back) every 5 minutes
  (`MONOLOGUE_SCAN_SECONDS`), all months at start and hourly (old monologues, or ones that waited for the GEC model).
  Only a few fields are read (`select`), never a whole transcript just to decide. At most 5 per tick.
- How: the audio `homework/{studentId}/monologues/{YYYY-MM}.*` is downloaded with the Admin SDK and transcribed like a
  lesson's student track (VAD chunks, language per chunk, TalTech's Estonian verbatim model for Estonian, the general
  model for a Russian aside).
- Written on the monologue doc (the student reads it too): `transcript` (text, all languages), `words` (words in the
  Estonian chunks), `wpm` (words / seconds x 60, only from 10 s), `transcribedAt`, `transcriber` (host),
  `transcriptModel`, `transcribedTake` (the take's `updatedAt`). A failure: `transcribeError`, `transcribeErrorTake`,
  `transcribeAttempts` (at most 3 per take). A new take in the same month changes `updatedAt`, so the text is made
  again; the CRM hides a text whose `transcribedTake` is not the current take. Writes happen in a transaction only if
  the take is still the same (the student may record again while the Mac works).
- Error check (when Ollama has the GEC model `llammas-gec`; otherwise only the text, the check follows on a later pass):
  the same code as a lesson's (`learnerSentences`, `judgeCorrection`, „Pole viga” filter, `errorTopics`). It is a
  model's guess and, like a lesson's analysis, **staff only**: `studentMonologueAnalysis/{monologueId}`
  `{ studentId, monologueId, month, take, errors[{startMs, said, corrected, kind}], checked, focus[{key, topic, count,
  examples}], models, analyzedAt }`. The monologue doc only gets `analyzedTake` (or `analysisError`,
  `analysisErrorTake`, `analysisAttempts`).
- Rules: the worker writes with the Admin SDK (service account), so no rule lets anyone else write those fields
  (`studentMonologues` create / update keep their `hasOnly` lists). New `studentMonologueAnalysis`: read by the card's
  teacher and admins (`staffCanAccessStudent`), no client write; student and parents cannot read it. Test:
  `functions/student-monologues-emulator.integration.js`.
- CRM: student card → „Areng” → „Monoloogid” shows words and words/min, a line „N lauset kontrollitud, M võimalikku
  viga: <top topics> (count)” and „Tekst ja vead” (the text and said → corrected). Without the rules deployed the card
  works and simply shows no error line.
- Switch off: `MONOLOGUES=off` in the launchd environment (`ANALYSIS=off` also stops the error check).

**After this change the owner must update the school Mac**, otherwise monologues stay audio only:
1. On the school Mac, in the repository folder: `git pull`
2. Then: `tools/lesson-transcriber/install-mac.sh` (restarts the worker with the new code; nothing new to download).
3. Check `~/KeeleSeppTranscriber/transcriber.log` for `monologue text …` lines within a few minutes.

## Setup on the Mac

See `tools/lesson-transcriber/README.md`: the owner saves the service account key, then runs
`tools/lesson-transcriber/install-mac.sh` once (Homebrew tools, models ~3.2 GB, `npm install`, launchd agent).


Vaata ka: [ASR_ACCURACY_AUDIT_2026-12.md](ASR_ACCURACY_AUDIT_2026-12.md) — täpsuse audit 12/2026.
Vaata ka: [INTENT_BANK.md](INTENT_BANK.md) — „банк намерений”: русские «как будет…» и ответ учителя из расшифровки (метод, видимость только сотрудникам, план встраивания).
