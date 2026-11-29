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

## Not covered (next steps)

- Grammar explanations with Russian („По-русски: …” notices, the „По-русски” column of `kontrolltoo.js` tables,
  „Vene keeles „…” — eesti keeles …” L1-contrast lines): not word translations; they stay Russian. A content decision.
- Harjuta and the vocabulary cards use `translationRu` / `preferredLanguage` (unchanged).
- Russian in a translation task's title (`Tõlgi: где что стоит?`, hidden blocks only) is not translated.
- Pictures for „ilma tõlketa”: word frames have no pictures; the picture strips (`wordstrip`) already show them.
