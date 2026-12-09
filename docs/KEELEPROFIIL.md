# Keeleprofiil — the learner's level per language aspect

Owner 2026-12-09: „Keeleprofiil” is approved — every aspect of the language gets its own level, shown the same way as
**level · % inside the level** („B1 · 45 %”). This document is the model and the contract; the UI comes later (a mockup
first, owner's OK, then a separate PR).

## The shared scale (`crm-v2/src/features/learner/levelPercent.js`)

One score for every aspect: **1 = A1 starts, 2 = A2 starts, 3 = B1, 4 = B2, 5 = C1, 6 = C2 starts.**
`levelPercent(score, { provisional })` → `{ level: 'A2', pct: 75, provisional, text: 'A2 · 75 %' }`:

- level = the whole part of the score; pct = the rest, **cut down** to a 5 % step (2,999 = „A2 · 95 %”, never rounded up
  into the next level, so a learner is never shown above what the numbers say);
- below 1 → A1 · 0 %, from 6 → C2 · 0 %; no score → `null`;
- `provisional` is the aspect's own „esialgne” flag (too few lessons / texts), passed through, never computed here.

The speech score (`speechLevel.js`) is already on this scale (it is clamped to 1 … 4,5, so speech shows at most
„B2 · 50 %”). The older speech step labels („A2+”, „B1−”) stay for „Kõne tase” as it is; „B1−” there = the top third of
A2 (score 2,67 … 3).

## Aspects

| aspect | source | computed where | status |
|---|---|---|---|
| **Kõne** (speaking) | every analysed lesson recording: `lessonRecordings.analysis.profile` (profile.py v2) | `lesson-recording/speechLevel.js` | live (docs/LESSON_RECORDING.md „Kõne tase”) |
| **Kirjutamine** (writing) | every handed-in free text ≥ 80 words: `worksheetAssignments.writingProfile` | `learner/writingLevel.js` | this PR: numbers only, no UI, the Mac job is off until the owner's yes |
| Lugemine / kuulamine | exam blocks of proovieksam worksheets (points per part) | — | not built: too few handed-in mock exams; next candidate |
| Sõnavara / grammatika | Harjuta (SRS cards, grammar engine), worksheet error log | — | not built; must not repeat speech / writing (same errors) |

Each aspect stays its own number — they are never averaged into one „overall level” without the owner's decision (a
learner may speak B1 and write A2+, that is the information).

## Kirjutamine (writing level)

### Which texts

`tools/lesson-transcriber/writing_profiles.js` `writingTexts(doc)`: a `worksheetAssignments` document with
`status: 'done'` (handed in — work in progress is never read or touched), subject Estonian (`subject` contains „eesti”;
without a subject: not an `en-` lesson), every **string** answer `<blockId>:…` whose block (from `worksheetDoc.blocks`,
older copies `worksheetData.blocks`) is `writing`, `examwriting`, `guidedletter` or `essay`, with **≥ 80 words** and
Estonian (`looksEstonian`). **Timed** (written on time, without help) = an `examwriting` block, or a worksheet whose
lessonId / title / topic says `eksam` (proovieksam, tasemeeksam), `kontrolltöö`, `proovitöö`, `e9-proov` or `exam`.

Production 2026-12-09 (read only): 35 handed-in texts of 15 learners (most learners 1–3 texts, one 9), plus 34 long
texts in work not handed in (never counted). Of the 35: writing 21, examwriting 8, guidedletter 6; 11 are timed.

### The profile (Mac transcriber, profile.py)

Each text goes through the **same `profile.py`** as the lesson recordings (EstNLTK 1.7.5 / Vabamorf + 12 rules, offline,
free): one line of the text = one learner line, no `prev`, no worksheet sources (exactly as the EVKK texts were run).
Stored per assignment (no sentences — the learner can read the document):

```
worksheetAssignments/{id}.writingProfile = {
  version: 1,                 // WRITING_PROFILE_VERSION (writingLevel.js) = WRITING_VERSION (writing_profiles.js)
  profileVersion: 2, engine, computedAt, completedAt,
  hash,                       // sha1 of the profiled texts: a changed answer → profiled again
  timed,                      // any text timed
  texts: [{ key: 'w1:text', type: 'writing', words, timed,
            m: { words, stw, len, sub, cas, ten, err, voc, lexB1, conn, errKinds } }]
}
```

