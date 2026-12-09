# Keeleprofiil — üks tase „A2 · 75 %” nelja oskuse järgi

Seis: 2026-12-09. Samm 2 neljast (puhtad funktsioonid, ilma liideseta). Kood: `crm-v2/src/features/learner/levelPercent.js`.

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
3. Lugemine ja kuulamine tunni taseme järgi (`receptiveLevel.js`).
4. Koondekraan „Keeleprofiil” õpilase kaardil (makett enne, siis ehitus).

## Riskid

- Vale täpsus: „75 %” paistab nagu eksamitulemus → kiri „hinnang, mitte eksam”, „esialgne”, 5 % samm.
- Kolm erinevat protsenti (progressPoints „keeleoskus %”, Teekond „% teest”, uus % taseme sees) — pärast sammu 4
  vanad eemaldada või ümber nimetada.
- Kuulamise andmeid on vähe → üldtase on tihti esialgne.
