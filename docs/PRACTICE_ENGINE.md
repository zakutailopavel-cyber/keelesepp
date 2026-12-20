# Practice engine — sentence constructions and grammar (phase 2)

Owner goal 2026-11-09: a Duolingo-like learning area in the student cabinet for words, sentence constructions and
grammar. Phase 1 = SRS word cards (`features/vocabulary/`), **phase 2 = this engine**, phase 3 = path, streak, XP, pet
and stored results. Code: `crm-v2/src/features/practice/` (engine in `engine/`, pure; components next to it).

## Item types (`engine/items.js`)

| type | Estonian label | how it is answered | source blocks |
|---|---|---|---|
| `build` | Pane lause kokku | word tiles in order; every order the source lists is right | `wordorder` |
| `transform` | Ütle teisiti / Paranda viga | typed, or tiles in the first half of a lesson | `transformation`, `errorfix` |
| `form` | Vali õige vorm | course options (cloze / bank / choice) or typed, base form shown | `gaps` with `(base)`, `formtext`, `wordforms`, `cloze` with forms of one word, grammar `choice` |
| `connector` | Vali sidesõna | options or typed | gaps / cloze / choice whose answer is a linking word |
| `listen` | Kuula ja pane kokku | a `build` item heard: the stored Neurokõne file of the sentence, else speechSynthesis et-EE; slow replay (0.75×) | made by the lesson builder when `canListen` allows that item (a stored file — `vocabulary/wordAudio.js`, docs/VOCABULARY_SRS.md „Sõnade heli” — or a browser Estonian voice), otherwise skipped |
| `picture` | Mis on pildil? | a word picture: 4 words (options), or typed on a harder step | made by the lesson builder from word pictures (`engine/pictures.js`) |
| `hear` | Kuula ja vali pilt | the word plays (stored Neurokõne file only), pick its picture of 4 | as `picture`, only when `canListen(item)` allows it |

### Picture items (`engine/pictures.js`, 2026-11-25)

- Pictures = the A2 word art (`worksheet-generator/art/words/a2.js`); a picture drawn under two words (`SAME_PICTURE`,
  same as `art/wordStrips.js`) keeps one word. Wrong options: other pictures of the same topic (the art's lesson group
  = one A2 module) first. Nothing is drawn or invented.
- Look-alikes (`CONFUSABLE`, checked by eye on all 156 pictures): groups such as köha / nohu (two tissue boxes),
  odav / kallis / hind (price tags), the calendar pictures, the „girl at a desk” verbs. Two pictures of one group never
  stand in one item (`looksAlike`); a redrawn picture leaves its group.
- Source (`pictureWordsFor`): the learner's own words that have a picture (meaning = his translation, `wordId` so the
  answer moves the card) and the picture words of his current module's lessons (meaning from `vocabulary/lessonWords`).
- `buildLesson({ pictures })`: up to `PICTURE_MAX` = 3 of the lesson's places: pick → hear (if the word has a recording)
  → typed; easiest first. No pictures → the lesson is exactly as before. `loadStudentPractice` asks for 2 more places
  when there are pictures, and makes a picture-only lesson from his words when no course lesson loads.
