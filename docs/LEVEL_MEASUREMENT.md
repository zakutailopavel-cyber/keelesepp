# Tasememõõt — the level measurement (algus / keskel / lõpp)

Owner decision 2026-11-29 (mockup approved: „да, строй так”). Branch `agent/level-measurement`. The tasks themselves
(three variants per course, level descriptors 0–5, sample works for „näidis”) are content: `agent/level-measurement-content`
(`opetaja-eesti`).

## What it is

The same short task three times in a course — **algus**, **keskel**, **lõpp**: a letter of about 120 words and one
minute of speech. The teacher gives four points 0–5:

| index | criterion     |
|-------|---------------|
| 0     | Kiri · sisu   |
| 1     | Kiri · keel   |
| 2     | Kõne · sisu   |
| 3     | Kõne · keel   |

Total 20 points (kiri = 0 + 1, kõne = 2 + 3). The Harno line on the curve is 60 % = 12 / 20.

## Who sees what

| who                         | sees                                                                    |
|-----------------------------|-------------------------------------------------------------------------|
| admin                       | every card's points; „Kas kursus õpetab?” (all courses)                 |
| teacher of the card         | the points of that card; in the UI only his own subject(s) of the card  |
| student                     | colours only (red / yellow / green) and one sentence — never a number   |
| parent                      | nothing                                                                 |

The student never receives the points, not even over the network: her browser reads only `levelSignals`, which holds
colours and months. `levelMeasurements` is not readable by students or parents (firestore.rules + emulator test).

Colours from the share of 20 points: **< 50 %** red (`r`), **50–69 %** yellow (`y`), **≥ 70 %** green (`g`)
(`lightOf` in `services/firebase/levelMeasurements.js`).

## Data

`levelMeasurements/{studentId}__{subjectKey}__{point}` — one document per card, subject and point (a second „Hinda” of
the same point corrects it):

```
{ studentId, subject: 'Eesti keel', level: 'A1'|'A2'|'B1'|'B2'|'C1', point: 'algus'|'keskel'|'lopp',
  date: 'YYYY-MM-DD', scores: [0–5, 0–5, 0–5, 0–5], by: <uid of the last writer>, byName, at: ISO time }
```

`levelSignals/{studentId}__{subjectKey}` — the learner's copy of one subject, colours only:

```
{ studentId, subject, lights: 'yg-' (algus, keskel, lõpp; '-' = not measured), months: '2026-10,2026-11,', at }
```

`subjectKey('Eesti keel')` = `eesti-keel` (lower case, no diacritics, `-`). Saving (`levelMeasurementsService.save`)
writes the measurement and the recomputed signal of that subject in **one batch**, so the colours never lag behind.

Rules (`firestore.rules`, „Tasememõõt”): read and write only `staffCanAccessStudent(studentId)` (admin or a teacher of
the card); `keys().hasOnly`, `point in [...]`, `scores` = 4 values from 0–5, `by == uid()`; `levelSignals.lights`
matches `^[-ryg]{3}$`, `months` matches `^[0-9,-]{2,23}$` (no room for a score); the student reads `levelSignals` via
`studentAccountOwns` (the student's own account, not the parents). **No delete rule** — nothing is deleted.
Emulator test: `functions/level-measurement-emulator.integration.js` (in `npm run test:emulator`).

The teacher's own subject is enforced in the UI, the same as the rest of the card (rules work per card:
`teacherUid` / `teacherUids`); a teacher of another subject of the same card could read the points over the API.

Compiled rules size (probe project `rules-size-probe-c1939a`, 2026-11-29): main 3a1e83b ≈ 253 382 B → with these
rules ≈ 254 964 B (+1 582 B) of the 256 000 B limit. PR #1377 (≈ 7 kB less) gives room again.

## Screens

1. **„Õpilase pilt” → „Tasememõõt”** (`features/level-measurement/LevelMeasureCard.jsx`, on the card's overview tab
   after „Õpilase pilt”; teacher and admin): per subject three slots — date, level, points / 20, „kiri X · kõne Y”,
   the change from the slot before; an empty slot has „Hinda”, a filled one opens for correction. Under them the
   curve (`MeasureCurve`): the measurements (% of 20) and the **rubric marks** — the exam-scale rubric points
   (`examrubric`) the teacher gave on the learner's own sheet (`worksheetAssignments.answers['<blockId>:<i>']`, only a
   fully scored rubric; `rubricMarks` in `levelMeasurement.js`), dashed Harno line 60 %.
2. **„Hinda”** (`MeasureDialog.jsx`): measurement (algus / keskel / lõpp), date, course level, subject (a choice only
   when the user sees several), four rows of circles 0–5, „Kokku N / 20 · kiri · kõne”, one „Salvesta”. „näidis”
   beside each row shows „Näidised tulekul…” until the sample works exist.
3. **„Sinu areng”** (`LearnerGrowthCard.jsx`, the learner's `/student/areng` above „Sõnavara kasv”, follows the
   subject switcher): the colours with the month, an empty dashed dot for a point still ahead, one sentence from the
   colours (`learnerPhrase`: better than in <month> / holding / harder this time / first measurement done). Hidden
   before the first measurement. Not on the first screen of the cabinet (owner 2026-11-01: first screen = one step).
4. **„Kas kursus õpetab?”** (`CourseGrowthCard.jsx`, admin only, top of „Kursuste tervis”
   `/library/worksheet-generator/health`): per course (subject + level) the learners measured, the average algus /
   keskel / lõpp out of 20 and the average growth (the learner's last measurement − her algus, over the learners with
   both; their count in brackets); „ootab” when nobody has two measurements yet.

Lab for screenshots (dev only, fake data, no Firebase): `crm-v2/measure-lab.html` (`?view=hinda|student|admin`).

## About the rubric points in the data

The rubric points exist in the data only where a teacher clicked them on the learner's sheet in the player (staff,
interactive mode — e.g. the group Live panel or opening the learner's assignment). In the review dialog of a submitted
sheet the rubric is read only, so many checked works have **no** rubric points. Production was not read for this PR
(no access from the agent); until teachers score rubrics on the sheets, the curve shows only the measurements.

## Not done / next

- The sample works for „näidis” (content agent).
- Multi-subject rule-level scoping (would cost rules bytes; the UI already scopes).
- A history of corrections (a correction overwrites the points; `by` / `at` show the last writer).
