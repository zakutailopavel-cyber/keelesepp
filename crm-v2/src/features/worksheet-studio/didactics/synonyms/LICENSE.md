# synonyms.json — licence and attribution

`synonyms.json` in this folder is a **derived work of the Estonian Wordnet** and is licensed under the
**Creative Commons Attribution-ShareAlike 4.0 International licence (CC BY-SA 4.0)**,
https://creativecommons.org/licenses/by-sa/4.0/ — the licence of its source. Anyone may copy and adapt it, also
commercially, if they credit the sources below, link the licence, say whether changes were made and share their
adaptations of this file under the same licence.

This notice covers only `synonyms.json`. The KeeleSepp application code that reads it (`../synonyms.js`, the
constructor) is a separate work and keeps its own licence.

## Sources

- **Eesti Wordnet (Estonian Wordnet, EstWN) 2.7.0** — © University of Tartu (Tartu Ülikool), CC BY-SA 4.0.
  Project page: https://cl.ut.ee/ressursid/teksaurus/ (META-SHARE: https://metashare.ut.ee/). Used through the
  database files the University of Tartu EstNLTK team publishes for its Wordnet API: resource `estwordnet_2026-02-13`,
  https://s3.hpc.ut.ee/estnltk/estnltk_resources/wordnet_2026-02-13.zip (md5 `677a7d89c2e9f6412d5fa5f487f97ff9`, listed
  with licence „CC BY-SA 4.0” in https://github.com/estnltk/estnltk_resources/blob/main/resources_index.json),
  downloaded 2026-12-21.
- **EKI etLex** learner vocabulary levels A1–C1 — Eesti Keele Instituut, CC BY 4.0 (https://sonaveeb.ee/teacher-tools).
- Word forms generated offline with **Vabamorf** (through EstNLTK 1.7.5); only its output is included.

## Changes made

Only single-word synonyms of the same part of speech were kept: for every etLex lemma (A2–C1) the members of its EstWN
synsets and, for adjectives and adverbs, of the synsets linked as `similar`, filtered to synonyms with a lower etLex
level, ordered and cut to six per word; each lemma's inflected forms were added. Built by
`tools/lexicon/build_synonyms.py`.