- Course sentence items get `scene` (the lesson's textbook scene, `art/textbookArt.js visualsFor`) shown above them;
  hidden on screens lower than 700 px.
- After a picture item the feedback shows the picture, the word, its meaning and a play button (plays once by itself).

`checkItem(item, response)` → `{ verdict: 'correct' | 'almost' | 'wrong', expected, letters }`.

### Answer checking (`engine/compare.js`)

- correct: same words ignoring case, punctuation, quotes, dashes, extra spaces;
- almost: the same once õ/ä/ö/ü/š/ž are read as o/a/o/u/s/z → hint „Kontrolli täpitähti” (+ ru/en) and the letters,
  **not** counted as correct, not retried;
- wrong: anything else — no typo tolerance, because one letter is often the grammar (koolis / kooli);
- tiles: compared with each valid order (`ordersOf`: the source's alternatives that use exactly the same tiles).

## Content (`engine/extract.js`) — nothing invented

`extractCourseItems(course, MODULES)` reads the course files (`worksheet-generator/admin/course/<a2|b1|b2|c1>/module*.js`,
the same blocks as the worksheets) and keeps only items whose answer is the course key:

- skipped: open tasks („Näidisvastus on üks võimalus”, „oma sõnadega”), style rewrites (selgemaks, täpsemaks, registris…),
  transformations that keep < 50 % of the sentence's words (a rewrite, not a grammar change), vocabulary gaps without a
  form cue, cloze gaps whose options are different words (reading), options without one right option, answers > 30 words;
- wrong options are only the course's own (cloze options, the task's word bank, choice options) — never generated;
- level: course a2 → A2, b1 → B1, b2 → B2, c1 → C1; stage, module, lesson, phase (Avasta/Harjuta/Kasuta) kept;
- grammar point (`engine/grammar.js`, ids = `grammarPlan.js` ids): from the item's own key explanation, the task's title
  and instruction, then the preceding „Märka” rule, then the course plan of the lesson; base-form gaps with no named
  point get `forms`; linking-word answers get `connectors`; error fixes that only move words get `word-order`;
- feedback line: the item's line in the teacher's key (`B.why`), else the lesson's „Märka” rule title, else the hint
  sentence of the instruction. Russian / English: the course has no translated rule lines, so only the grammar term and
  the UI strings are shown in the learner's language (gap — see below).

The patterns generator (`worksheet-generator/patterns`) is **not** used: its sentences are combined by rule.

### Coverage (`engine/coverage.js`, main 394df9f, 2026-11-09)

| level | items | distinct sentences | build | transform | form | connector | with explanation | no grammar tag |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A2 | 2488 | 2360 | 301 | 819 | 1354 | 14 | 389 | 794 |
| B1 | 2312 | 2245 | 206 | 1022 | 1030 | 54 | 848 | 466 |
| B2 | 2317 | 2245 | 181 | 1030 | 1039 | 67 | 304 | 563 |
| C1 | 2859 | 2486 | 362 | 595 | 1828 | 74 | 432 | 597 |

Plan points with fewer than 16 items (gaps — fill in the course, not here):

- A2: enneminevik 0, nud-/tud-kesksõna 0, des-vorm 0 (the plan itself lists no lessons), omadussõna ühildumine 13;
- B1: täisminevik 10, omadussõnaliited -line/-kas/-lik/-tu/eba- 5, möönev kõneviis (olgu) 10;
- B2: ma- ja da-infinitiiv 0 (lesson b1b2-017's tasks name other points);
- C1: kirjavahemärgid 12, nuks-vorm 0.
- Connector items are few at A2 (14): most A2 linking practice is in transformations („Ühenda … sest”).
- No item has a Russian / English rule line; untagged items (mostly „Paranda viga” without a named point) still serve
  module lessons but not a grammar-focus lesson.

The staff page shows these numbers live per course.

### Only what was held (owner 2026-12-01)

Harjuta never goes ahead of the main course: it repeats only words and grammar of lessons already held with the
teacher, mostly grammar. `studentPractice.js` `coveredPool(items, lessons)` keeps the course's lessons up to the
furthest held lesson (calendar `topicLessonId`, status Toimunud), in course order, plus held supplement lessons; with no
held course lesson the course gives nothing and the step is his own sentences and word pictures only.

### Grammar topics, „Minu vead”, Kontrolltöö (owner 2026-12-01)

`practice/grammarStats.js` (pure) + `users/{uid}.practice.grammar` (presence.saveGrammar): per grammar point
`{ right, asked, lastAt, recent[≤20], ok?, test? }`, wrong sentences `[{ id, at }] ≤ 30`, seen sentences `[{ id, at }]`
of the last 7 days, the last lesson's types. Topics = grammar points of `coveredPool` in course order (≥ 5 distinct
sentences, `forms` excluded); the first not learned is current, later ones locked until the one before has a
Kontrolltöö ≥ 80 % (`ok`). Daily lesson: `grammarFocus` = current topic, spaced = learned topics (weak first via
`studentHistory.wrong`), locked topics out (`openItems`; 'word-order' rides along and locks nothing on its own), seen
sentences out (`studentHistory.recent`) while the lesson can still be full, `lastTypes` last. Topic practice 8, Kontrolltöö
10 (not seen for 7 days; never the last training day; `PracticeLesson test` = no hints, no retry). „Reegel lühidalt” =
the item's `rule` (the „Märka” card before it, extract.js) only when it names the point, else a key line naming it.
UI: students/GrammarPanel.jsx, GrammarRun.jsx; lab `tasks-lab.html?view=harjuta&grammatika=1[&teema=<id>]`.

## Lesson (`engine/lesson.js`)

`buildLesson({ pool, level, moduleId, grammarFocus, studentHistory, size = 10, canListen, seed })` →
`{ items, types, focusCount, spacedCount, short }`:

- 8–12 items (`size` clamped); ~70 % focus (module and/or grammar point; a point the module barely has is taken from
  the level up to that module), ~30 % spaced: other grammar from earlier modules, the learner's weak points first
  (`studentHistory.wrong = { grammarId: n }`), `studentHistory.recent` sentence keys are left out;
- 2–3 types (the focus's most frequent), never three of one type in a row;
- easy → hard (`difficultyOf`: type and input, length, phase, error fix); transformations alternate tiles (easier) and
  typed; up to two builds become listening when `canListen` (boolean or `(item) => boolean`) allows them;
- one sentence once per lesson (`sentenceKey`); tiles shown mixed (`item.shown`); deterministic for a seed.

## Session (`engine/session.js`) and events

`createSession` → `submitAnswer` → `advance` → `summaryOf`. A wrong first answer comes back once after the last item
(„Kordame vigu”). Summary: `{ kind: 'grammar'|'sentences', total, correct (first try), almost, wrong, retried, fixed,
grammarPoints, missed, minutes }`.

`features/practice/events.js`: `announcePractice({ kind, items, correct, minutes, grammarPoints })` (window event
`ks-practice-done`) and `onPractice(fn)`; the lesson announces once at its end. Nothing is stored (phase 3).

## Vea ring — kinnitatud viga → harjutus → kordus → tõend (2026-12-21, `engine/errorLoop.js`)

Õpetaja **kinnitab** vea (live-kõne kaardis / Abilises „✓ Vigade hulka”, või „Tunni analüüs” → „Harjutusse lähevad”
reas „＋ Vea ringi”) → `practiceErrors/{id}` → õpilase Harjutuses (ainult tema enda lause tunnist — mitte kunagi ette,
owner 2026-12-01) kolm kaarti ühe võtmega:

1. **vali** — tema lause („Tunnis ütlesid nii: Ma lähen poes”) → õige vorm 3 valikust (sama `ownSentences.js` valik;
   mitmesõnaline viga → klotsid / kirjutamine);
2. **ütle valjusti** (`type: 'say'`, `SayAloud.jsx`) — kuulab õige lause, salvestab ≤ 20 s; brauser EI hinda. Fail →
   Storage `homework/{studentId}/vearing_<key>_<ms>.<ext>` (olemasolev õpilase kausta reegel), tee →
   `users/{uid}.practice.own[key].voice`. Mac'i ASR-kontrolli selle jaoks veel pole: „Profiil” näitab „salvestus ·
   õpetaja/Mac kontrollib” ja õpetaja kuulab. „Ei saa praegu rääkida” = `skipped`, ei muuda graafikut;
3. **uus lause** — sama sõnavorm teises lauses: läbitud kursusetundide lause (`coveredPool`) või tema teine parandatud
   tunnilause, ≤ 14 sõna, kus on täpselt sama õige vorm. Midagi ei leiutata — lauset ei leitud → komplektis 2 kaarti.

**Graafik** = olemasolev `ownSchedule.js` (teist ajastajat pole): esimene kord `visibleFrom` (järgmine hommik 08:00
talveaeg, +1 p), õige → +7 p, õige → +21 p, õige 21. päeval → `done` (step 3). Komplekt liigub üks kord harjutuse kohta;
1. või 3. kaardi vale vastus → homme uuesti (step 0). Päevas kuni `LOOP_MAX` = 2 komplekti.

**Tõend (ainult töötajad):** „Profiil” → Rääkimine → „Vea ring”: `loopStatus()` — *Ootab harjutamist*, *Harjutab
· n/3 kordust* (+ järgmine kuupäev), **Parandatud ✓** (21. päeva kordus õige JA ükski hilisem analüüsitud tund ei sisalda
sama viga), **Kordub** (hilisem tund: sama vale sõna → sama õige sõna; kaalub üle harjutuse tulemuse). Õpilane näeb ainult
oma kaarte; vanem ei näe midagi (reegel loeb `userRole != 'parent'`).

**Andmed / reeglid:** `practiceErrors/{id}` { studentId, teacherUid, said ≤ 300, corrected ≤ 300, span { said, corrected
}, kind?, rule?, date, visibleFrom, invitationId?, recordingId?, createdAt } — loob/kustutab kaardi õpetaja või admin,
loeb õpilase enda konto; uuendada ei saa. Live: id `v` + 19 juhusliku märki; „Tunni analüüs”: `a<lause key>` (teine
vajutus leiab olemasoleva). Test: `functions/practice-errors-emulator.integration.js`.

Lab (ainult dev): `crm-v2/vea-ring-lab.html` (kolm kaarti) ja `?vaade=profiil` (töötaja vaade).

## Components

- `PracticeLesson.jsx` — progress bar, prompt, answer, feedback panel (green / amber / red, rule line, grammar term
  in Estonian + learner's language), retry round, result ring; Enter checks / goes on, 1–9 picks an option, focus moves
  to „Edasi”.
- `SentenceBuilder.jsx` — tiles are buttons: a tap puts a bank tile at the end / takes a sentence tile back, Backspace
  takes the last back. Drag and drop (`@dnd-kit/core` + `@dnd-kit/sortable`, MIT, only in the lazy practice chunk):
  bank → a place in the sentence (before / after the tile it is dropped on, `tileDrop.js dropsAfter`), reorder within
  the sentence, sentence → bank. Mouse starts after 6 px, touch after a 180 ms press (8 px tolerance) so the page still
  scrolls; keyboard: Space lifts a sentence tile, arrows move, Space / Enter drops, Escape cancels (Enter alone stays the
  tap); Estonian screen-reader instructions and announcements; reduced motion → no drop / sorting animation. Drop rules
  are pure in `tileDrop.js`. The answer is still the tile indexes in sentence order, checked by `checkItem`.
- `AnswerInputs.jsx` (`OptionChoice`,
  `TypedAnswer` with õ ä ö ü š ž buttons), `PracticeItem.jsx` (prompt, gap sentence, listen button).
- `practice.css` — app tokens only (dark-theme tokens with light fallbacks), 44 px+ targets, reduced motion.
- `PracticePreviewPage.jsx` — „Harjutuste eelvaade” (select „Pildiülesanded”: module words / all A2 pictures / none), staff route `/library/harjutused` (`routes.jsx`: one lazy import +
  one route): course, module, grammar point, size, learner language; coverage panel. Loads one course on demand
  (`courseLoaders.js`). No menu link yet.

## Next steps

1. Done (agent/student-tana): the lesson is step „Laused ja grammatika” of the student's „Täna” (`studentPractice.js`,
   own sentences `engine/ownSentences.js`, XP / streak `progress.js`, docs/LEARNER_PROFILE.md). Done (agent/harjuta-grammar):
   per-item results stored and passed as `studentHistory`. Next: the „Miks?” rule card (`PracticeLesson ruleCard`).
2. For students, precompute the items per course into a JSON file at build time instead of loading course modules.
3. Course content: Russian/English rule lines (`explain.ru`) and more items for the gaps above.
