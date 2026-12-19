# Teacher quality from lesson recordings (weekly report)

Owner 2026-12-10: „внедрить контроль качества учителей — проверять, как они ведут урок и что говорят, чтобы через
неделю собрать материал и подготовить работу над ошибками с персоналом”. No new action for teachers: everything is
counted from what already exists — `lessonRecordings.transcript` (`speaker` teacher/student, `lang`, times) and
`analysis` (learner errors, the teacher's recasts, speech profile) made by `tools/lesson-transcriber`
(`docs/LESSON_RECORDING.md`), plus the worksheets opened in the lesson (`worksheetAssignments`, as `lessonSources.js`).

Code: `tools/teacher-quality/` — `metrics.mjs` (pure metrics and thresholds), `teacherGec.mjs` (which teacher sentences
go to the GEC model), `report.mjs` (Markdown / HTML), `weekly.mjs` (read-only Firestore + optional local GEC),
`weekly.sh` (wrapper for the weekly run), `teacherQuality.test.mjs` (fictional lessons only).

**The report is a conversation starter for the owner, not a grade.** It must never be the only basis of a decision about
a teacher (pay, contract): GDPR art. 22 and §7 below. No UI in the CRM yet (a mockup first, separately).

## 1. What a „lesson” is

- Recordings started in the period, parts of one lesson joined (`analysis.parts`, else the same invitation on the same
  day, as `lessonParts`), times moved by each part's start (`joinedTranscript`). Only `status: done` with text.
- A lesson with < 10 min or < 20 lines of text is listed („мало текста”) but left out of the averages.
- Group lessons are recorded per student: recordings of one teacher that overlap in time with different students are a
  group; the teacher side is counted once (the recording with the most lines), the others are marked „группа, дубль”.
- **Echo:** a learner line with ≥ 3 words that repeats ≥ 80 % of a teacher line within 3 s is the teacher's voice in the
  learner's microphone; it is left out (counted in the header).

## 2. Metrics (per lesson)

| # | Metric | How | Why (source) |
|---|---|---|---|
| 2.1 | **Learner's own Estonian speech** (v2, §3a.1–2) | learner lines in the lesson language, split into sentences; a sentence read aloud from a sheet (the sheets opened in the lesson and in the 14 days before, `lessonSources.js`) or repeated after the teacher's line before is left out — the transcriber's own rule `tools/lesson-transcriber/readAloud.js` (= `profile.py` v2 rev. 1), imported, not copied; a line's time is shared by words. Scored: own time / all speech time (teacher + learner). Rated, not scored: own words per 50 min of lesson. Info: reading aloud and other-language minutes; the old „learner talks in any language” share | Nation N4 output strand, TBLT |
| 2.2 | Teacher's talk not in the lesson language | words of teacher lines whose `lang` ≠ lesson language (no `lang`: Cyrillic → ru) / all teacher words | input in the target language (N4 meaning-focused input) |
| 2.3 | Monologues; average teacher turn (info only, v2) | lines of one speaker with gaps ≤ 1.5 s = one turn; turns ≥ 60 s; words per turn | long teacher talk takes the learner's time |
| 2.4 | Questions, open share | teacher sentences ending with „?”; open = a wh-word (et/ru/en) in the first 3 words after fillers; „kas…?” / „…ли…?” closed | referential/open questions make longer answers |
| 2.5 | Question without a pause | a teacher line ending with „?”: the teacher again within 3 s → „без паузы” (scored); the median gap before the learner's answer is info only (a fast answer is good, §3a.3) | Rowe (1986) |
| 2.6 | Interruptions | the teacher starts a line of ≥ 3 words while a learner line (≥ 2 s, ≥ 3 words) runs (0.5 s after its start, 0.7 s before its end); short backchannels („jah”, „да”) not counted | the learner loses the turn |
| 2.7 | Corrective moves (v2, §3a.4) | after a learner line in the lesson language (≤ 15 s): **recast** = `analysis.errors` with `source: 'teacher'` (else `teacherRecasts`); **prompt** = a teacher question that makes the learner find the form (elicitation „Kuidas öelda …?”, „Peab …?”, metalinguistic „Mis kääne?” / „Какое окончание?”, clarification, the learner's words repeated as a question); **explicit** = „vale / õige on / не так …” not a prompt. Moves per 10 min of the learner's own Estonian speech (≥ 1 min of it), prompt share of the moves, **uptake** = the learner says the corrected word / ≥ 50 % of the recast (or, after a prompt or explicit move, any real Estonian line) within 15 s. Learner errors counted only when countable (not `unsure`, not dismissed, with said + corrected, as the CRM shows them) — info | Lyster & Ranta 1997; **informative only** |
| 2.8 | Plan adherence | top 40 keywords (≥ 5 letters, not instruction words) of the worksheets opened in the lesson; share whose 5-letter stem was said by anyone; „learner used” = stems the learner said in his own speech (not read aloud) | the lesson follows its sheet; **informative only** (crude) |
| 2.9 | Teacher's own errors | optional `--gec`: teacher sentences in Estonian, 3–14 words, not read from the sheet, not a quote of the learner's line ≤ 20 s before, max 40 a lesson → local `llammas-gec`; kept only when exactly one word changed into a form of the same word (same first 3 letters) | **places to listen to, not errors**: in the first run (2026-12-10, 237 sentences) a manual check found almost all 42 candidates to be recognition noise or a disputable model change |
| 2.10 | Learner's grammar range | from `analysis.profile` (EstNLTK): cases and tenses used | what the learner really used |

Also shown: Live lessons held (invitations `closed`/`accepted`) vs recorded lessons, the share of the lesson with any
recognised speech, questions in the lesson language, learner's talk not in the lesson language.

## 3. Thresholds (school working targets, owner may change) — v2, 2026-12-10

| Check | 🟢 | 🟡 | 🔴 | Weight in the lesson score |
|---|---|---|---|---|
| Learner's own Estonian speech, share of speech time | §3b by level | between | §3b by level | 3 |
| Teacher not in the lesson language | §3b by level | §3b | §3b | 2 |
| Monologues ≥ 1 min | ≤ 1 | 2–3 | > 3 | 1 |
| Open questions | ≥ 40 % | 20–39 % | < 20 % | 1 |
| Question without a pause (< 3 s) | ≤ 20 % | 21–40 % | > 40 % | 1 |
| Interruptions per 10 min | ≤ 1 | 1–3 | > 3 | 1 |
| Learner's own Estonian words per 50 min | §3b by level | between | < half of 🟢 | not scored (overlaps the share) |
| Teacher's questions in Estonian | §3b by level | 🟢 − 20 points | below | not scored |
| Corrective moves per 10 min of own speech | ≥ 2 | 1–2 | < 1 | not scored |
| Prompt share of the moves | ≥ 30 % | 15–29 % | < 15 % | not scored |
| Uptake | ≥ 50 % | 25–49 % | < 25 % | not scored |
| Sheet keywords said | ≥ 50 % | 25–49 % | < 25 % | not scored |

Lesson score = weighted share of 🟢 (2) / 🟡 (1) / 🔴 (0) over the scored checks with data, 0–100; it only orders the
teacher's own lessons („лучшие / слабее всего”). Each lesson is rated against its learner's level row (§3b); a teacher's
week colour = the average of his lessons' colours (🟢 ≥ 1.5 points, 🔴 < 0.5). The 🔴 of „own words” (half of 🟢) and
the 🟡 of „questions in Estonian” (🟢 − 20) are the code's choice, §3b gives only 🟢.

**Level** (`weekly.mjs`, read only `students/<id>.level` + `.grade`): CEFR from the card („Eelkool” = A1, „emakeel” = C1);
a group lesson = the lowest level of its learners; grade ≤ 6 (≈ ≤ 12 years) or grade 9 → one row lower (never below A1);
no level → the B1 row, shown as „уровень не указан”.

**School average** (methodist 2026-12-10): only teachers with ≥ 4 analysed lessons in the period, each teacher with one
weight (one teacher's many lessons are not „the school”); fewer than 2 such teachers → „мало данных”. A teacher with
< 4 lessons is not compared with the school („школа: мало данных”) and gets a „мало данных” note.

### 3a. Methodist review 2026-12-10: what to change in the metrics (in the code since v2, `agent/teacher-quality-v2`)

Checked against `METHODOLOGY_STANDARD.md` §3, `METHODOLOGY_V6.md` and a manual line-by-line check of one 55-min B1
lesson (analyzer check 2026-12-10, outside the repository). Done in v2: 1, 2, 3, 4 (moves per 10 min, prompt share,
uptake), 5; not done: the ≥ 5 s wait target for open questions, the „Russian explanation > 5 min / off-topic > 2 min” rule.

1. **Reading aloud is not speaking.** In the checked B1 lesson ~60–65 % of the learner's Estonian was reading the sheet
   aloud; her own free Estonian was ~140 words in 55 min, yet the report showed „learner talks 46 %” and „sheet words said
   78 %”. Use the transcriber's read-aloud filter (`lessonSources.js`, sheets opened in the last 14 days, match ≥ 0.5)
   and split 2.1 into **(a) learner's own Estonian speech** (the scored check), **(b) reading aloud** (minutes, info),
   **(c) learner's Russian** (info). 2.8 „learner used” counts own speech only.
2. **Talk share in any language is not the goal.** The learner speaks Russian ~56 % of his talk; 50 % talk time in
   Russian is not output practice. The scored check is (a) / all speech time.
3. **Wait time.** A fast answer is good, so the median answer gap is info only. The scored check stays „question without
   a pause” (the teacher went on < 3 s when no answer came). For open questions the target is ≥ 5 s of waiting
   before the teacher helps.
4. **Error reaction.** The learner-error denominator is mostly recognition noise (in the checked lesson 13 of 15 GEC
   „errors” were false, and the learner's real errors never reached GEC because lines with an `unsure` word are skipped),
   so „reaction share” cannot be read as a teacher number now. Replace it with:
   - corrective moves per 10 min of the learner's own Estonian speech (target ≥ 2 in Harjuta parts; in a Kasuta task
     delayed correction at the end is fine);
   - **prompt share**: elicitation, clarification request, metalinguistic clue, repetition („Peab … ?”, „Kuidas öelda
     …?”) vs recast; target ≥ 30 % prompts (Lyster & Ranta 1997: prompts give more learner repair);
   - **uptake**: the learner repeats or repairs within 15 s (target ≥ 50 %). Self-repair („peab, peavad olema”) is a
     plus, not an error.
5. **Lesson score weights**: own Estonian speech 3, teacher L1 share 2, question without a pause 1, monologues 1,
   open questions 1, interruptions 1; average turn length becomes info (all teachers are far under 20 words).

### 3b. Targets by the learner's level (proposal, owner decides)

Level source: `students/<id>.level` (CRM); a group lesson uses its lowest level. Children ≤ 12 and the 9th-grade exam
group use the row one level lower. A grammar explanation in Russian of ≤ 90 s is normal at A1–B1; more than 5 min of
Russian explanation in one lesson, or any Russian off-topic talk over 2 min, is the growth area (quote it).

| Learner level | Teacher not in Estonian 🟢 / 🟡 / 🔴 | Teacher's questions in Estonian 🟢 | Learner's own Estonian speech, share of speech time 🟢 / 🔴 | Learner's own Estonian words a lesson (45–60 min) 🟢 |
|---|---|---|---|---|
| A1 | ≤ 60 % / 61–80 / > 80 | ≥ 30 % | ≥ 25 % / < 15 % | ≥ 150 |
| A2 | ≤ 45 % / 46–70 / > 70 | ≥ 50 % | ≥ 35 % / < 20 % | ≥ 250 |
| B1 | ≤ 30 % / 31–55 / > 55 | ≥ 70 % | ≥ 45 % / < 30 % | ≥ 400 |
| B2 | ≤ 15 % / 16–35 / > 35 | ≥ 85 % | ≥ 50 % / < 35 % | ≥ 600 |
| C1 | ≤ 10 % / 11–25 / > 25 | ≥ 90 % | ≥ 55 % / < 40 % | ≥ 800 |

🟡 lies between 🟢 and 🔴. The owner's „teacher ≥ 70 % Estonian” is the B1 row; it is too strict for A1–A2 and too soft
for B2–C1. Word counts are of recognised speech, so they undercount; compare a teacher with himself and with the same
learners, not across schools.

### 3c. Lesson quality beyond talk numbers (`METHODOLOGY_STANDARD.md` §3) — checklist

Counted by hand first (the owner listens to 2 lessons a teacher a fortnight, 5 min each), automated later from the
transcript and the opened sheet:

| # | Check | How to see it | Target |
|---|---|---|---|
| S1 | Opens with a review of the last lesson / homework check | first 10 min: question about last lesson's words or grammar, „kodutöö” / „домашн” | every lesson, 2–5 min |
| S2 | Says the lesson goal (one can-do) | first 5 min: „Täna õpime / räägime …” | every lesson, in Estonian from A2 |
| S3 | Has a plan sheet | a worksheet opened in the lesson; „Eesti keel” without a sheet is flagged | ≥ 90 % of lessons |
| S4 | Rule found by the learner, not lectured (Avasta) | teacher monologue on grammar ≥ 90 s = lecture; examples → „mis reegel?” = discovery | no lecture over 3 min |
| S5 | A speaking task really happens (Kasuta) | a stretch ≥ 3 min in the 2nd half where the learner speaks own Estonian in turns of ≥ 2 sentences | every lesson from A2 |
| S6 | Drills ≤ 40 % of the time | sheet stations + transcript | as the standard |
| S7 | Closes: what we learned + homework | last 5 min: summary question to the learner („Mida täna õppisid?”), homework named | every lesson |
| S8 | Corrective feedback mixes prompts and recasts; error note at the end | 3a.4 | as 3a.4 |

## 4. How to read the report

- Header: what was counted and what not (no text yet, too short, echo, waiting on the Mac, teachers without recorded
  lessons — **no data is not „good”**).
- „Школа: средние”: each teacher against the targets (by the learners' level) and the school average (teachers with
  ≥ 4 lessons, each teacher one weight; else „мало данных”). Rows below the checks are info only.
- Per teacher: strengths (🟢 checks, with examples where a quote helps), growth areas (🔴 first) with 3–5 quotes,
  each `date learner · mm:ss` from the lesson start — open „Tunni analüüs” of that lesson and play from that moment.
- „Лучшие уроки / слабее всего” by the lesson score; „Все уроки” table at the end.
- Before a talk with a teacher: listen to 2–3 of the quoted moments; the transcript can be wrong.

## 5. Running it

```
GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json \
  node tools/teacher-quality/weekly.mjs --days 7 [--to 2026-12-10] [--gec] [--json] [--out DIR]
```

- Read-only: `lessonRecordings` (select: status, language, teacher/student uid + name, invitation, startedAt, title,
  transcript, analysis), `liveLessonInvitations` (roomKey; period counts), `worksheetAssignments` of the recorded
  students (select: room, opened / assigned at, sheet, title; the lesson's sheets for the plan, + 14 days for reading
  aloud), `students/<id>` level and grade only, `users` with `role == 'teacher'` (name). No writes.
- Output (never inside the repository; the script refuses a path in it): `~/.keelesepp-helpers/office/shared/
  teacher-quality/<date>-quality.{md,html,json}` + `latest.html`. `weekly.sh` deletes reports older than 8 weeks.
- `--gec` needs Ollama with `llammas-gec` on this Mac (~1 s a sentence, ~5 min a week); nothing leaves the Mac.
- firebase-admin: `functions/node_modules`, else `~/KeeleSeppTranscriber/app`, or `FIREBASE_ADMIN_FROM=<dir>/package.json`.

Weekly run (to be installed by the main session, not by the PR): `~/Library/LaunchAgents/ee.keelesepp.teacher-quality.plist`

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>ee.keelesepp.teacher-quality</string>
  <key>ProgramArguments</key><array><string>/bin/zsh</string><string>-lc</string>
    <string>$HOME/.keelesepp-helpers/crm-main/tools/teacher-quality/weekly.sh</string></array>
  <key>StartCalendarInterval</key><dict><key>Weekday</key><integer>1</integer><key>Hour</key><integer>6</integer><key>Minute</key><integer>30</integer></dict>
  <key>EnvironmentVariables</key><dict><key>TQ_GEC</key><string>0</string></dict>
</dict></plist>
```

Monday 06:30, after the nightly refresh of `crm-main`; `launchctl load ~/Library/LaunchAgents/ee.keelesepp.teacher-quality.plist`.
Log: `~/.keelesepp-helpers/office/log/teacher-quality.log`. `TQ_GEC=0` by default because of 2.9.

## 6. Honest limits

- **Recognition.** Whisper (TalTech et model) on two tracks; Estonian words inside Russian speech come out garbled,
  short answers and noise are missed; line times are ±1 s, so wait time and interruptions are estimates. GEC „errors” of
  the learner include recognition noise (the transcriber's second look removes part of it).
- **Silence is invisible.** In many 45–60 min lessons only 10–40 % of the time has recognised speech (written work on the
  sheet, reading silently, missed speech). Talk shares are shares of the spoken time.
- **Only online Live lessons** of students with `recordingConsent == true`, recorded when the teacher's call runs.
  Classroom lessons (Laki 11b), lessons in other tools and students without consent are not in the report, so a
  teacher's week may be represented by a few lessons. The header shows Live lessons held vs recorded.
- **Language tag per line.** A line is either et or ru; a Russian sentence with Estonian words counts as Russian.
- **Level** comes from the card (`students.level`, `grade`); a wrong or old level on the card gives wrong colours. The
  „child” rule uses the school grade (≤ 6), not the birth date (the card has none).
- **Reading aloud** is found by the transcriber's rule (n-grams ≥ 0.7 or content stems in order ≥ 0.6); reading spoilt
  by recognition beyond that, short answers („jah”, „ei tea”) and drill answers still count as own speech. On the
  checked B1 lesson v2 finds 530 read words (the stored profile 20), own speech is still ~4× the methodist's manual count
  of free speech — compare a teacher with himself, not as an absolute number.
- **Prompts** are found by phrases and by „the learner's words again with a question mark”; a prompt by intonation only
  (without „?” in the transcript) is missed, so the prompt share is a lower estimate.
- **Open/closed questions** by the first words only; display questions („Mis see on?”) count as open.
- **Plan adherence** by keywords of the opened sheets only; a lesson without an opened sheet has no number.
- **Teacher's own errors** (2.9): not reliable enough to use without listening.

## 7. Legal: informing the teachers (status 2026-12-10)

Found in the system:

- Students / parents: `recordingConsent` on the card + `RecordingConsentPrompt` (et + ru). Its stated purpose: „so that
  the teacher sees after the lesson what the learner said and what needs practice”; readers: the teacher, the learner,
  the admin. **Teacher quality control is not named** as a purpose.
- Teachers: **no notice and no consent** about recording or analysis. They see the „Salvestan” pill in the room and the
  „Kõneaeg” meter, so they know the lesson is recorded, but not that their speech is analysed for quality control.
- `privaatsus.html` (16.06.2026): purposes are course organisation, communication, study and invoice management; no word
  about lesson recordings or staff data.

What the law asks (GDPR art. 5(1)(a–b), 6(1)(f), 13, 21, 22, 88; Töölepingu seadus § 41 lg 2 on the employee's privacy;
Andmekaitse Inspektsioon, „Isikuandmete töötlemine töösuhetes”, aki.ee): in an employment (or contractor) relation the
basis is the employer's legitimate interest (quality of teaching), **not consent**; the employer must inform the staff
**in advance and on its own initiative** — purpose, what is analysed, who sees it, how long it is kept, their rights
(access, objection) — and the monitoring must be proportionate. No decision may be based on the automated report alone.

Before the first talk with a teacher on this report (owner's decision, nothing is sent by the agent):

1. Send the notice below to every teacher (and keep the date); a short legitimate-interest note (purpose, why
   proportionate: existing recordings, weekly summary, quotes only, 8 weeks) in the school's files.
2. Add one paragraph about lesson recordings (learning + teaching quality) to `privaatsus.html` and, at the next text
   change, to the student consent prompt — separate PR, owner's OK.
3. Show each teacher his own part of the report and let him listen to the quoted moments.

### Notice for teachers (et)

> **Teavitus: veebitundide salvestiste kasutamine õppetöö kvaliteedi parandamiseks**
>
> Hea õpetaja! KeeleSepa veebitunnid (Live) salvestatakse, kui õpilane või lapsevanem on salvestamisega nõustunud.
> Seni kasutasime salvestist ja selle teksti selleks, et õpetaja näeks pärast tundi, mida õpilane ütles. Alates
> **[kuupäev]** kasutame samu salvestisi ka õppetöö kvaliteedi parandamiseks.
>
> - **Mida analüüsime:** tunni automaatset transkriptsiooni — kui palju räägib õpilane ja kui palju õpetaja, mis keeles
>   õpetaja räägib, küsimused ja paus enne vastust, vigade parandamine, kas tunnis kasutati tunni töölehe sõnu.
> - **Kuidas:** arvutus tehakse kooli arvutis, andmed ei lähe kolmandatele osapooltele. Kord nädalas tekib kokkuvõte
>   koos mõne tsitaadi ja ajatempliga.
> - **Kes näeb:** kooli juhataja; iga õpetaja saab oma osa näha ja vastavaid kohti salvestisest kuulata.
> - **Milleks:** ühine töö meetodite kallal (koolitus, nõu, head näited). Automaatne kokkuvõte ei ole hinne ja selle
>   põhjal üksi ei tehta otsuseid töötasu ega lepingu kohta.
> - **Säilitamine:** heli kustutatakse 60 päeva pärast, tekst jääb õpilase õppeajalukku; nädalakokkuvõtted säilitame
>   8 nädalat.
> - **Õiguslik alus:** tööandja õigustatud huvi õppetöö kvaliteedi vastu (isikuandmete kaitse üldmääruse art 6 lg 1
>   p f). Sul on õigus tutvuda oma andmetega, küsida parandust ja esitada vastuväide: kirjuta info@epkoolitus.ee.
>
> Küsimuste korral kirjuta või räägi minuga. — [nimi], E&P Koolitus OÜ

### Уведомление для учителей (ru)

> **Уведомление: использование записей онлайн-уроков для повышения качества обучения**
>
> Уважаемый преподаватель! Онлайн-уроки KeeleSepp (Live) записываются, если ученик или родитель дал согласие на
> запись. До сих пор запись и её текст использовались для того, чтобы учитель видел после урока, что сказал ученик.
> С **[дата]** мы используем те же записи и для повышения качества обучения.
>
> - **Что анализируется:** автоматическая расшифровка урока — сколько говорит ученик и сколько учитель, на каком
>   языке говорит учитель, вопросы и пауза перед ответом, исправление ошибок, звучат ли на уроке слова листа урока.
> - **Как:** расчёт делается на компьютере школы, данные не передаются третьим лицам. Раз в неделю составляется сводка
>   с несколькими цитатами и отметками времени.
> - **Кто видит:** руководитель школы; каждый преподаватель может увидеть свою часть и прослушать эти места записи.
> - **Зачем:** совместная работа над методикой (обучение, советы, хорошие примеры). Автоматическая сводка — не оценка,
>   и только на её основании решения об оплате или договоре не принимаются.
> - **Хранение:** аудио удаляется через 60 дней, текст остаётся в истории обучения ученика; недельные сводки хранятся
>   8 недель.
> - **Правовое основание:** законный интерес работодателя в качестве обучения (ст. 6 ч. 1 п. f Общего регламента по
>   защите данных). Вы вправе ознакомиться со своими данными, попросить исправить их и возразить: пишите на
>   info@epkoolitus.ee.
>
> С вопросами пишите или обращайтесь ко мне. — [имя], E&P Koolitus OÜ

## 8. Work on errors with the staff (format, methodist 2026-12-10)

After the notice in §7 is sent. Not a grading meeting: same rules for every teacher, the owner's own lessons included.

### Preparation (owner, 1 h)
- For each teacher: 2 clips of 2–3 min from the report (one strong moment, one growth moment), checked by ear.
- Pick 2–3 skills per teacher from the menu below — the 🔴 checks of §3b at the learners' level, not all of them.
- Teachers without recorded lessons: ask for ≥ 2 recorded Live lessons a week (consent permitting) or one classroom
  lesson observed with the §3c checklist.

### Meeting plan, 45 min
| Min | What |
|---|---|
| 0–5 | Why: better lessons for the learners; how the numbers are made and their limits (§6); nothing here affects pay. |
| 5–12 | School picture in 3 numbers (teacher Estonian, learner's own Estonian, questions in Estonian) + one 2-min good clip. |
| 12–30 | Workshop: the 3 techniques below, each shown (1 min) and tried in pairs / with the owner as learner (5 min). |
| 30–40 | Individual: each teacher listens to his 2 clips, chooses 2–3 skills, writes a goal with a number („küsimused eesti keeles 10 % → 50 %”). |
| 40–45 | How we measure in 2 weeks (below); the self-check card; next meeting date. |

### Skill menu (techniques)
1. **Estonian for routine, Russian only for meaning.** A card of 25 classroom phrases (greeting, instructions,
   „Loe ette”, „Mis see tähendab?”, „Proovi veel kord”, „Väga hea, aga …”, „Mida täna õppisime?”). Sandwich: say it
   in Estonian → (Russian only if not understood) → Estonian again.
2. **Explain short, then make them talk.** Grammar: 3 examples → „Mis on reegel?” → the teacher confirms in ≤ 60 s →
   at once a 2–3 min speaking micro-task with the form (questions to the learner about his life).
3. **Ask — wait — prompt.** After a question count to 5 silently; if no answer, help with a prompt (first word, a
   choice „kas … või …?”), not with the answer. On an error first a prompt („Peab … ?”), the recast only if the learner
   cannot repair; write recurring errors down and go over them in the last 5 min.
4. **A real speaking task every lesson** (Kasuta): role-play or opinion with a reason, ≥ 3 min, the teacher as a
   partner, not as a lecturer.
5. **Open and close the lesson** (§3c S1, S2, S7): 2 min review, the goal in one sentence, 3 min summary by the learner.
6. **Off-topic talk in Estonian.** Small talk is welcome as a warm-up — in Estonian at the learner's level, ≤ 5 min.

### Measuring after 2 weeks
- Baseline = the week before the meeting; compare the 2nd and 3rd week after it, ≥ 4 recorded lessons a teacher,
  preferably **with the same learners** (the level mix changes the numbers).
- Per chosen skill: its number from the report (§3a/§3b) + the owner's ear check of 2 random 5-min clips with the §3c
  checklist (so that a number is not „won” by talk the learner does not understand).
- Success: 2 of 3 skills at the target, or each closed at least half of the gap. Not reached → one 20-min one-to-one
  talk with a clip, new technique, measure again in 2 weeks. Never pay or contract decisions from the report (§7).
- Self-check card after each lesson (30 s): goal said? learner spoke Estonian ≥ 10 min? summary at the end?


Vaata ka: [SYSTEM_AS_ASSET_PLAN.md](SYSTEM_AS_ASSET_PLAN.md) — „kooli vara on süsteem” plaan (12/2026).
