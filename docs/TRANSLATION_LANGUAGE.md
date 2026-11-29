# Tõlkekeel — the learner's word translation language

Owner decision 2026-11-29 (after the A2 audit, idea E): word translations are not fixed Russian. Each learner chooses
**vene / ukraina / inglise / ilma tõlketa**. Mockup approved 2026-11-29 („строй так, только дизайн подгони”): the UI uses
the CRM's existing segmented control (the „Vorm” switch of „Õppesuunad”, `directions.css`), nothing new visually.

## Data

| Where | Field | Meaning |
|---|---|---|
| `students/{id}` | `translationLanguage` | `'ru' \| 'uk' \| 'en' \| 'none'`. Missing (every card before 2026-11-29) = `'ru'`. No migration. |
| `worksheetAssignments/{id}` | `translationLanguage` | The language the stored `worksheetDoc` was made in (only on sheets that have translations). |
| `worksheetDoc.meta` | `translationLanguage` | Set on a sheet copy made in another language than Russian. |

Not the same as `preferredLanguage` (et / ru / en: the language of e-mails, the board's word tap and the vocabulary cards).

Rules (`firestore.rules`, `match /students/{studentId}`): the student / linked parent may change `translationLanguage`
on his own card (added to the existing contact-fields `hasOnly` list, with `updatedAt`). The card's own teacher and the
admin already write any field of the card; another teacher cannot. Test: `functions/translation-language-emulator.integration.js`.

## The dictionary — format (for the translator)

One file: `crm-v2/src/features/curriculum/wordTranslations.json` (schema `keelesepp.word-translations/1`).

```json
{
  "words": {
    "nimi":  { "ru": "имя", "uk": "ім'я", "en": "name", "lessons": ["a2-001", "a2-002"] },
    "kaart": [
      { "ru": "карта",    "uk": "мапа",  "en": "map",  "lessons": ["a2-023"] },
      { "ru": "карточка", "uk": "картка", "en": "card", "lessons": ["a2-089"] }
    ]
  },
  "sentences": {
    "Я живу в Таллине.": { "uk": "Я живу в Таллінні.", "en": "I live in Tallinn.", "lessons": ["a2-020"], "blocks": ["020_d_tr"] }
  }
}
```

- **words**: key = the Estonian headword exactly as on the sheet („sõna — перевод”, left of ` — `). Value = one sense, or
  a list of senses when the sheets give the word different Russian translations; the sense is chosen by its `ru`. Write
  `uk` and `en` in the meaning of the lesson (`lessons` says where). Commas are allowed (shown as „ / ” on the sheet).
- **sentences**: key = the Russian sentence of a „Tõlgi eesti keelde” task (`translation` block); write the same sentence
  in `uk` and `en` (natural, not a calque; gender as in the Russian unless the lesson says otherwise).
- `ru`, `lessons`, `blocks` come from the sheets — do not edit them; an optional `note` is kept.
- An empty `uk` / `en` = not translated yet: the sheet shows the Russian one (never an empty line).
- Rebuild after the course changes: `cd crm-v2 && node scripts/word-translations.mjs` (keeps every uk / en / note);
  `--check` fails when a sheet word is missing; `--gaps` counts what is still untranslated.
- The test `translationLanguage.test.js` fails when the file is out of date with the A2 sheets.

State 2026-11-29: 613 words (647 senses) and 125 sentences from the A2 course (visible blocks only); uk / en empty —
the English teacher fills them on `agent/a2-translations`.

## What changes on a sheet

`crm-v2/src/features/curriculum/translationLanguage.js` — `withTranslationLanguage(doc, language, { dictionary })`:

| Block | ru | uk / en | none |
|---|---|---|---|
| `vocab` with „sõna — перевод” lines | unchanged (same object) | translation from the dictionary, missing → Russian | the words only |
| `translation` with Russian sources | unchanged | sentences from the dictionary, missing → Russian row; „vene keelest / vene lause” in the instruction → „ukraina / inglise …” only when every row is translated | the block is off the sheet |
| a Russian-only explanation (`ruOnlyExplanations.json`) | unchanged | the line / the column off the sheet | the line / the column off the sheet |
| everything else | unchanged | unchanged | unchanged |

Missing translations: `translationGaps(doc, language)` lists them; `sheetForLanguage` writes them to the browser console
(`[tõlkekeel uk] N tõlget puudub, näidatud vene keeles`) — the developer's report. The dictionary (≈115 kB) is loaded
only when a sheet is made in uk / en (`loadTranslationDictionary`, a separate chunk).

## Where the language is applied

- **Assigning** (`services/firebase/library.js` `assign`: Õppevara, the calendar, the lesson room, warm-up): each student
  gets the sheet in his language, stored in the assignment. Started sheets never change; a new language applies to
  sheets assigned after it. A whole student card without the field is Russian; a bare `{ id, name }` reads the card once.
- **„Õpi ise”** (`self_study`): the rules require the stored sheet to equal the published one, so the language is
  applied when the sheet is shown (`worksheet-studio/useLearnerSheetLanguage.js` in `DocWorksheetPlayer`). The teacher's
  Live view of such a sheet shows the Russian one.
- **Printing an assigned sheet**: it is the stored sheet, already in the learner's language.
- **Printing from Õppevara** (worksheet studio „Fail → PDF / Prindi”): a sheet with translations opens the window
  „Prindi” with the language choice, `vene` first (`PrintLanguageDialog.jsx`, `usePrintLanguage.js`); a sheet without
  them prints at once.

## UI

- Student card → „Areng” → card „Tõlkekeel” (`students/TranslationLanguageCard.jsx`), saved at once.
- Student cabinet → „Kõik muu” → „Seaded” (`StudentTranslationLanguage`): the languages in their own names (Русский,
  Українська, English, Ilma tõlketa), the hint in the chosen language; the admin's cabinet preview is read only.

## Explanations only for Russian speakers

Owner decision 2026-11-29: the A2 explanations written for Russian speakers are **shown only when the translation
language is `ru`**; for `uk`, `en` and `none` they are off the sheet — not translated, no separate explanations.

- What: the L1-contrast lines „Vene keeles „…” — eesti keeles …” (16, rule boxes `0NN_d_notice` of lessons a2-021…039,
  modules 5–8) and the „По-русски” explanations (6: the notes `l05_d_rule`, `kt01_d_r1`…`r4` and the column „По-русски”
  of the table `kt01_d_t5`).
- Marked by data, not by guessing the text: `crm-v2/src/features/curriculum/ruOnlyExplanations.json` — block id →
  `lines` (the exact notice lines) or `columns` (the table headers). Block ids do not change. A line edited by hand
  since no longer matches and stays on the sheet.
- Applied by the same `withTranslationLanguage` / `sheetForLanguage` as the word translations, so assigning (each
  student's copy) and printing from Õppevara (the window „Prindi”) behave the same. Such a sheet counts as translatable
  (`hasTranslatableContent`): the print window asks the language even without a word frame. A failed dictionary
  download still hides them (`withoutRuOnlyExplanations`).
- Only the marked line goes; the rest of the rule box stays with its title. A box of nothing but such lines goes whole
  (no empty box, no orphan title). A table loses only the marked column: the other columns, rows and gaps stay; the
  answer keys are read from the new table, so they match. A column holding a gap `[…]`, or a table whose rows do not
  match its headers, is never cut.
- Assignments already made (and started sheets) are stored copies and do not change.
- Test `curriculum/ruOnlyExplanations.test.js`: every mark is on a shown A2 block; a new „Vene keeles „” / „По-русски”
  line on an A2 sheet without a mark fails the test (add it to the JSON).
- B1 / B2 have such lines too (b1 modules 14–16, b2 modules 12–14); they are not marked — the translation language is
  an A2 setting so far.

## Not covered (next steps)

- Harjuta and the vocabulary cards use `translationRu` / `preferredLanguage` (unchanged).
- Russian in a translation task's title (`Tõlgi: где что стоит?`, hidden blocks only) is not translated.
- Pictures for „ilma tõlketa”: word frames have no pictures; the picture strips (`wordstrip`) already show them.