Rules: none needed — the transcriber writes with the Admin SDK; staff and the learner already read
`worksheetAssignments`. The only Cloud Function on this collection (`queueLearnerWorksheetReviewEmail`) mails only on a
first teacher review (`firstReview`), so this write sends nothing. The CRM saves answers with `updateDoc` / merge, so it
never drops the field; `updatedAt` is not changed.

When: once a day inside the transcriber loop (`index.js` `writingWork`), **only with `WRITING_PROFILES=on`** in the
launchd environment (default off). One light query (`status == done`, 7 fields), a full read only for assignments not yet
looked at (a local list `~/KeeleSeppTranscriber/writing-profiles/seen.json`: id → completedAt), each write a transaction
that re-reads the document and writes only `writingProfile`, only when still handed in with the same texts. A replaced
older profile goes to `~/KeeleSeppTranscriber/writing-profiles/backup.jsonl`.

Manual run (dry run is the default and writes nothing, not even the seen list):

```
cd <fresh origin/main worktree>/tools/lesson-transcriber
NODE_PATH=$HOME/KeeleSeppTranscriber/app/node_modules \
GOOGLE_APPLICATION_CREDENTIALS=$HOME/KeeleSeppTranscriber/service-account.json \
PROFILE_PYTHON=$HOME/KeeleSeppTranscriber/venv/bin/python node writing_profiles.js            # dry run
… node writing_profiles.js --write [--limit 5] [--id <assignmentId>]                         # only on the owner's yes
```

