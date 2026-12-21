# Generator lexicon — Estonian word forms without AI

Status: steps 1–3 of the rule-based generator (owner decision 2026-10-04: "нормальный генератор без ИИ" instead of
writing every lesson by hand). Steps 2–5 are listed at the end.

## Why

Hand-written Content Packs (A2-001…A2-015) cannot scale to 100 lessons: every sentence is written per lesson.
A generator that combines words needs **real inflected forms** (kool → koolis, kooli, koolist; õde → õe; laps → last).
Gluing lemmas together produces wrong Estonian, so the generator must know the forms, not guess them.

## What is in the repository

| File | Role |
|---|---|
| `crm-v2/src/features/worksheet-generator/lexicon/source.json` | Hand-curated list: lemma, part of speech (`noun`, `name`, `adj`, `verb`), Russian translation, semantic tags (`family`, `food`, `place`, `town`, `profession`, …), `locative` (`in` = koolis/kooli/koolist, `ad` = turul/turule/turult), and decisions for ambiguous words (`gen`, `variants`, `missing`). |
| `tools/lexicon/build_forms.py` | Offline build with Vabamorf (EstNLTK 1.7.5, licence GPL-2.0 OR Apache-2.0). Writes `forms.json`. |
| `crm-v2/src/features/worksheet-generator/lexicon/forms.json` | Generated: every word with its forms (14 singular cases, short illative, plural cases; 23 verb forms). Committed; the CRM only reads it. |
| `crm-v2/src/features/worksheet-generator/lexicon/index.js` | `inflect(lemma, code)`, `formVariants`, `placeForms` (kus/kuhu/kust), `lexemesWithTags`, `sameWordDistractors`. |

No API or network at runtime: Vabamorf runs once on a developer machine, the result is a JSON file.

## Build rules (the script stops instead of guessing)

- A nominal needs one genitive. When Vabamorf returns several (kool → koola / kooli; Toomas → Tooma / Toomase), the
  source entry must give `gen`; it is then the stem hint for every form. Resolved this way: juht, kool, kapp, kott,
  müts, kurk (cucumber), kook, sool, silm, Toomas, väike.
- Forms with legitimate variants keep all of them, preferred first (kool pl p: koole, koolisid).
- `variants` pins the correct reading where the first Vabamorf variant is non-standard or the wrong meaning:
  minema (läheme, lähete, lähevad — not lähvad), pidama „must” (pidi, pidin — not pidas), jooksma (joosta),
  tee „tea” (pl p teesid — teid is „roads”).
- Proper names (people, cities, countries) are singular only.
- `--check` fails when `forms.json` does not match `source.json`.

```
python3 -m venv .venv && .venv/bin/pip install estnltk==1.7.5
.venv/bin/python tools/lexicon/build_forms.py          # rebuild after editing source.json
.venv/bin/python tools/lexicon/build_forms.py --check  # verify
```

## Coverage (version 1)

314 words for A2 modules 1–6: family and people (21), professions (15), places in town and home (39, each with
`locative`), home objects, things and clothes (32), food and drink (40), time (11), transport (9), body and health (13),
cities and countries (13), first names (14), adjectives — qualities, character, colours (44), verbs (63).

`lexicon.test.js` checks every entry and 53 forms verified by hand (koolis, poodi, õe, last, vette, pähe, koju, tuppa,
Tartus, Narvast, Toomase, väikese, teesid; süüa, sõi, lähen, läheme, läks, pean, pidi, joosta, …).

## Step 2 — sentence patterns (done)

