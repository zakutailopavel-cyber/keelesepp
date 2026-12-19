# Vocabulary wheel („Sõnavararatas”) — method and mockup

Owner idea (2026-12-18): a heat map of the words a learner **says himself** in lessons, laid out as a wheel. Sectors =
Harno exam topics, rings = word levels A2 → C1. Colour = how often and how recently the words were said. Untouched or
thin sectors are worked on in advance, so that the exam does not bring a topic the learner has never spoken about.

Status: mockup approved by the owner on 2026-12-18 („Делай”); version 1 is built (section 7). Production use waits for
the rules deploy and the first data run (both on the owner's explicit yes).
Mockup and screenshots (real data, learners replaced by codes, local folder, not in this repository):
`Documents/Codex/2026-12-14/new-chat/vocab-wheel/` (`index.html`, `wheel-*-1440.png`, `wheel-*-390.png`, scripts
`build.py`, `sectors.py`, `make_html.py`).

## 1. Sectors (14)

Harno's level exams use **the same 15 topics at every level** (docs/HARNO_LEVEL_REQUIREMENTS.md). The wheel keeps them,
merges two pairs that share almost all words and adds the work / public-life domain that B1–C1 exam tasks use:

| Key | Sector | Harno topic |
|---|---|---|
| ISIK | Mina ja isikuandmed | isikuandmed |
| SUHE | Pere ja suhted | suhted teiste inimestega |
| KODU | Maja ja kodu | maja ja kodu |
| YMB | Ümbrus ja kohad | ümbruskond + kohad |
| PAEV | Igapäevaelu | igapäevaelu |
| VABA | Vaba aeg ja kultuur | vaba aeg ja meelelahutus |
| REIS | Reisimine | reisimine |
| TERV | Tervis ja keha | tervis ja kehahooldus |
| HARI | Haridus ja keel | haridus + keel |
| OST | Ostud ja raha | sisseostude tegemine |
| TEEN | Teenused | teenused |
| TOIT | Söök ja jook | söök ja jook |
| ILM | Ilm ja loodus | ilm |
| TOO | Töö ja ühiskond | exam domains „töö” and „avalik elu” (B1–C1) |

Rings from the centre: **A2** (A1 words are counted here), **B1**, **B2**, **C1**, and a thin outer band
**„nimekirjast väljas”** (a word with no level). The centre shows the number of **general words** (olema, tegema, aeg,
probleem …) — they carry no topic and are never put into a sector.

## 2. Data

- **Speech:** `lessonRecordings` (status `done`, `analysis.profile.version === 2`). Only the learner's own Estonian
  lines (`speechProfile.js` `profileLines`), then the profile v2 filter of `profile.py` (`analyse_lines`): a sentence
  read aloud from the lesson's worksheets (`lessonSources.js`) or repeated after the teacher is left out. Tokens:
  Vabamorf lemma, parts of speech S / V / A / D, the speller knows the word, at least 2 letters.
- **Unsure words:** a token whose surface form is in the line's `unsure` indexes is **not counted**; a lemma heard only
  as unsure is listed apart in the sector („Ainult ebakindel tuvastus — ei loeta”).
- **Level:** EKI etLex level vocabularies (CC BY, forms by Vabamorf, `didactics/levelForms.*.json`), the same lookup as
  `profile.py` `word_level` (form, lemma, -mine noun → verb, compound of two listed parts).
- **Topic:** lemma → sector lexicon built without AI and without paid calls:
  1. a hand-made seed list per sector (about 40–80 dictionary forms each; an author's choice, not an official list);
  2. the course lesson words (`crm-v2/src/features/vocabulary/lessonWords/*.json`) vote for the sector of their lesson;
     the lesson's sector comes from its title, else its module title (roadmaps in `data/`), by ordered keyword rules;
     a course word gets a sector only with ≥ 2 lessons of that sector, at most 2 sectors in all and a 60 % majority;
  3. a stop list of general words never gets a sector; an adverb gets one only when the seed names it;
  4. an unknown lemma: -mine noun → its verb, compound → its head of ≥ 4 letters (kõrgharidus → haridus).
  Result: about 880 lemmas.
- **Passive knowledge (outline, not speech):** lesson words of the learner's sheets that were opened in a lesson or done
  at home (`worksheetAssignments` + `lessonWords`) and the learner's „Minu sõnad” (`studentWords`), minus the words he
  already said. Shown as a dashed arc outside the sector and as dashed chips in the sector panel.
- **„Wanted to say, could not”:** from the intent bank (`docs/INTENT_BANK.md`): the kept records of the learner, shown as
  red triangles on the sector's outer band and listed in its panel. Sector = nouns and verbs of the teacher's answer
  (weight 2) and of the model sentence (weight 1); no topic word → counted in the centre as „teemata”. In the mockup 36
  of 46 records got a sector.

## 3. Measures

Per word: number of lessons where it was said (not unsure), date of the last one, days since then.

Per cell (sector × ring), shown as the blue tone:

    weight(word)  = (0.5 + 0.5 · min(lessons, 3) / 3) · (1 if said ≤ 30 days ago else 0.6)
    saturation    = Σ weight / max(10 for A2 or 5 above, 0.45 · lexicon words of the cell), capped at 1

Dots inside the cell: one per word, size = 1 / 2–3 / 4+ lessons, filled = said in the last 30 days, hollow = older.

**Active word** (owner 2026-12-18): a lemma the learner said on his own (not read, not repeated, not unsure) in at
least **2 different lessons**. It becomes active on the date of its 2nd lesson. Active words are framed in the panel
and counted per sector; growth is measured in active words.

**Time windows** (owner 2026-12-18, „see the vocabulary grow”): every stored word carries its lesson dates `d`, so any
window is computed on the screen: **viimased 4 nädalat** (today − 27 … today), **eelmised 4 nädalat** (today − 55 …
today − 28) and **kogu aeg**. In a window a word counts only with a lesson inside it (n = its lessons inside, last =
its last date inside); it is active when it has ≥ 2 lessons up to the window's end; it **grew** in the window when its
2nd lesson falls inside. The growth line names the sectors: „+12 aktiivset sõna: Töö ja ühiskond +5, Reisimine +3 …”.
Intents are filtered by their date. The stored weekly series `weeks` (ISO week → words said that week by sector ×
ring, new active words overall and by sector) draws the bars „uued aktiivsed sõnad nädalas”.

Sector state: **puutumata** (no word, hatched), **õhuke** (< 5 words, or none in the last 30 days), else normal.
**Next sector** = the sector with the lowest sum of weights.

## 4. Mockup on real data (15.10–17.12.2026)

Three learners with ≥ 15 analysed lessons each, codes only: **S-A2** (card level A2, course A2→B1), **S-B1** (B1→B2),
**S-B1+** (B1→B2 with the richest speech). There was **no learner with card level B2** and ≥ 5 analysed lessons, so the
third learner is the strongest B1 speaker.

Classification coverage (distinct lemmas said, unsure excluded):

| | lemmas | with a level | with a sector | nouns with a sector | unsure-only lemmas |
|---|---|---|---|---|---|
| S-A2 | 490 | 93 % | 31 % | 56 % | 51 |
| S-B1 | 737 | 95 % | 29 % | 51 % | 141 |
| S-B1+ | 898 | 93 % | 30 % | 48 % | 225 |

About two thirds of the lemmas without a sector are general words by design (verbs, adverbs, abstract nouns). In a
random sample of 50 nouns without a sector per learner, roughly 12–20 % were real topic words the lexicon lacks
(tants, marsruut, laager, spaa) and about 10 % recogniser garbage or odd forms.

What the wheels show (no sector is fully untouched for these three):

- S-A2 — speech lives in daily life, school/language and places; **Mina ja isikuandmed (2 words)**, home, food,
  shopping, services and work are thin; sectored words are 85 % A2.
- S-B1 — strongest in daily life, school, work, services; **food (6), weather/nature (8), leisure (9)** are thin;
  almost no B2 topic words (6).
- S-B1+ — wide (travel 29, school 36, money 24) but **food (4), personal data (6), weather (10), health (11)** are thin;
  B1 share is the highest (50 of 272 sectored words).

## 5. Limits

- **ASR at A1/A2:** the audit (docs/ASR_ACCURACY_AUDIT_2026-12.md) found 35–57 % of words change when the same A1/A2
  audio is recognised again; only ~20 % of doubtful words carry `unsure`. For A1/A2 the mockup warns and treats words
  said in one lesson only (small dots) as unconfirmed. Fluent B1 speech is mostly reliable (~9 %).
- **Only lesson speech:** a topic the learner speaks about outside the lessons is invisible; a lesson where the
  teacher chose the topic fills that sector. The wheel shows exposure in lessons, not knowledge.
- **Lexicon is hand-made and thin above B1:** few B2/C1 cells have lexicon words, so their saturation is unstable; the
  seed lists are an author's choice. The course lesson words were drafted by an AI agent and are not teacher-reviewed.
- **One sector per lemma:** polysemous or cross-topic words (pank, puhkus, kolleeg) go to the sector with most votes.
- **Level = word list level, not the learner's level:** a B1 word in a sector means the word is listed at B1 in etLex.
- **Read-aloud filter is heuristic** (profile v2 thresholds); some read sentences may remain.

## 6. How to build it in (after the owner's OK)

1. **Data:** compute per learner, offline on the Mac after the lesson analysis (as `profile.py`): one small document
   per learner and subject, e.g. `learnerVocabWheel/{studentId}` with `{ words: [{ lemma, sector, level, lessons,
   last }], passive: {sector: count}, coverage, updatedAt }`. No sentences, only lemmas and counts. Rules: staff only
   (admin + the card's teachers), never the student or parent (families see only what we open). The lexicon
   (`sectors` + seed + rules) lives in the repository as data with tests, like `didactics/`.
2. **„Profiil”:** a new skill page „Sõnavara” (or a block on the speaking page): the wheel, sector click → words said /
   said long ago / known only passively / unsure. Teacher and admin.
3. **„Õpilane 30 sekundiga”:** one line — „Õhuke teema: Söök ja jook (4 sõna, viimati 23.10)” — and the next sector.
4. **Lesson plan:** the next sector is offered as a speaking task in the next lesson (a sheet of that Harno topic from
   the learner's course, or a short role play), with the learner's passive words of that sector as the word bank.
5. **Harjuta:** Harjuta repeats **only what was already taught**. It gets the passive words of a sector only after a
   lesson of that topic was held; it never introduces a new sector ahead of the lessons.
6. **Visibility:** staff only, like the speech profile. Showing it to learners or parents needs a separate owner decision.

Before building: measure the lexicon on more learners, add the missing topic words found in the samples, and for A1/A2
wait for the ASR fixes (docs/ASR_ACCURACY_AUDIT_2026-12.md, items 2–3).

## 7. Version 1 (agent/vocab-wheel)

**Data on the Mac** (`tools/lesson-transcriber/`):

- `vocab-lexicon-build.py` → `vocabLexicon.json` (lemma → sector, general words, seeded words; ~850 lemmas). Run again
  after editing the seed or when the course lesson words change.
- `vocab_wheel.py` (EstNLTK venv, imports `profile.py`): stdin = lessons (learner lines with `unsure` forms + worksheet
  texts), passive lemmas, intents → stdout `{wheel}`. Tests: `test_vocab_wheel.py` (fictional).
- `vocab-wheel.js`: reads production (analysed Estonian lessons with profile v2 of the last 90 days, ≥ 3 per learner;
  sources via `lessonSources.js`; `studentWords`; lesson words of opened / done sheets; `INTENT_BANK=<path>`
  optional) and, only with `--write`, sets `learnerVocabWheel/{studentId}`. Dry run by default (counts only). One range
  query on `startedAt`, no new index. Tests: `vocabWheel.test.js` (in `npm test`).

**Document** `learnerVocabWheel/{studentId}` (version 3; `d` holds one date per lesson): `{ studentId, subject, version, engine, lexicon, from, to,
lessons, today, words: [{ w, s, l, n, last, d: [lesson dates] }] (≤ 600 sectored lemmas), weeks: [{ week, start,
said, cells: {sector: {ring: count}}, newActive, newBySector }], general (count), unsure: [{ w, s }] (≤ 80), passive:
[{ w, s, src: leht|harjuta }] (≤ 300), intents: [{ s, ru, et, date, conf, cefr }] (≤ 60), coverage, updatedAt }`. No
names, no sentences of the learner. Written only by the Admin SDK.

**Rules:** `match /learnerVocabWheel/{studentId} { allow read: if staffCanAccessStudent(studentId); }` — admin and the
card's teachers; no client writes; the learner and the family never read it.

**CRM:**

- `services/firebase/learnerVocabWheel.js` (`get`, any error → null), `features/learner/useVocabWheel.js`.
- `features/learner/vocabWheel.js` (pure view model: sectors, rings, recent ≤ 30 days / old, states none / thin / ok,
  next sector = lowest weight, a confirmed intent counting −3, an unconfirmed one 0 (since 2026-12-18), `nextSectorLine`). Cell tone = Σ word weights / 10 (A2)
  or / 5 (B1–C1), capped at 1 (the mockup divided by the lexicon size of the cell; the document does not carry it).
- `features/learner/VocabWheelBlock.jsx` + `vocabWheel.css`: on „Profiil” (`KokkuvoteTab`, after „Eesmärgid”), the
  wheel, the next sector, the sector panel (said recently / long ago / passive / wanted to say / unsure only) and all
  sectors; narrow screens get short labels. Nothing shows when there is no document.
- Time switch „Viimased 4 nädalat / Eelmised 4 nädalat / Kogu aeg” (default „Kogu aeg”, then the growth line of the
  last 4 weeks is shown), the growth line, the weekly bars and the active counts (`windowRange`, `activeSince`,
  `growthLine` in `vocabWheel.js`). A version-1 document without dates shows only „Kogu aeg”.
- „Enne tundi” (the 30-second card before a lesson) gets one line: „Õhuke teema: <sector> — …”.
- Lab: `/kokkuvote-lab.html` shows the block on a fictional wheel (`src/test/kokkuvoteLab/vocabWheelFixture.js`).

**Check on one learner** (the owner compares with what he remembers): `tools/lesson-transcriber/vocab-wheel-export.js
--student <id> --from YYYY-MM-DD [--to …]` reads production only and writes ONE local Markdown file outside the
repository (`~/KeeleSeppTranscriber/vocab-wheel-export/`): the lessons (date + recording id), per sector every word
with its level, „aktiivne alates”, each place it was said (date ▶ minute:second in the recording, „ebakindel” marked)
and the first sentence, the general words, and the intents with date ▶ time, recording, sector, meaning and the
Estonian answer. With `INTENT_BANK=<path>` the intents are included. The file holds the learner's sentences: keep it
local, do not commit it.

**Astra review 2026-12-18 (P0 fixes, document version 3).** The review (local, not in the repository:
`Documents/Codex/2026-12-14/new-chat/vocab-wheel/ASTRA_REVIEW.md`) was checked against the code; fixed:

- `d` = one date per lesson (`lesson_dates`), so two lessons on one day are two lessons; „active” counts lessons.
- Python `weeks`: each word once a week, `newActive` = topic words only (the same base as the growth line).
- Screen bars are computed from the same words as the growth line (one bar per calendar week of the counted span,
  zeros too, the first bar starts at the window start) — `doc.weeks` stays stored but the screen does not use it.
- Recency (≤ 30 days, weight 0.6) is measured from the window's end, so „Eelmised 4 nädalat” is not darker by design.
- Warm-up: growth counts only after the first 28 days of the stored series (`WARMUP_DAYS`); before that every word he
  already knew turns „new” on its 2nd lesson. The line then reads „Kasvu veel ei näita …” or „(alates DD.MM)”.
- Names: growth = „uut korduvat teemasõna” (first said in a 2nd lesson — not „learned”); passive → „Õppematerjalides
  kohatud” (an opened sheet or a Harjuta card does not prove knowledge; all time, not per window); the centre shows the
  active topic words of the window instead of the general-word count; word levels and coverage moved under
  „Täpsemalt”; intents read „Kontrolli: tahtis öelda, ei leidnud sõna?” (a guess until a teacher confirms) and weigh 0
  in the next-sector choice since 2026-12-18 (3 once confirmed) — see §8.
- Not done (P1): topic lexicon and fixed phrases (kokku leppima, aru saama), Harno tasks with a teacher's result, one
  intent badge per sector on phones, productive / receptive intents.

**Order to go live** (memory „deploy before release”): rules deploy (`firebase deploy --only firestore:rules`, compiled
size checked in the probe project first) → line in `docs/DEPLOY_LEDGER.md` → first run `node vocab-wheel.js` (dry run,
then `--write`) → merge and release. Then a nightly run after the transcriber (to be added to the Mac schedule).

## 8. Version 2 — the teacher's loop (Astra review, owner „Делай как Астра сказал”, 2026-12-18)

**Main screen** (`VocabWheelBlock.jsx`): the period and amount of speech (lessons, own sentences), the time switch and
growth line, two recommendations („Kinnista” = the topic with the most confirmed difficulties, else the thinnest topic
by the words, „Uuri” = a diagnostic
talk on the thinnest other topic, `recommendations` in `vocabWheelCare.js`), a ready Harno-style speaking task for the
first one with the teacher's mark, „Raskused” (the 3 newest open difficulties) and the wheel with the topic panel
(said recently / long ago, the topic's difficulties, the topic's task). Under „Täpsemalt”: weekly bars, words met in
materials, word levels, all topics. Admin only: coverage %, general words, unsure tokens, scores. Phones: one red
badge with the count per topic instead of triangles.

**Difficulties** (intents from the bank): a guess until the teacher answers. „Õige” (with the full sentence),
„Muuda” (the teacher's sentence) or „Pole vaja”; „Tahtis öelda / Ei saanud aru” sets the skill (rääkimine /
kuulamine). Stored as a `learnerObservations` record, `ruleId: 'vw-i:<intent id>'`, `said: ''`, `correct` = the
sentence, `context` = „Tahtis öelda: <meaning> (date)”, `source: 'recording'`. Confirmed = a goal (`goal: true`): it shows
in „Eesmärgid” and is checked and mastered there as usual; „Pole vaja” = `goal: false`, hidden from the goals block
(`goalsView`) and from the wheel. State (`intentState`): check (weight 0, only „Raskused — kinnita …”) → confirmed (3) → closed (0) only when the
goal is mastered by the teacher's later checks in „Eesmärgid”. A topic word of the sentence that he later says himself
(not said before the intent) is only a hint („Ütles hiljem ise …”), never a close (Astra review 2). „Õige” after
„Muuda” keeps the teacher's sentence. The ready task of „Kinnista” is built on the difficulty itself (`needTask`: a
role play in which he must say that sentence, or for „Ei saanud aru” a check of understanding); the topic's Harno task
stays in the topic panel. Recommendations count „ei leidnud sõna” and „ei saanud aru” apart (the bank itself does not
say which one — the teacher chooses). Phones: the count badge sits inside the sector, clear of the labels.

**Harno tasks** (`HARNO_TASKS`, one per topic, B1, oral formats: phone call, role play, questions, agreement,
interview): the teacher marks „Sai hakkama / Abiga / Ei saanud”; one `learnerObservations` record per topic,
`ruleId: 'vw-t:<SECTOR>'`, `goal: false`, each mark a check (`checkPatch`, one per day). Hidden from the goals block.

**No rules change**: both fit the existing `learnerObservations` validation (staff of the card only).

**Data job (document version 4)**: fixed phrases are counted as one word when the particle and the verb are in the same
own sentence (`PHRASES` in `vocab-lexicon-build.py`: kokku leppima, aru saama, ühendust võtma, hakkama saama, osa
võtma …, each with a topic and level); `SEED_UPPER` adds B2/C1 topic words (lexicon ~1000 lemmas); intents carry a
stable `id`, `et` = the teacher's answer when it is a sentence (≥ 3 words), else the model sentence, and `word` = the
teacher's short answer. The CRM needs `id` to confirm an intent: the next `--write` run fills it.

Still open: productive vs receptive from the bank itself (the teacher sets it), validation of the topic lexicon on a
learner sample, a confirm step in the live classroom.

## 9. Öine värskendus (18.12.2026)

Ratas arvutatakse iga päev automaatselt pärast transkribeerija öist akent.

- launchd-töö `ee.keelesepp.vocabwheel` (`~/Library/LaunchAgents/ee.keelesepp.vocabwheel.plist`), iga päev kell **07:20**.
- Skript `~/KeeleSeppTranscriber/vocab-wheel-nightly.sh`: värskendab eraldi worktree `/Users/pavel/kp-vocab-nightly` → `origin/main` (detached), käivitab sealt `tools/lesson-transcriber/vocab-wheel.js --write`. Kirjutab ainult `learnerVocabWheel/{studentId}`.
- Kavatsuste pank: `~/KeeleSeppTranscriber/intent-bank.json` (mitte `~/Documents` — launchd-protsess küsiks seal macOS-i juurdepääsuluba ja jääks seisma). Alates 18.12.2026 täiendab skript enne ratast panka samast worktree'st: `intent-bank-extract.js --bank $INTENT_BANK --days 14 --write` (ainult lisab uute tundide kirjeid, varukoopia enne kirjutamist, gemma4 → `et_model`; vt `docs/INTENT_BANK.md` „Öine täiendus”). Selle viga ratast ei peata (`|| echo`).
- Logi: `~/KeeleSeppTranscriber/vocab-wheel.log`. Esimene käivitus 18.12.2026 07:31: kirjutatud 25 ratast.
- Peatamine: `launchctl bootout gui/$(id -u)/ee.keelesepp.vocabwheel`.

## 10. Astra quick fix (2026-12-18, `agent/astra-quickfix-1218`)

- **Guesses do not choose the topic.** Astra: four unconfirmed guesses in one topic (4 × 1) outweighed one confirmed
  need in another (3). Now `stateWeight` / `intentWeight` = 3 for a confirmed intent and 0 for everything else, so
  „Kinnista”, its ready task and the next topic (`vocabWheelView.next`, `nextSectorLine`) are chosen first among
  confirmed needs and then by the words. A guess shows only in „Raskused — kinnita või jäta kõrvale” (Kontrolli) and in
  the topic panel; the wheel's red triangles stay (open, not filled).
- **Window sizes on the growth line.** `vocab_wheel.py` writes `lessonDates` (one date per lesson, sorted; no new
  version number — older documents simply lack it). `vocabWheelView` adds `growDays` (calendar days of the counted span
  after the warm-up) and `growLessons` (lessons in it, `null` without `lessonDates`). Under the growth line:
  „Arvestatud: viimased 4 näd. N tundi, D päeva · eelmised 4 näd. … ” (`spansLine`; „soojendus” while a window is
  still in the warm-up). Growth of two windows is comparable only when these are similar.
