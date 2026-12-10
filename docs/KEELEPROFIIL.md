# Keeleprofiil — üks tase „A2 · 75 %” nelja oskuse järgi

Seis: 2026-12-10. Sammud 2 ja 3 neljast (puhtad funktsioonid, ilma liideseta). Kood: `crm-v2/src/features/learner/levelPercent.js`,
`receptiveLevel.js`, `receptiveEvidence.js`.

## Eesmärk

Üks number „tase · % taseme sees” Harno tasemeeksami loogika järgi asendab hiljem mitu eraldi hinnangut
(„Kõne tase”, „Teekond sihttasemeni”, „Õpilase aju” lambid). Number on **hinnang, mitte eksam**: vähese andmega
oskus on alati „esialgne”.

## Mudel

- Pidev skaala: A1 = 1, A2 = 2, B1 = 3, B2 = 4, C1 = 5 (sama mis `lesson-recording/speechLevel.js` ANCHORS).
- `levelPercent(score, { points })` → `{ level, pct, step, score, confidence, provisional, text }`:
  - `level` = skaala täisosa (A1…C1, alla 1 → A1 0 %, üle C1 → C1 95 %);
  - `pct` = (score − tase) × 100, ümardatud 5 kaupa, **kõige rohkem 95** (100 % on juba järgmine tase);
  - `step` = kolmandikud nagu `speechLevelView.STEP_STARTS`: A2 (2,00) · A2+ (2,33) · B1− (2,67);
  - `confidence` = `students/brainSummary.confidenceOf(points)`: < 3 andmepunkti esialgne, 3–5 keskmine, ≥ 6 kindel.
    Ilma `points`-ita on number alati esialgne.
- `examPct(score, L)` = 60 + 40 × (oskus − L), piiratud 0…100: oskus taseme alguses = 60 % (napilt sooritatud),
  järgmiseks tasemeks valmis = 100 %.
- `examAt(skills, L)` → `{ level, avg, pass, weakest, below }`: nelja oskuse keskmine eksami-% tasemel L.
  `pass` = keskmine ≥ 60 **ja** ükski oskus pole üle ühe taseme allpool L (`below`; see on meie asendus Harno
  reeglile „ükski osa ei tohi olla 0”).
- `overallLevel({ kuulamine, lugemine, kirjutamine, raakimine })` (number või `{ score, points }`):
  - üldtase = kõrgeim L, mille `examAt(…, L).pass` on tõene (vähemalt A1);
  - % taseme sees = nelja oskuse keskmine − L, 5 kaupa, ≤ 95;
  - kindlus = kõige nõrgem oskuste kindlusest; puuduv oskus jäetakse keskmisest välja, nimetatakse `missing`-us ja
    teeb tulemuse esialgseks;
  - `exam` = eksam üldtasemel, `next` = eksam ühe taseme võrra kõrgemal (null C1 juures).

Grammatika ja sõnavara on alus: neid näidatakse eraldi kaartidel, üldtasemesse need ei lähe.

## Näited (testides, väljamõeldud õpilased)

| õpilane | kuulamine | lugemine | kirjutamine | rääkimine | tulemus |
|---|---|---|---|---|---|
| ühtlane A2 | 2,65 | 2,80 | 2,70 | 2,80 | **A2 · 75 %**; A2-eksam ~90 (sooritaks), B1 ~50 (veel mitte, nõrgim kuulamine) |
| räägib B2, kirjutab B1 | 3,40 | 3,85 | 3,70 | 4,10 | **B1 · 75 %**; B2-eksam ~51 (veel mitte) |

## Omaniku otsused (2026-12-09)

- Reegel „oskus taseme alguses = 60 %, järgmiseks valmis = 100 %” ja „ükski oskus pole üle taseme allpool” — kinnitatud
  (makett `~/.keelesepp-helpers/office/log/20261209-2340-arendaja.md`).
- **Kes näeb:** kõik, kes saavad õpilase profiili avada (sama õigus mis õpilase kaardil).
- **Kirjutamine:** arvesse lähevad kõik tekstid (ka kodused) + AI / tõlkija tuvastus, mis kahtlase teksti kõrvale jätab
  (samm 1).
- **Esmane tasemetest:** teeb metodist (pooleli); selle tulemus on hiljem oskuste esimene andmepunkt.

## Sammud

1. Kirjutamine EVKK normide järgi (`worksheetAssignments.writingProfile`, Maci töötaja, AI-tuvastus) — omaniku „jah”
   production'i kirjutamisele vajalik.
