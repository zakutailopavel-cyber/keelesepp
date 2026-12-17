# V7 pilot — „B1 V7 pilot · A2 → B1” (moodul 1 „Iseseisev elu”)

> **V7 sissepääs on `docs/V7_LESSON_PLAYBOOK.md`.** See fail on lisa; kui see ütleb midagi muud kui PLAYBOOK, kehtib PLAYBOOK.

Omaniku otsused 2026-12-17 (lühidalt, kogu metoodika: omaniku dokument „KeeleSepp V7 Methodology Visual Standard”):

1. **Eraldi pakett.** Kursuse võti `b1v7` (`admin/course/courseModules.b1v7.js`, `b1v7/module01.js`). Olemasolevaid kursusi
   ei muudeta; kedagi ei määrata automaatselt; töötajad näevad seda „Kursuse tootmises”. ~~Avaldamine Õppevarasse ainult
   omaniku eraldi loaga~~ — **AEGUNUD:** omanik lubas 17.12 avaldada valmis tunnid uue kuupäevaga (PLAYBOOK samm 12).
2. **Õppija on kangelane.** Õppija enda tingimused ja otsused kanduvad tunnist tundi; püsivad kõrvaltegelased (Kadri —
   sõber, Artur — nõbu, üürileandjad Liis, Margus, Helen) toovad uudiseid, konflikte ja uusi tingimusi.
3. **Piloodi viib läbi omanik ise**; õppijad valib ta pärast materjalidega tutvumist.
4. **Värvid:** sinine / must / valge; funktsionaalsed värvid ainult grammatika, hoiatuste ja tagasiside jaoks.
5. ~~Kõigepealt üks näidistund~~ — **AEGUNUD (17.12):** moodulid 1–3 (15 tundi) on valmis ja Õppevaras; omanik tühistas
   17.12 õhtul uute moodulite pausi, kursusi kirjutatakse paralleelselt (PLAYBOOK samm 0).

## Tunni ülesehitus (V7)

Seitse etappi = õpetaja lehe jaamad: Meenuta 7 · Avasta 15 · Märka 8 · Harjuta 12 · Kasuta 30 · Analüüsi + Kontrolli 18
(90 min). Kolm lehte: **1 Vali** (tingimused, kuulutused, kaart, Kadri häälsõnum, esimene otsus, Märka), **2 Otsusta**
(arvutus, võrdluslaused, valiku kaitsmine, uudis, uus otsus, analüüs, enesehindamine 0/1/2/„pole andmeid”, väljapääs),
**3 Kodus** (uus olukord ilma näidiseta — Artur ja tema koer, küsimused omanikule tunniks 3, häälsõnum, Harjuta).

Reeglid, mida iga V7 tund täidab:
- ülesannet ei saa lahendada ühe allikaga (kuulutus + kaart + häälsõnum + õppija tingimused);
- iga etapi tulemus on järgmise sisend; lõplik otsus (`decision.carry`) läheb järgmisse tundi;
- „Uudis” (`twist`) muudab olukorda tunni keskel;
- abi tuleb sammhaaval ja ainult küsimisel (`hints`, avatud sammude arv salvestub);
- igas tunnis on ülekanne uude olukorda ilma näidiseta;
- hindamiskriteeriumid on õppijale nähtavad ja samad, mida kasutab õpetaja.

## Plokid, pildid, heli

- Uued plokid: `docs/V7_BLOCKS.md` (`listings`, `chat`, `routemap`, `decision`, `hints`, `twist`, `calc`, `criteria`),
  `hidden: true` — konstruktori paletis neid veel ei ole.
- Fotod: `crm-v2/public/textbook-art/b1v7/<lessonId>/*.webp` — genereeritud (ChatGPT/Codex pildigeneraator, omaniku konto,
  tasulist API-t ei ole), päris inimesi ei ole, iga pilt kannab ülesannet (A: tramm akna all = müra; C: ühisköök; uudis:
  tellingud majal B).
- Häälsõnumid: `tools/v7-audio/clips.mjs` + `build.mjs` (TartuNLP Neurokõne, tasuta) → `crm-v2/public/audio/<lessonId>/`.
  Tekst moodulifailis ja `clips.mjs`-is peab olema sõna-sõnalt sama.

## Teadaolevad piirangud (järgmised PR-id)

- Otsuse ülekanne järgmisse tundi on andmetes olemas (`carry`), aga platvorm ei näita seda veel ise järgmise tunni
  alguses — õpetaja palub õppijal oma valik ette lugeda.
- Rollikaardid: õpilane saab ainult oma rolli kaardi (`docs/V7_BLOCKS.md` „Rollikaardid”, ühendatud);
  õpetaja valib lehel A / B / Mõlemad. „Uudis” (`twist`) tunnis avamine serverist (`liveKey`) — eraldi PR.
- Vana disaini (v3 jaamad) väravad ei sobi V7-le; leitud kõrvalekalded on `qualityBaseline.json`-is (`b1v7-module-01`).
  V7 omad väravad: `course.test.js` „V7 gates” (PR 1774), `firestoreShape.test.js`, `tools/v7-review/review.mjs`.

## Viie tunni seosed (2026-12-17)

| Tund | Sisend eelmisest | Õpilane selgitab ise | Väljund järgmisse |
|---|---|---|---|
| 1 Ma kolin Tallinnasse | — (Mari ja Arturi häälsõnumid, kaart, fotod) | paarilise tingimused küsides; ema uudis 1 500 → 1 200 € | „Minu kolm tingimust” → 2 (meenutab peast); kiri Kadrile → 2 (Kadri vastab häälega); „Minu linnaosa” |
| 2 Millise korteri valiksid? | tingimused, linnaosa, Kadri vastus | remont majas B (kaart B paarilisel) | „Minu valik: korter” + 3 küsimust omanikule → 3 |
| 3 Vestlus üürileandjaga | valitud korter, küsimused | omaniku kinnine kaart (15. kuupäev, tagatisraha kahes osas, internet 15 € A/B-s, C-s hinnas) | kirjalik kinnitus → 4; kui internetti ei küsinud, täpsustus tunni 4 alguses |
| 4 Minu esimene eelarve | kinnitus, 900 € tulu, kulud | tulu langeb 80 € | eelarve ja vajalik lisateenistus → 5 |
| 5 Töö otsimine | vajalik lisateenistus | neljapäeviti kursus 17–19 (kattub raamatukoguga) | 2 min kaitse: kodu + töö; paariline muudab ühe tingimuse |

Kaks eri valikut tunnis 1 muudavad tundi 2: Kesklinn → A on lähemal, aga eelarve on piiril; Mustamäe → B/C, Kadri hommikubussid. Kaks eri valikut tunnis 2 muudavad tunni 3 kõnet (A: Liis, B: Margus — remont, C: Helen — ühiskorter).
