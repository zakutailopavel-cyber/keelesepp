# tools/lexicon — offline builds of the Estonian word data

Scripts that run once on a developer machine (Python, EstNLTK 1.7.5 with Vabamorf) and write JSON the CRM only reads.
Nothing here runs in the app or at request time. Details: `docs/GENERATOR_LEXICON.md`.

| Script | Writes | Sources and licences |
|---|---|---|
| `build_forms.py` | `worksheet-generator/lexicon/forms.json` | KeeleSepp's own word list; forms by Vabamorf |
| `build_key_forms.py` | `crm-v2/public/word-forms.json` | EKI level lists (CC BY 4.0); forms by Vabamorf |
| `build_level_forms.py` | `worksheet-studio/didactics/levelForms.*`, `levelBase.*`, `phrasalVerbs.json`, `grammarProfile.json`, `useCases.json` | EKI etLex (CC BY 4.0, https://sonaveeb.ee/teacher-tools); forms by Vabamorf |
| `build_synonyms.py` | `worksheet-studio/didactics/synonyms/synonyms.json` | **Eesti Wordnet 2.7.0** (University of Tartu, **CC BY-SA 4.0**) + etLex levels (CC BY 4.0); forms by Vabamorf |

## Attribution

- **Eesti Wordnet (Estonian Wordnet, EstWN) 2.7.0** — © Tartu Ülikool / University of Tartu, licensed under
  CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). https://cl.ut.ee/ressursid/teksaurus/ — database
  files from https://s3.hpc.ut.ee/estnltk/estnltk_resources/wordnet_2026-02-13.zip (EstNLTK resources, md5
  `677a7d89c2e9f6412d5fa5f487f97ff9`), downloaded 2026-12-21. **Share-alike:** the derived file
  `crm-v2/src/features/worksheet-studio/didactics/synonyms/synonyms.json` is CC BY-SA 4.0 as well (notice in
  `synonyms/LICENSE.md` beside it); the application code that reads it is not affected.
- **EKI etLex** — Eesti Keele Instituut, „Eesti keele kui teise keele õpetaja tööriistad” (Kallas, Üksik, Koppel et
  al.), CC BY 4.0. **EKI 2018 level lists** (Kallas, Koppel), CC BY 4.0.
- **Vabamorf** (LGPL) and **EstNLTK** (GPL-2.0 OR Apache-2.0) are used only as build tools; only their output is in
  the repository, no code, binaries or lexicon files.

Raw downloads (EstWN databases, PDFs) are kept outside the repository (`~/.cache/keelesepp-estwn`).