2. **See samm:** `levelPercent` + `overallLevel` (puhtad funktsioonid, testid). Liides ei muutu.
3. **Tehtud (PR, 2026-12-10):** lugemine ja kuulamine töölehtede tulemustest lehe taseme järgi (`receptiveLevel.js`, vt allpool).
4. Koondekraan „Keeleprofiil” õpilase kaardil (makett enne, siis ehitus).

## Lugemine ja kuulamine (samm 3)

Allikas: õpilase **esitatud** töölehed (`worksheetAssignments`, `status: done` või `completedAt`). Salvestatud `score`
hoiab ainult eesmärkide summasid, seepärast kontrollitakse iga leht uuesti oma mootoriga (`scoreDocument`) selle lehe
vastu, mille õpilane sai (`assignment.worksheetDoc`) — nagu `worksheet-studio/engine/itemStats.js`.

- Ülesanne → oskus (`receptiveEvidence.receptiveSkillOf`): `listening` → kuulamine; `reading` → lugemine;
  `choice` / `truefalse` eesmärgiga `g_read` → lugemine, `g_listen` → kuulamine; `cloze` / `profiles` ainult `g_read`.
  **Ei lähe arvesse:** etteütlus (õigekiri), sõnavara-lünktekst, grammatika. Vastamata, „Ei hinnata” ja tunnis tehtav
  plokk jäetakse välja (nagu õpilase enda tulemuses).
- Lehe tase: `worksheetDoc.meta.level`, puudumisel `assignment.level` (`stageScore`): A2 = 2, A2+ = 2,33, B1− = 2,67,
  „A2–B1” = 2,5. Inglise keel, emakeel, matemaatika → ei lähe arvesse.
- Ühe lehe hinnang: tase + (õigete % − 75) / 40, piirid [tase − 1, tase + 0,5]. 75 % = lehe tase (kursuse ülesanded
  on kergemad kui Harno eksam, kus 60 % on läbitud); 100 % ühel lehel tõestab kõige rohkem pool taset kõrgemal.
- Oskus = kaalutud keskmine: kaal = min(vastuseid, 12) × ½^(vanus / 60 päeva), ainult viimased 180 päeva.
- Piiri tabanud tulemus on **piir, mitte väärtus**: 100 % kergel lehel ütleb „vähemalt …”. Kui see on keskmisest
  madalam (või 0 % raskel lehel kõrgem), ei tõmba see keskmist (leht loeb andmepunktina). Ilma selleta langetas üks
  ideaalne A2+ kuulamisleht B2 poole liikuva õpilase hinnangu 3,79 → 3,39 (prod-läbijooks).
- Vähe andmeid → `score: null` + põhjus: `no-sheets`, `few-sheets` (< 2 lehte), `few-items` (< 8 vastust).
  Kindlus = `confidenceOf(lehtede arv)`: 2 lehte on alati „esialgne”.
- Väljund `receptiveLevels(observations, { today })` → `{ lugemine, kuulamine }`, igaüks `{ score, points, items, pct,
  level (levelPercent), reason, reasonText }` — sobib otse `overallLevel({ lugemine: { score, points }, … })`-le.

### Prod-läbijooks 2026-12-10 (ainult lugemine)

Tulemused nimedega on ainult `~/.keelesepp-helpers/office/shared/keeleprofiil-step3/` (mitte repos).
759 lehte, 157 esitatud; 23 õpilasel on vähemalt üks lugemis- või kuulamisülesanne. **Lugemine hinnatud 12-l,
kuulamine 6-l**; ülejäänutel 1 leht või vähem. Kolm õpilast, keda omanik peab B2-ks: üks → lugemine B1 · 80 %
(4 lehte, keskmine kindlus), kuulamine B1 · 80 % (esialgne) — üks samm alla B2, usutav; kahel teisel on mõlemas oskuses
1 leht → `few-sheets` (ühe lehe järgi oleks üks C1-lehe järgi ~B2 · 85 %, teine B1+ lehe 2/6 järgi A2+ — just see müra
on põhjus, miks 1 leht ei anna numbrit).



- Vale täpsus: „75 %” paistab nagu eksamitulemus → kiri „hinnang, mitte eksam”, „esialgne”, 5 % samm.
- Kolm erinevat protsenti (progressPoints „keeleoskus %”, Teekond „% teest”, uus % taseme sees) — pärast sammu 4
  vanad eemaldada või ümber nimetada.
- Kuulamise andmeid on vähe → üldtase on tihti esialgne.
