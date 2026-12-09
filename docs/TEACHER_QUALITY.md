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
| 2.1 | Learner's share of talk time | sum of line durations, learner / (learner + teacher); also by words | Nation N4 output strand, TBLT; school target ≥ 50–60 % (`LESSON_RECORDING.md` „Kõneaeg” 60 % line) |
| 2.2 | Teacher's talk not in the lesson language | words of teacher lines whose `lang` ≠ lesson language (no `lang`: Cyrillic → ru) / all teacher words | input in the target language (N4 meaning-focused input) |
| 2.3 | Average teacher turn; monologues | lines of one speaker with gaps ≤ 1.5 s = one turn; words per turn; turns ≥ 60 s | long teacher talk takes the learner's time |
| 2.4 | Questions, open share | teacher sentences ending with „?”; open = a wh-word (et/ru/en) in the first 3 words after fillers; „kas…?” / „…ли…?” closed | referential/open questions make longer answers |
| 2.5 | Wait time | a teacher line ending with „?”: the next line is the learner's → wait = gap; the teacher again within 3 s → „без паузы”; median wait shown | Rowe (1986): ≥ 3 s wait gives longer answers |
| 2.6 | Interruptions | the teacher starts a line of ≥ 3 words while a learner line (≥ 2 s, ≥ 3 words) runs (0.5 s after its start, 0.7 s before its end); short backchannels („jah”, „да”) not counted | the learner loses the turn |
| 2.7 | Corrections | recasts = `analysis.errors` with `source: 'teacher'` (else `teacherRecasts`); explicit = a teacher line ≤ 15 s after a learner line in the lesson language with „vale / ei ole õige / õige on / не так / неправильно / правильно будет / не X, а Y…”; reaction share = (recasts + GEC errors after which the teacher recast, corrected explicitly or said the corrected word within 15 s of the learner's line) / (recasts + GEC errors, not `unsure`) | corrective feedback (Lyster & Ranta 1997): recast vs explicit; **informative only** |
| 2.8 | Plan adherence | top 40 keywords (≥ 5 letters, not instruction words) of the worksheets opened in the lesson; share whose 5-letter stem was said by anyone; „learner used” = stems the learner said himself | the lesson follows its sheet; **informative only** (crude) |
| 2.9 | Teacher's own errors | optional `--gec`: teacher sentences in Estonian, 3–14 words, not read from the sheet, not a quote of the learner's line ≤ 20 s before, max 40 a lesson → local `llammas-gec`; kept only when exactly one word changed into a form of the same word (same first 3 letters) | **places to listen to, not errors**: in the first run (2026-12-10, 237 sentences) a manual check found almost all 42 candidates to be recognition noise or a disputable model change |
| 2.10 | Learner's grammar range | from `analysis.profile` (EstNLTK): cases and tenses used | what the learner really used |

Also shown: Live lessons held (invitations `closed`/`accepted`) vs recorded lessons, the share of the lesson with any
recognised speech, questions in the lesson language, learner's talk not in the lesson language.

## 3. Thresholds (school working targets, owner may change)

| Check | 🟢 | 🟡 | 🔴 | Weight in the lesson score |
|---|---|---|---|---|
| Learner's share of talk time | ≥ 50 % | 35–49 % | < 35 % | 3 |
| Teacher not in the lesson language | ≤ 30 % | 31–60 % | > 60 % | 2 |
| Average teacher turn | ≤ 20 words | 21–35 | > 35 | 1 |
| Monologues ≥ 1 min | ≤ 1 | 2–3 | > 3 | 1 |
| Open questions | ≥ 40 % | 20–39 % | < 20 % | 1 |
| Question without a pause (< 3 s) | ≤ 20 % | 21–40 % | > 40 % | 1 |
| Interruptions per 10 min | ≤ 1 | 1–3 | > 3 | 1 |
| Reaction to learner errors | ≥ 25 % | 10–24 % | < 10 % | not scored |
| Sheet keywords said | ≥ 50 % | 25–49 % | < 25 % | not scored |

Lesson score = weighted share of 🟢 (2) / 🟡 (1) / 🔴 (0) over the scored checks with data, 0–100; it only orders the
teacher's own lessons („лучшие / слабее всего”). The 30 % lesson-language target is a working target for A2+ learners;
with A1 / young learners more Russian is expected — read it together with the learner's level.

## 4. How to read the report

- Header: what was counted and what not (no text yet, too short, echo, waiting on the Mac, teachers without recorded
  lessons — **no data is not „good”**).
- „Школа: средние”: each teacher against the targets and the school average (each lesson weighs the same).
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
  students (select: room, opened at, sheet, title), `users` with `role == 'teacher'` (name). No writes.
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
- **Level matters.** More Russian and more teacher talk is normal with A1 learners and children; the thresholds do not
  know the learner's level yet.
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
