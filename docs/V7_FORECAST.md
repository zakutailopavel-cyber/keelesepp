# V7 prognoos (uuendatud 2026-12-17)

> V7 piloodikursuste prognoos; tööjärjekord: `docs/V7_LESSON_PLAYBOOK.md`.

Allikas: kursuste moodulid koodis (`admin/course/courseModules.*.js`, loendatud 2026-12-17) ja tänane tegelik aeg V7 mooduli 1 tundidel (`git log` harul `agent/v7-model-lesson`, Astra ülevaated `CLAUDE_V7.md` / `ASTRA_V7.md`).

## 1. Tänane mõõdetud tempo

| Etapp | Tund 1 | Tund 3 | Tund 4 | Tund 5 |
|---|---|---|---|---|
| Kirjutamine + pildid + heli + testid | ~35 min | ~40 min | ~50 min | ~25 min |
| Astra ülevaade (üks voor) | ~10 min | ~10 min | ~12 min | ~12 min |
| Paranduste voor | 2 vooru | ~5 min | ~5 min | ~8 min |
| **Kokku** | ~1 h 10 min | ~55 min | ~1 h 10 min | ~45 min |

Keskmiselt **~1 tund tunni kohta**, kui mooduli teema, tegelased ja seosed on juba paigas. Uus moodul (teema, 5 tunni seosed, tegelased, numbrid, õpetaja leht) lisab **~1,5 h**. Täielik kontroll (Playwright, A4, telefon) on tunni ajas sees. Ülevaate järel on keskmiselt 4–8 mitteblokeerivat märkust; blokeerivaid ei olnud tundides 3–5.

## 2. Mis on jäänud (unikaalsed tunnid)

| Kursus | Koodis praegu (moodulid / tunnid) | V7 tunde vaja | Märkus |
|---|---|---|---|
| B1 (A2→B1) `b1` | 25 / 112 | ~107 | V7 moodul 1 (5) on tehtud eraldi kursusena `b1v7` |
| B2 (B1→B2) `b2` | 21 / 108 | 108 | |
| C1 (B2→C1) `c1` | 11 / 104 | 104 | |
| A2 `a2` | 25 / 122 | 122 | A2-l on dikteerimine alles; V7 vorm vajab A2 lihtsustust (vähem kirjalikku, rohkem abi) |
| **Eesti keel kokku** | | **~441** | |
| Noored B1 `b1noor` | 3 / 15 | 15 (valikuline) | 9. klassi e-eksami rada |
| Väikesed: `kaanded` 6, `ek9` 5, `ek12` 5, `b1eksp` 2 | | 0 | lisa- ja eksamikursused, V7 ei ole vajalik |
| Inglise A2+B1 `en` | 20 / 100 | 100 (valikuline) | |
| Inglise B2 `enb2` | 4 / 20 (plaan 50) | 50 (valikuline) | **PAUSIL** alates 2026-12-11 |

Inglise keel **ei ole** põhiprognoosis; see on eraldi rida.

## 3. Aeg

Eeldus: ~1 h tund + ~1,5 h moodul (5 tundi) = **~1,3 h tunni kohta**, + 20 % parandusteks pärast õpetajate tagasisidet.

| Ulatus | Tunde | Puhast tööaega |
|---|---|---|
| B1 (A2→B1) | 107 | ~165 h |
| B2 (B1→B2) | 108 | ~170 h |
| C1 | 104 | ~160 h |
| A2 | 122 | ~190 h |
| **Eesti keel kokku** | **441** | **~685 h** |
| + Noored B1 | 15 | ~25 h |
| + Inglise (A2/B1 + B2) | 150 | ~235 h |

Kalender (üks agent + Astra, ~8–10 h tootmist päevas, kui omanik ei peata):

- **B1 (A2→B1)**: ~3 nädalat → 2027 jaanuari keskpaik.
- **B2**: veel ~3 nädalat → jaanuari lõpp / veebruari algus.
- **C1**: ~3 nädalat → veebruari lõpp.
- **A2**: ~3–4 nädalat → märtsi lõpp.
- Inglise keel, kui pausilt tagasi: +5 nädalat.

Realistlik on arvestada **~25 % puhvriga** (sisu muutub piloodi järel): eesti keele täielik üleminek **2027 aprilli alguseks**.

## 4. Kitsaskohad

1. **Piloodi tulemus enne massilist tootmist.** Kui 5–8 osaleja piloot muudab vormi, tuleb tehtud tunnid üle vaadata. Soovitus: B1 moodulid 2–3 kohe, ülejäänud pärast piloodi esimest nädalat.
2. **Rollikaartide serveripõhine jagamine** (PR-B…E) — ilma selleta ei saa infolünka õpilasele veebis anda; ~1–2 päeva, seejärel functions + rules deploy omaniku loaga.
3. **Pildid**: 2 pilti tunnis (Astra generaator, ~5 min, paralleelselt) — 441 tunni puhul ~900 pilti; disainikontroll on pudelikael, mitte genereerimine.
4. **Heli**: Neurokõne, ~1 min klipi kohta, probleeme ei ole.
5. **Ülevaatevoor**: Astra ~10–12 min tunni kohta; paralleelselt järgmise tunni kirjutamisega ei kaota aega.
6. **Omaniku otsused**: piloodi osalejad, avaldamise hetk kursuste kaupa, inglise keele paus, A2 vormi lihtsustus.
7. **Avaldamine**: iga mooduli järel uuesti Õppevarasse (uus versioon, uus kuupäev), vanu versioone hoitakse.