Turning the daily job on (owner's yes; not done in this PR): copy `writing_profiles.js`, `index.js` to
`~/KeeleSeppTranscriber/app` (backup first, as for `profile.py`), add `WRITING_PROFILES=on` to the plist
`EnvironmentVariables`, then `launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber`.

### The norms (`crm-v2/src/features/learner/writingLevel.js`)

Source: EVKK / ELLE, Tallinn University (https://elle.tlu.ee), texts CC BY 4.0 — attribution to TLÜ digitehnoloogiate
instituut and elle.tlu.ee. The **expert subcorpus** „Eesti keel teise keelena” (`cFOoRQekA`, level assessed by ≥ 2
specialists) gives the anchors; the exam subcorpus (`clWmOIrLa`, level = the exam taken) is the external check. The
corpus texts are never committed (download and profiles: `tools/speech-calibration/evkk.py`, `/tmp/evkk`).

Texts ≥ 80 words: expert 553 (A2 74, B1 284, B2 149, C1 46), exam 882. Medians (= the anchors) and how well each
measure alone separates neighbouring levels (AUC, 0,5 = chance; expert | exam):

| measure | profile field | A2 / B1 / B2 / C1 median | AUC A2/B1 · B1/B2 · B2/C1 expert | exam |
|---|---|---|---|---|
| lexB1 — % distinct content lemmas B1+ | `info.lexB1Share` | 14 / 18,25 / 25,6 / 34,2 | 0,66 · 0,75 · 0,82 | 0,33 · 0,91 · 0,91 |
| cas — cases really used | `caseKinds` | 5 / 6 / 8 / 10 | 0,68 · 0,72 · 0,77 | 0,61 · 0,58 · 0,71 |
| sub — % statements with a subordinate clause | `subordinate.share` | 18 / 33 / 39 / 45 | 0,65 · 0,59 · 0,63 | 0,93 · 0,85 · 0,55 |
| len — words per statement | `sentenceLength.avg` | 8,4 / 9,8 / 11,2 / 13,1 | 0,65 · 0,65 · 0,71 | 0,83 · 0,80 · 0,72 |
| err — errors per 100 words (fewer = better) | `errorsPer100` | 7 / 4,9 / 3,6 / 1,9 | 0,75 · 0,68 · 0,80 | 0,71 · 0,78 · 0,63 |
| *voc (not used)* | `vocabulary.aboveA1` | 15,8 / 19,9 / 25,8 / 32,2 | 0,67 · 0,76 · 0,73 | 0,15 · 0,87 · 0,97 |
| *conn (not used)* | `info.b2Connectors` | 0 / 0 / 0,47 / 1,04 | 0,52 · 0,63 · 0,73 | 0,15 · 0,56 · 0,71 |
| *ten (not used)* | `tenseKinds` | 1,5 / 2 / 2 / 3 | 0,59 · 0,66 · 0,66 | 0,54 · 0,57 · 0,59 |

Formula: a median stands for the **middle** of its level (A2 2,5 · B1 3,5 · B2 4,5 · C1 5,5); a measure is linear between
the medians, the end segments are extended, clamped 1 … 6. Text score = weighted mean, weights = the measure's mean
adjacent AUC − 0,5, normalised: **lexB1 0,24 · cas 0,22 · sub 0,12 · len 0,17 · err 0,25**. A missing measure is left
out, the others scaled up.

Accuracy (`node tools/speech-calibration/evkk-writing.mjs`, the target was adjacent AUC ≥ 0,75):

| check | AUC A2/B1 | B1/B2 | B2/C1 | exact level | ±1 level |
|---|---|---|---|---|---|
| leave-one-out, expert texts | **0,79** | **0,81** | **0,91** | 58 % | 97 % |
| frozen `writingLevel.js`, expert | 0,79 | 0,81 | 0,92 | 59 % | 98 % |
| frozen, exam subcorpus (not used for the anchors) | 0,82 | 0,95 | 0,90 | 53 % | 99 % |

Other measure sets checked (leave-one-out expert · exam): + voc 0,79/0,83/0,92 · 0,70/0,96/0,95 (the exam A2/B1 falls
below 0,75: A2 exam prompts carry B1 words); without sub 0,79/0,82/0,93 · 0,77/0,94/0,92; + conn no gain; ≥ 150 words
only: A2 has 37 texts left. The five measures of the brief are kept: the only set with every AUC ≥ 0,75 in both.

One text is a weak witness (exact level 58 %), so the learner level is the weighted mean of all texts:

- texts of the last **365 days**, weight = 0,5^(age / **120 days**) × min(1, words / **250**) × **3 for a timed text**
  (homework may be written with a dictionary, a translator or help; a timed text shows the learner's own level);
- score = weighted mean, `sd` = weighted standard deviation, `per` = each measure's weighted value and score;
- `confidence`: **esialgne** with < 3 texts (or no timed text and < 600 words), **kindel** with ≥ 6 texts of which ≥ 2
  timed, otherwise keskmine.

### First look at production (read only, 2026-12-09)

The pilot learners A…J with the owner's speaking level (the same letters as `speechCalibrationFixture.js`; texts
profiled locally, nothing written):

| learner | owner | speech | writing | texts / timed |
|---|---|---|---|---|
| A | A2+ | A2 · 65 % | A2 · 35 % (esialgne) | 4 / 0 |
| B | B1+ | B1 · 35 % | A2 · 95 % (esialgne) | 2 / 1 |
| C | A2 | A2 · 45 % (esialgne) | — | 0 |
| D | B1 | B1 · 25 % | B1 · 35 % (esialgne) | 2 / 2 |
| E | A2 | A2 · 90 % | B1 · 10 % | 3 / 3 |
| F | A2+ | A2 · 65 % | — | 0 |
| G | B2− | B1 · 30 % | B1 · 95 % | 9 / 0 |
| H | B1+ | B1 · 5 % | B2 · 50 % | 3 / 0 |
| I | B2 | B1 · 45 % (esialgne) | — | 0 |
| J | B2 | B1 · 60 % (esialgne) | B2 · 55 % (esialgne) | 1 / 0 |

Distance to the owner's level (owner step → its middle: A2 2,5, A2+ 2,83, B1 3,5, B1+ 3,83, B2− 4,17, B2 4,5) on the 7
learners with texts: writing 0,43 of a level, speech 0,55, the mean of both 0,38. Writing lifts the B2 learners (G, J)
that speech compresses, and H's homework texts look B2 while the owner hears B1+ (no timed text — homework can be
helped). With 7 learners this is noise-level evidence; the owner rated speaking, not writing.

### Known limits

- 35 texts of 15 learners: most learners will be „esialgne” until they hand in more texts; the proovieksam / kontrolltöö
  texts carry the weight.
- profile.py counts errors by 12 rules (no spell checker): a text with many spelling errors looks better than it is; EVKK
  has no public error annotation to calibrate against.
- lexB1 depends on the topic (an exam prompt hands the learner B1 words): that is why the exam A2/B1 lexB1 AUC is 0,33.
- Texts may be written with help (homework) or copied — the timed weight limits this, it does not detect it.
- Re-check: when ≥ 20 learners have ≥ 3 texts, compare with the owner's (or a teacher's) writing level; re-run the EVKK
  research after any `profile.py` change (a new profile version = a new `WRITING_PROFILE_VERSION`, re-profile all texts).

Re-run the research: `python3 tools/speech-calibration/evkk.py download` (once),
`$HOME/KeeleSeppTranscriber/venv/bin/python tools/speech-calibration/evkk.py profile`,
`node tools/speech-calibration/evkk-writing.mjs [--min 80] [--measures lexB1,cas,sub,len,err]`.