`worksheet-generator/patterns/grammarPatterns.js` defines grammar points and sentence frames with typed slots;
`patterns/engine.js` fills them from the lexicon (`generatePatternSentences`, `buildPatternSentence`,
`patternCoverage`). Each sentence carries `answer` (the exact form of the target slot) and `distractors` (other forms
of the same word from the pattern's `contrast` list). A combination is dropped — never guessed — when a form is
missing or fewer than two different wrong options exist (e.g. „Mari” cannot be a genitive target: Mari = Mari).

| Grammar point | Patterns | Valid sentences |
|---|---|---|
| `olema-present` (ma olen / elan / töötan …) | 3 | 159 |
| `genitive-possession` (minu venna kott, Toomase õde, Kelle …?) | 3 | 348 |
| `local-cases` (kus/kuhu/kust: koolis, kooli, koolist; turul, tööle, koju, Venemaalt) | 6 | 1 385 |
| `partitive-object` (söön putru, joob vett, ostan leiba ja piima, ei ole autot) | 4 | 661 |
| `adjective-agreement` (elab suures korteris, uut telefoni) | 3 | 646 |
| `numeral-partitive` (kaks last, kolm raamatut) | 2 | 54 |

Meaning restrictions live in the slots (whitelists): no „külla” (= visiting) as a destination, colours and sizes
only for clothes, bags and devices. Venemaa and Saksamaa take the outer local cases (Venemaal / Venemaale / Venemaalt).
`patterns.test.js`: 23 hand-checked sentences plus invariants for every generated sentence.

## Step 3 — lessons generated from patterns (done)

`patterns/profileFromPatterns.js` builds a complete generator profile from grammar points: focus, vocabulary (lexicon
lemmas with Russian), the point's three situations, 12 pattern sentences with `answer`/`distractors`, 4 error pairs
(target swapped for a same-word wrong form), one speaking and one writing prompt and the success criterion. Only the
prompts and criteria are hand-written — once per grammar point, not per lesson (`GRAMMAR_POINTS`).

`factory.js` `LESSON_GRAMMAR_POINTS` assigns grammar points to lessons where the patterns really teach the lesson focus;
precedence is hand-written pack → patterns → keyword suggestions. Ready from patterns: A2-016 Minu kodu, A2-017 sees
(`local-inner`: inner-case places only), A2-018 peal (`surface-local`: laual / lauale / laualt), A2-019, A2-020
Kontroll 4, A2-021 Kohad linnas, A2-026 Toit ja joogid, A2-027 Kui palju? Partitiiv.

Worksheet engine (`engine/content.js`): a sentence with `answer` gets its gap exactly there; the gap word bank shows
the right form among other forms of the same word („Vali sõna õige vorm”); context choice offers the same-word forms.
Fixed for all lessons: role cards no longer build „Koosta Poes plaan” (the situation stands alone: „Olukord: Poes.”),
and situation labels ending in „?” no longer get an extra full stop.

Bundle: the generator pages are lazy routes, so the lexicon loads only there (main bundle 257 kB gzip, below the
previous 300 kB; generator chunk 67 kB).

## Step 4 — more grammar points (done)

New points: `imperative` (mine, tule, võta, ära maga; minge), `modal-verbs` (pean + ma; võin/saan/oskan/tohin + da),
`infinitive-want` (tahan + da, hakkan + ma, proovin + da), `meeldima` (mulle meeldib ujuda, Kadrile meeldib apelsin),
`mul-on` (Toomasel on köha, mul valutab kõht, Maril on vaja ravimit), `past-simple` (läksin, käisin, sõitis,
käisime, ei läinud), `future-present` (homme olen kodus, järgmisel nädalal sõidab Mari Pärnusse), `comparison`
(soojem, parem, lühem — comparatives curated in `source.json` because they are irregular), plus `numeral-shop`.
Engine: a gap at the start of a sentence keeps the capital letter in the answer and options; „kuhu” uses the long
illative when the short one equals the base form (Tartusse, Pärnusse — not „Tartu”).
27 more lessons are generated from patterns; together with the hand-written packs **50 of 100 A2 lessons** are ready.

## Next steps

4. More grammar points (imperative, past tense, comparison, modal verbs, ma/da infinitive) and words, so the mapping
   can cover more of the 100 A2 lessons.
5. Teacher review screen: mark a generated sentence as bad so it is never used again.
Hand-written packs stay as the gold standard and take precedence.

## Key forms for word cards (2026-10-12)

`tools/lexicon/build_key_forms.py` writes `crm-v2/public/word-forms.json`: the three key forms of every EKI level lemma
(nouns/adjectives: nimetav, omastav, osastav; verbs: ma, da, 3rd person present) — 8661 words; the hand-checked
generator lexicon wins; ambiguous lemmas (319) are left out. The student's study session (`vocabulary/wordForms.js`)
shows them under the Estonian word; a word's own EKI line (saved with a double-click lookup) comes first.

## Vabamorf audit and course words (2026-11-09)

How the forms were checked and completed: Vabamorf C++ (github.com/Filosoft/vabamorf, commit `2d17173`, lexicon
`dct/binary/et.dct`) was cloned and built **outside the repository** on a Mac (`apps/cmdline/project/unix/Makefile`,
`make CC=clang++ FLAGS="-O2 -DNDEBUG -DUNIX -std=gnu++11 -pthread" HTTP_JSON_FLAGS= etsyn etana` — `-DUNIX` is needed on
macOS, the httplib/jsoncpp tools are not), and run offline without `-guess`: `etsyn` for synthesis (sg g, sg p, da, b),
`etana analyze` to check that a lemma is a base form. Vabamorf is LGPL: only its output is in the repository, no code,
binaries or lexicon files.

- Every `word-forms.json` entry (8661) was synthesised again: 8633 match, 19 ours is one of several Vabamorf forms,
  2 differ (iga, miski), 7 unknown to Vabamorf. 59 entries Vabamorf agrees with are probably wrong on the card
  (plural-only lemmas such as püksid → „püksi”; -nud/-tud adjectives such as väsinud → „väsinu”). Nothing was
  overwritten: all of it is in `docs/review/word-forms-vabamorf-2026-11-09.md` for the owner / teacher.
- Course words (`vocabulary/lessonWords/*.json`, noun/adj/verb, one word) without forms: 730. Added **623** where
  Vabamorf gives exactly one form and `etana` reads the lemma as a base form; the list is kept in
  `tools/lexicon/course-key-forms.json`, which `build_key_forms.py` merges back (never overriding) so a rebuild keeps
  them. Not added and listed in the review file: 35 ambiguous (päike → päikese/päikse), 14 unknown, 17 plural-only,
  30 participle adjectives, 3 not inflected, 8 not analysed as a base form.
- Generator lexicon (`lexicon/forms.json`, 314 words, 7088 forms): 7061 identical; 14 differ only where `source.json`
  pins `variants` (minema, pidama, jooksma, tee); 13 unknown (Daria, written regularly). Report only, no edits.

## Level checker data: base forms and multi-word verbs (2026-12-21)

For the constructor's „Sõnade tase” (`worksheet-studio/didactics/wordLevels.js`, `docs/WORKSHEET_STUDIO_V1.md`):

| File | Built by | What |
|---|---|---|
| `didactics/levelBase.<L>.json` | `build_level_forms.py base` | `{ lemmas, index }`: `index[k]` (base 36) is the etLex lemma of the k-th form of `levelForms.<L>.json`. A form made by two lemmas of the level keeps the first. All 320k forms have a base. |
| `didactics/phrasalVerbs.json` | `build_level_forms.py phrasal` | 300 multi-word units `[lemma, level, pos, src, et, ru, simpler]` + `verbs`: every Vabamorf form of their 109 verbs („saan”, „sain”, „saanud”, „pannakse” …). |
| `tools/lexicon/phrasal-curated.json` | edited by hand | Meanings (et + ru) and a simpler wording for the frequent units, and 20 units etLex lacks. |

**Sources.** 280 units are the multi-word lemmas of EKI etLex (CC BY, https://sonaveeb.ee/teacher-tools; 277 verbs + 3
nouns: A1 2, A2 22, B1 205, B2 51), with etLex's level — e.g. „aru saama” A1, „ära minema” A2, „välja nägema” A2,
„hakkama saama” B1, „läbi saama” B1, „kokku saama” B1. The 20 **curated** units (`src: "curated"`) are common ones etLex
does not list — „proovile panema” B1, „selgeks saama” B1, „pähe tulema” B1, „ette tulema” B1, „vahele jätma” B1,
„huvi tundma” B1, „läbi viima” B2, „pihta saama” B2, „kõrva taha panema” C1 … Their level is KeeleSepp's own judgement
(Claude, 2026-12-21: the level of the harder part, one step up when the meaning is idiomatic), not EKI's. All meanings
and simpler wordings are curated as well. etLex has no meanings and no synonyms; Ekilex (synonyms) needs the API key,
which stays server-side, so nothing from Ekilex is cached. Single-word synonyms come from the Estonian Wordnet (next
section).

```
.venv/bin/python tools/lexicon/build_level_forms.py base      # after build (same forms order)
.venv/bin/python tools/lexicon/build_level_forms.py phrasal   # after editing phrasal-curated.json
```

## Simpler synonyms from the Estonian Wordnet (2026-12-21)

For the constructor's „Asenda lihtsamaga” (`docs/WORKSHEET_STUDIO_V1.md` „Sõnade tase”). Owner approved the source
2026-12-21.

**Source.** Eesti Wordnet (Estonian Wordnet, EstWN) **2.7.0**, © University of Tartu, licence **CC BY-SA 4.0**. Used
through the database files the University of Tartu EstNLTK team publishes for its Wordnet API (the current official
release in machine-readable form; META-SHARE has only 2.4.0 behind a licence form): resource `estwordnet_2026-02-13`,
`https://s3.hpc.ut.ee/estnltk/estnltk_resources/wordnet_2026-02-13.zip`, md5 `677a7d89c2e9f6412d5fa5f487f97ff9`,
listed with licence „CC BY-SA 4.0” in `github.com/estnltk/estnltk_resources` `resources_index.json`; downloaded once
2026-12-21. Project page: https://cl.ut.ee/ressursid/teksaurus/. 149 045 entries, 92 492 synsets. The raw files are
**not** in the repository (`build_synonyms.py fetch` puts them in `~/.cache/keelesepp-estwn`, checks the md5).

| File | Built by | What |
|---|---|---|
| `didactics/synonyms/synonyms.json` | `build_synonyms.py build` | `rows: [lemma, level, pos, paradigm, synonyms]`. `synonyms` = row numbers of simpler synonyms („12”, „~” = near synonym, „^” = hypernym); `paradigm` = the lemma's Vabamorf forms in fixed slots (29 nominal / 46 verb, same codes as `build_level_forms.py`), each variant „<letters cut><suffix>” against the lemma, variants „/”, slots „,”. **CC BY-SA 4.0** (derived from EstWN). |
| `didactics/synonyms/LICENSE.md` | by hand | Licence, attribution, changes made. Covers only `synonyms.json`; the app code keeps its own licence. |
| `didactics/synonyms.js` | — | `loadSynonyms`, `prepareSynonyms`, `decodeParadigm`, `inflectLike`, `simplerSynonyms(item, data, policy, 3)`. |

**Rules of the build.** Words: every single-word etLex lemma A2–C1 (noun, adjective, verb, adverb). Candidates: the
single-word, lower-case members of its EstWN synsets (synonyms) and, for adjectives and adverbs, of the synsets linked
`similar` (near synonyms) — same part of speech, an **etLex level strictly lower** than the word's, and only where that
meaning is one of the synonym's first three EstWN senses (drops „võtma” #6 for „mõistma”). Order: synonyms before near
synonyms, the word's more common sense first, lower level first, the synonym's own sense number; at most 6 per word.
Hypernyms are off (`build --hypernyms` adds them, marked „^”; not shown as synonyms by default). The build is
deterministic (same md5 on a rebuild).

**Coverage** (words with ≥ 1 simpler synonym): A2 155 / 968 (16 %), B1 607 / 2 532 (24 %), **B2 1 690 / 5 015 (33,7 %)**,
**C1 468 / 742 (63,1 %)** — B2+C1 together 2 158 / 5 757 (37,5 %). 4 326 rows (2 920 words with synonyms), 869 kB,
≈ 92 kB gz. In the constructor a sheet's ceiling filters further (a B1 sheet shows only ≤ B1 synonyms).

**Examples.** hajameelne C1 → uimane B2, segane B1~, unine B1~, väsinud B1~ · hoolikas B2 → ettevaatlik A2, puhas A1 ·
soostuma C1 → leppima A2, nõustuma B1, aktsepteerima B2 · omandama B1 → õppima A1, saama A1 · vapustus B2 → šokk B1 ·
autonoomne B2 → iseseisev B1, vaba A1~ · keedis B2 → moos A2. Martin's „uudishimulik” (only „uuriv”, not in etLex) and
„kohusetundlik” („kohusetruu”, also B2) get **none** — no guess is shown.

**Known limits.** EstWN lists the synonyms of every sense; the word's sense in the text is unknown (toimima → mõjuma,
hoolikas → puhas). Near synonyms (`similar`) are looser. Multi-word synonyms („aru saama”, „otsust tegema”) are left
out (their word order changes in the sentence). The text's base form comes from `levelBase` — a comparative or another
form the lists lack gets no candidates.

```
.venv/bin/python tools/lexicon/build_synonyms.py fetch   # once, ≈ 10 MB download, md5 checked
.venv/bin/python tools/lexicon/build_synonyms.py build   # → synonyms.json, prints the coverage
```
