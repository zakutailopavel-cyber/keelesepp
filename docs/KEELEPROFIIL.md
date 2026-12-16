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

1. Kirjutamine EVKK normide järgi (`worksheetAssignments.writingProfile`, Maci töötaja) — PR 1678, kood ja normid valmis
   (allpool „Kirjutamine”); AI-tuvastus veel puudu; omaniku „jah” production'i kirjutamisele vajalik.
2. **See samm:** `levelPercent` + `overallLevel` (puhtad funktsioonid, testid). Liides ei muutu.
3. **Tehtud (PR, 2026-12-10):** lugemine ja kuulamine töölehtede tulemustest lehe taseme järgi (`receptiveLevel.js`, vt allpool).
4. **Tehtud (PR, 2026-12-10):** vaheleht „Keeleprofiil” õpilase kaardil (makett kinnitatud 2026-12-10), vt allpool.

## Lugemine ja kuulamine (samm 3)

Allikas: õpilase **esitatud** töölehed (`worksheetAssignments`, `status: done` või `completedAt`). Salvestatud `score`
hoiab ainult eesmärkide summasid, seepärast kontrollitakse iga leht uuesti oma mootoriga (`scoreDocument`) selle lehe
vastu, mille õpilane sai (`assignment.worksheetDoc`) — nagu `worksheet-studio/engine/itemStats.js`.

- Ülesanne → oskus (`receptiveEvidence.receptiveSkillOf` / `receptiveBlocks`):
  - `listening`, `examlisten` (Harno L1, L2, L4) → kuulamine **eesmärgist sõltumata** (examlisten kannab tihti `g_read`,
    aga õpilane vastab salvestuse järgi);
  - `reading`, `adsmatch` (Harno R1 olukorrad ↔ kuulutused), `insertion` (Harno R4 laused teksti) → lugemine eesmärgist
    sõltumata (ülesanne ise on loetav tekst; kursustes ka `g_notice` / `g_use`);
  - `cloze`, `profiles`, `match` → lugemine ainult `g_read`-iga (`match` on muidu sõnad ↔ tähendused; `g_read`-iga
    olukorrad ↔ repliigid);
  - `choice` / `truefalse`: `g_listen` → kuulamine; `g_read` → lugemine, **v.a** kui plokk tuleb kohe salvestuse
    (`listening` / `examlisten`) järel (vahele võivad jääda ainult `exampart`, `image`, `tip`, `notice`) või pealkiri
    algab „Kuula…” → kuulamine (kursustes 4 sellist: b1b2 „Kuulamine 3: õige või vale?”, C1 „Osa 2: vali õige vastus”).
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
- Vähe andmeid → `score: null` + põhjus: `no-sheets`, `few-sheets` (< 2 lehte), `few-items` (< 8 vastust) kõigi
  lehtede peale; seejärel **samad lävendid uuesti** lehtedel, mis jäävad pärast piiride kõrvalejätmist → `few-valued`
  („teised lehed olid liiga kerged”). Hinnang ei toetu kunagi ühele lehele (kontrollija 2026-12-10: kuulamine 3,79
  oli ühe lehe põhjal, teine A2+ leht 8/8 oli piir).
  `sheets` = kõik lehed aknas, `points` = lehed, millele hinnang toetub; kindlus = `confidenceOf(points)`: 2 lehte on
  alati „esialgne”.
- Väljund `receptiveLevels(observations, { today })` → `{ lugemine, kuulamine }`, igaüks `{ score, points, sheets, items, pct,
  level (levelPercent), reason, reasonText }` — sobib otse `overallLevel({ lugemine: { score, points }, … })`-le.

### Prod-läbijooks 2026-12-10 (ainult lugemine)

Tulemused nimedega on ainult `~/.keelesepp-helpers/office/shared/keeleprofiil-step3/` (mitte repos).
759 lehte, 157 esitatud; 23 õpilasel on vähemalt üks lugemis- või kuulamisülesanne. **Lugemine hinnatud 12-l,
kuulamine 6-l**; ülejäänutel 1 leht või vähem. Kolm õpilast, keda omanik peab B2-ks: üks → lugemine B1 · 80 %
(4 lehte, keskmine kindlus), kuulamine B1 · 80 % (esialgne) — üks samm alla B2, usutav; kahel teisel on mõlemas oskuses
1 leht → `few-sheets` (ühe lehe järgi oleks üks C1-lehe järgi ~B2 · 85 %, teine B1+ lehe 2/6 järgi A2+ — just see müra
on põhjus, miks 1 leht ei anna numbrit).

**Parandus 2026-12-10 (kontrollija leiud).** Esimene läbijooks ei lugenud eksamivorme (`examlisten` 146 plokki
kursustes, `adsmatch` 45, `insertion` 21, `match` g_read 16) — parandatud ülal. Lävendite parandus vanadel vaatlustel:
18 hinnangust muutus 1 (kuulamine 3,79 ühe lehe põhjal → `few-valued`), ülejäänud samad. **Prod-läbijooks uue
kaardistusega on tegemata:** Claude Code'i kaitse keelas teenusekonto võtmega käivituse (nii kontrollijal kui
arendajal), mööda ei mindud. Skript: `~/.keelesepp-helpers/office/shared/keeleprofiil-step3/run.mjs`
(`SUFFIX=-v2 node run.mjs`, ainult lugemine) — käivitab omanik või luba andes agent.

## Vaheleht „Keeleprofiil” (samm 4)

`crm-v2/src/features/learner/KeeleprofiilTab.jsx` (+ `keeleprofiil.css`) näitab ainult `keeleprofiilView.js`-i tulemust; see ei
arvuta midagi ise, vaid kutsub `receptiveLevels` + `receptiveObservations`, `writingLevel`, `speechLevel`, `overallLevel`,
`levelPercent`. Lugemised samad mis „Kokkuvõttel” (`worksheetAssignments`, `lessonRecordings`, `studentWords`,
`users/{uid}.practice`, `curriculum` aine filtriks); ainult eesti keel (`forSubject`), midagi ei kirjutata. `curriculumLessons` (terve kogu) loetakse ainult mitme ainega kaardil;
  päise tunnid, „kaardil” ja „siht” on eesti keele omad.

- Näeb: kõik, kes avavad õpilase kaardi (`staffPage` + kaardi õigus); õpilane ja vanem mitte (eraldi otsus hiljem).
- Üldtase: alles ≥ 2 hinnatud oskusest (`MIN_SKILLS`); iga oskuse kindlus antakse `overallLevel`-ile edasi (esialgne 0,
  keskmine 3, kindel 6 punkti), nii et kirjutamise ja kõne oma kindlusreegel jääb kehtima; kokku = nõrgim.
- Harno read ainult siis, kui kõik 4 oskust on teada; muidu „puudu: …”.
- Trend 30 päeva: samad funktsioonid hetkel „täna − 30 päeva” (lehed kuni selle päevani), vahe × 100, 5 kaupa;
  oskusel ainult kui ei praegune ega toonane pole esialgne; kokkuvõttel ainult samade oskustega ja kumbki mitte esialgne.
- Lause: reeglid (ilma AI-ta) — tugevaim ja nõrgim oskus ≥ ⅔ taset lahus → „Räägib juba B2 tasemel, kirjutab B1+.”,
  muidu „Ühtlane B1: …”; järgmise taseme eksam ei läbi → „B2 eksam jääks praegu kuulamise ja kirjutamise taha.”
  (oskused, mille eksami-% < 60) — ainult kui kõik 4 oskust on teada; puuduvad oskused → „Veel ei tea: …”. „samal tasemel” ainult
  siis, kui kõigil teada oskustel on sama tase, muidu „on lähestikku”.
- Grammatika ja sõnavara: „alus, kaaluta”, **ainult faktid** (Harjuta teemad / õiged %, sõnakaardid / ununeb), taset ei
  arvutata enne, kui selle arvutus on ehitatud (tabel „Aspects”).
- Lab: `/keeleprofiil-lab.html` (vite dev; `?view=few`, `?view=empty`, `?data=/kohalik.json` — päris andmed ainult
  kohalikus failis, mitte repos).

## Osaoskuse koond (samm 5, omanik 2026-12-11)

Klikk Keeleprofiili osaoskusel (rida skaalal või kaart: Kuulamine, Lugemine, Kirjutamine, Rääkimine, Grammatika, Sõnavara)
avab dialoogi „<oskus> · kõik, millel hinnang põhineb” (`learner/SkillDetailPanel.jsx` + `skillDetail.css`; 390 px =
täisekraan). Arvutus on puhas moodul `learner/skillDetail.js` (`skillDetail(key, data, { now })`), testid
`skillDetail.test.js`, väljamõeldud andmed `skillDetailFixture.js`. Uusi kogusid, reegleid ega funktsioone pole; loeb sama,
mis vaheleht juba laadis.

- **Näeb:** ainult admin ja õpilase oma õpetaja (`StudentProfilePage` annab `detail={isStaff}`; kaart ise avaneb õpetajale
  ainult oma õpilasel). Õpilane ja vanem mitte midagi. Ilma `detail`-ita read ja kaardid pole klikitavad.
- **Miks see tase:** Rääkimine — `speechLevel().per` 6 mõõdikut järgmise taseme ankru kõrval (`speechLevel.ANCHORS`,
  nt „Lause pikkus 5,1 sõna · B1 ≥ 7”); Kirjutamine — `writingLevel().per` järgmise taseme EVKK mediaani kõrval;
  Lugemine/Kuulamine — õigete % ja lehtede arv + reegel (75 % = lehe tase); Grammatika — kõne mõõdikud sub/cas/ten/err;
  Sõnavara — „sõnad üle A1”. Grammatika ja sõnavara taset eraldi ei arvutata (seda öeldakse).
- **Tundide kaupa:** iga salvestatud tund (osad liidetud, „Pole viga” arvestatud: `groupRecordings`) — kuupäev, kõne
  samm, sõnu, lause pikkus / üle A1 %, vigu (ebakindlad eraldi), vigu / 100 sõna. Lugemine/Kuulamine: iga leht
  (kuupäev, lehe tase, õiged / kokku) ja avades iga küsimus (õige/vale, õpilase vastus, vale korral õige vastus
  `blockAnswerKey`-st). Kirjutamine: iga tekst (≥ 80 sõna) — kuupäev, sõnu, samm, vigu / 100, vealiigid (`errKinds`,
  profile.py `KIND_ET`), avades tekst ise. **Vigade kohti tekstis ei salvestata** (`writing_profiles.js` hoiab ainult
  arve), seepärast on vealiigid tekstikaardil, mitte tekstis esile tõstetud.
- **Kõik vead (Rääkimine; Grammatika = cases/verb/order/form; Sõnavara = vocab/missing/extra):** iga loetav viga
  (`countableErrors`, ebakindlad ja „Pole viga” mitte): kuupäev · aeg tunnis · teema, „ütles”, „õige” **ainult**
  `isSmallRepair` korral (muidu „Parandus pole kindel — kuula salvestist”), lõik ± 1 rida transkriptist (`contextAt`),
  „▶ Kuula” (`recordingAudio.useClipPlayer`, −2 s, 8 s; pärast 60 päeva heli kustutust nuppu pole). Filtrid teema ja
  tund, lehekülg 20 (`pageOfErrors`).
- **Head laused:** profile.py `examples` (veata, ≥ 5 sõna, kõrvallause/minevik eespool) iga tunni kohta + põhjus
  („pikk lause (N sõna)”, „kõrvallausega”) + „▶ Kuula”.
- **Sügavam analüüs (`topicAnalysis`):** iga teema — mitu korda, mitmes tunnis, tulbad tundide kaupa, trend (3 uusimat
  analüüsitud tundi vs 3 eelmist, vigu / 100 sõna; muutus ≥ max(0,3; 20 %) → „väheneb” / „kasvab”), tüüpilised vormid
  (`typicalForms`: usaldusväärsete paranduste sõnapaarid → lõpu muutus, nt „-st → -ga · bussist → bussiga”; ainult
  liikunud sõna ei loe), mis seda harjutab (`TOPIC_GRAMMAR`: Harjuta grammatikapunktid tulemusega; „Kodutöö vigadest”
  lehed, mille `meta.goals.g_topic` = teema silt, tulemusega). Üleval „3 kõige püsivamat viga” (≥ 2 tunnis, ei vähene,
  kõige rohkemates tundides) ja „Mis paranes” (trend „väheneb”).
- Lab: `/keeleprofiil-lab.html` (väljamõeldud Jaan Kask, klikk oskusel). Pildid: `docs/review/oskuse-koond/`.

## Vaheleht „Profiil” (samm 6, omanik 2026-12-16 — PR 1 kolmest)

Omanik 2026-12-16 („Делай” maketile `docs/review/profiil-maket`, ei ole repos): „Kokkuvõte” ja „Keeleprofiil” näitasid
sama asja eri numbritega (nt B1 · 60 % vs B1−) ja vead olid peidus dialoogis tehnilise kirjaga („-∅ → -d”).

- **Üks vaheleht „Profiil”** (`StudentProfilePage` tab id jääb `summary`; `?tab=keeleprofiil` avab sama). Ainult töötajad
  (admin + oma õpetaja). Eesti keele kaardil: üleval **üks tase** (Keeleprofiili üldtase, Harno 4 osaoskust) + lause +
  **6 osaoskuse plaati** (`learner/ProfiilTop.jsx`), igal peamine viga ja peamine tugevus (`skillHeadline`). Siis
  „Vanema aruanne / Enne tundi”, „Järgmised 3 sammu” + „Mida veel ei tea” (BrainBlock `hero={false} lamps={false}`),
  „Raskused”. Kõik muu (Õpilase pilt, Õpilase aju koos 5 lambiga ja 8 kriteeriumiga, Tüüpvead, Viimased tunnid, Kursuse
  tee, Kõne areng) on kokkuklapitud plokis „Rohkem”. Teise aine (inglise keel) kaardil jääb vana „Kokkuvõte” paigutus.
- **Osaoskuse leht** (`learner/SkillPage.jsx`, puhas mudel `learner/skillPage.js` + test): avaneb plaatide asemel (mitte
  dialoogina), „‹” viib tagasi. Plokid: ✓ **Mis tuleb hästi välja** (käes olevad lävendid `why.rows ok`, vähenevad
  veateemad, Harjuta punktid ≥ 80 %, 3 parimat lauset ▶-ga, iga tekst üks kord) · ✗ **Vead reegli kaupa** (kuni 5 teemat:
  reegel lihtsas keeles `TOPIC_RULE` / `WRITING_RULE`, 2 näidet „ütles → õige” — kindel parandus eespool, sama lause üks
  kord —, kuupäev, ▶, trend sõnadega) · lugemisel/kuulamisel valed vastused · **„Koosta tööleht nendest vigadest”**
  (olemasolev `ErrorHomework` + `focusHomeworkSource` 3 esimese teemaga; midagi ei saadeta enne „Saada õpilasele”).
  Täisnimekirjad (Kõik vead, Head laused, Kirjatööd, Lehed, Miks see tase + tunnid + Harjuta) — kokkuklapitud,
  `SkillDetailPanel.jsx` osad (eksporditud). Leht on tumedas teemas hele leht (`data-theme-scope="light"`).
- Andmeid juurde ei loeta ega kirjutata; reegleid/funktsioone ei muudetud.
- **Töölehtede vead (PR 2, `learner/sheetErrors.js`):** valmis eesti keele lehtede (`meta.language` ≠ 'en', aine pole
  muu keel) `errorLog` loetakse `describeAutoErrors` kaudu („kirjutas X, õige Y”) ja rühmitatakse `ruleForFix` reegli
  järgi; reeglita viga saab ülesande reegli ainult siis, kui kõik selle ülesande loetavad vead said sama reegli, muidu
  jääb ülesande pealkiri; sama nimega teemad liidetakse. Kirjutamine näitab ainult kirjutatud (mitte valitud) vastuseid
  + „Kirjutamisülesanded töölehtedel” (plokid `writing`, `examwriting`, `guidedletter`, ≥ 3 sõna, õpetaja tagasiside);
  Grammatika kõiki lehe vigu. Näide kannab silti „leht PP.KK”. Piirang: reegli valik on `ruleForFix`-i oma.
- **Järgmine PR:** (3) lugemine küsimuste kaupa (fakt vs järeldus).
- Lab: `/kokkuvote-lab.html?view=pilt` (väljamõeldud Mari). Pildid: `docs/review/profiil/`.

## Riskid

- Vale täpsus: „75 %” paistab nagu eksamitulemus → kiri „hinnang, mitte eksam”, „esialgne”, 5 % samm.
- Kolm erinevat protsenti (progressPoints „keeleoskus %”, Teekond „% teest”, uus % taseme sees) — pärast sammu 4
  vanad eemaldada või ümber nimetada.
- Kuulamise andmeid on vähe → üldtase on tihti esialgne.
- „Salvestuse järel” on reegel, mitte plokis märgitud fakt: käsitsi lehel võib lugemise küsimus juhuslikult olla
  kuulamisploki all. Kindlam: autor märgib küsimustele `g_listen`.
- Konstruktoris uue lehe tase on vaikimisi A2 (`engine/schema.js`): isiklik leht, mille taset ei muudetud, hinnatakse
  A2 lehena. Praegustel andmetel mõju tõestamata; lahendus enne sammu 4 (nt lehe tase vaikimisi õpilase kaardilt).

## Aspects

| aspect | source | computed where | status |
|---|---|---|---|
| **Kõne** (speaking) | every analysed lesson recording: `lessonRecordings.analysis.profile` (profile.py v2) | `lesson-recording/speechLevel.js` | live (docs/LESSON_RECORDING.md „Kõne tase”) |
| **Kirjutamine** (writing) | every handed-in free text ≥ 80 words: `worksheetAssignments.writingProfile` | `learner/writingLevel.js` | PR 1678: numbers only, no UI, the Mac job is off until the owner's yes |
| Lugemine / kuulamine | exam blocks of proovieksam worksheets (points per part) | — | not built: too few handed-in mock exams; next candidate |
| Sõnavara / grammatika | Harjuta (SRS cards, grammar engine), worksheet error log | — | not built; must not repeat speech / writing (same errors) |

Each aspect keeps its own number on the card; `overallLevel` (above) combines the four Harno skills into one level by
the owner's rule of 2026-12-09 — a learner may speak B1 and write A2+, both stay visible.

## Kirjutamine (writing level, samm 1 — PR 1678)

Shown through the shared `levelPercent.js`: `writingLevel(…).level` = `levelPercent(score, { points: texts })` with the
writing's **own** confidence (below) instead of the plain data-point count — e.g. `{ level: 'B1', pct: 35, step,
text: 'B1 · 35 %', confidence, provisional }`. No second scale or rounding of its own: above 5 (C1 median 5,5) it shows
„C1 · 50 %” … „C1 · 95 %”, never C2. The AI / translator check of the owner's decision is **not** in this PR (next step).
`confidenceOf` lives in `students/confidence.js` (a leaf module, re-exported by `brainSummary.js`), so Node tools can
import `levelPercent.js` / `writingLevel.js` without the UI graph.

### Which texts

`tools/lesson-transcriber/writing_profiles.js` `writingTexts(doc)`: a `worksheetAssignments` document with
`status: 'done'` (handed in — work in progress is never read or touched), subject Estonian (`subject` contains „eesti”;
without a subject: not an `en-` lesson), every **string** answer `<blockId>:…` whose block (from `worksheetDoc.blocks`,
older copies `worksheetData.blocks`) is `writing`, `examwriting`, `guidedletter` or `essay`, with **≥ 80 words** and
Estonian (`looksEstonian`). **Timed** (written on time, without help) = an `examwriting` block, or a worksheet whose
lessonId / title / topic says `eksam` (proovieksam, tasemeeksam), `kontrolltöö`, `proovitöö`, `e9-proov` or `exam`.

Production 2026-12-09 (read only): 35 handed-in texts of 15 learners (most learners 1–3 texts, one 9), plus 34 long
texts in work not handed in (never counted). Of the 35: writing 21, examwriting 8, guidedletter 6; 11 are timed.

### The profile (Mac transcriber, profile.py)

Each text goes through the **same `profile.py`** as the lesson recordings (EstNLTK 1.7.5 / Vabamorf + 12 rules, offline,
free): one line of the text = one learner line, no `prev`, no worksheet sources (exactly as the EVKK texts were run).
Stored per assignment (no sentences — the learner can read the document):

```
worksheetAssignments/{id}.writingProfile = {
  version: 1,                 // WRITING_PROFILE_VERSION (writingLevel.js) = WRITING_VERSION (writing_profiles.js)
  profileVersion: 2, profileRevision: 2, engine, computedAt, completedAt,
  hash,                       // sha1 of the profiled texts: a changed answer → profiled again
  timed,                      // any text timed
  texts: [{ key: 'w1:text', type: 'writing', words, timed,
            m: { words, stw, len, sub, cas, ten, err, voc, lexB1, conn, errKinds } }]
}
```

Rules: none needed — the transcriber writes with the Admin SDK; staff and the learner already read
`worksheetAssignments`. The only Cloud Function on this collection (`queueLearnerWorksheetReviewEmail`) mails only on a
first teacher review (`firstReview`), so this write sends nothing. The CRM saves answers with `updateDoc` / merge, so it
never drops the field; `updatedAt` is not changed.

When: once a day inside the transcriber loop (`index.js` `writingWork`), **only with `WRITING_PROFILES=on`** in the
launchd environment (default off). One light query (`status == done`, 7 fields), a full read only for assignments not yet
looked at (a local list `~/KeeleSeppTranscriber/writing-profiles/seen.json`: id → completedAt), each write a transaction
that re-reads the document and writes only `writingProfile`, only when still handed in with the same texts. A replaced
older profile goes to `~/KeeleSeppTranscriber/writing-profiles/backup.jsonl`.

Manual run (dry run is the default and writes nothing, not even the seen list):

```
cd <fresh origin/main worktree>/tools/lesson-transcriber
NODE_PATH=$HOME/KeeleSeppTranscriber/app/node_modules \
GOOGLE_APPLICATION_CREDENTIALS=$HOME/KeeleSeppTranscriber/service-account.json \
PROFILE_PYTHON=$HOME/KeeleSeppTranscriber/venv/bin/python node writing_profiles.js            # dry run
… node writing_profiles.js --write [--limit 5] [--id <assignmentId>]                         # only on the owner's yes
```

Turning the daily job on (owner's yes; not done in this PR): copy `writing_profiles.js`, `index.js` to
`~/KeeleSeppTranscriber/app` (backup first, as for `profile.py`), add `WRITING_PROFILES=on` to the plist
`EnvironmentVariables`, then `launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber`.

### The norms (`crm-v2/src/features/learner/writingLevel.js`)

Source: EVKK / ELLE, Tallinn University (https://elle.tlu.ee), texts CC BY 4.0 — attribution to TLÜ digitehnoloogiate
instituut and elle.tlu.ee. The **expert subcorpus** „Eesti keel teise keelena” (`cFOoRQekA`, level assessed by ≥ 2
specialists) gives the anchors; the exam subcorpus (`clWmOIrLa`, level = the exam taken) is the external check. The
corpus texts are never committed (download and profiles: `tools/speech-calibration/evkk.py`, `/tmp/evkk`).

Texts ≥ 80 words: expert 553 (A2 74, B1 284, B2 149, C1 46), exam 882. Medians (= the anchors) and how well each
measure alone separates neighbouring levels (AUC, 0,5 = chance; expert | exam):

| measure | profile field | A2 / B1 / B2 / C1 median | AUC A2/B1 · B1/B2 · B2/C1 expert | exam |
|---|---|---|---|---|
| lexB1 — % distinct content lemmas B1+ | `info.lexB1Share` | 14 / 18,25 / 25,6 / 34,2 | 0,66 · 0,75 · 0,82 | 0,33 · 0,91 · 0,91 |
| cas — cases really used | `caseKinds` | 5 / 6 / 8 / 10 | 0,68 · 0,72 · 0,77 | 0,61 · 0,58 · 0,71 |
| sub — % statements with a subordinate clause | `subordinate.share` | 18 / 33 / 39 / 45 | 0,65 · 0,59 · 0,63 | 0,93 · 0,85 · 0,55 |
| len — words per statement | `sentenceLength.avg` | 8,4 / 9,8 / 11,2 / 13,1 | 0,65 · 0,65 · 0,71 | 0,83 · 0,80 · 0,72 |
| err — errors per 100 words (fewer = better) | `errorsPer100` | 6,8 / 4,7 / 3,3 / 1,6 | 0,75 · 0,69 · 0,82 | 0,57 · 0,77 · 0,67 |
| *voc (not used)* | `vocabulary.aboveA1` | 15,8 / 19,9 / 25,8 / 32,2 | 0,67 · 0,76 · 0,73 | 0,15 · 0,87 · 0,97 |
| *conn (not used)* | `info.b2Connectors` | 0 / 0 / 0,47 / 1,04 | 0,52 · 0,63 · 0,73 | 0,15 · 0,56 · 0,71 |
| *ten (not used)* | `tenseKinds` | 1,5 / 2 / 2 / 3 | 0,59 · 0,66 · 0,66 | 0,54 · 0,57 · 0,59 |

Formula: a median stands for the **middle** of its level (A2 2,5 · B1 3,5 · B2 4,5 · C1 5,5); a measure is linear between
the medians, the end segments are extended, clamped 1 … 6. Text score = weighted mean, weights = the measure's mean
adjacent AUC − 0,5, normalised: **lexB1 0,24 · cas 0,22 · sub 0,12 · len 0,17 · err 0,25**. A missing measure is left
out, the others scaled up.

Accuracy (`node tools/speech-calibration/evkk-writing.mjs`, the target was adjacent AUC ≥ 0,75):

| check | AUC A2/B1 | B1/B2 | B2/C1 | exact level | ±1 level |
|---|---|---|---|---|---|
| leave-one-out, expert texts | **0,79** | **0,81** | **0,92** | 60 % | 98 % |
| frozen `writingLevel.js`, expert | 0,80 | 0,81 | 0,92 | 60 % | 98 % |
| frozen, exam subcorpus (not used for the anchors) | 0,76 | 0,95 | 0,91 | 54 % | 99 % |

**profile.py revision 2 (2026-12-10, merged from main: copula, comparative, V2 attribute, tuleb + da, unknown forms are
not past-tense errors)** changed only the error count: the EVKK texts were profiled again (`/tmp/evkk/rev2`), the `err`
anchors moved from 7 / 4,9 / 3,6 / 1,9 to 6,8 / 4,7 / 3,3 / 1,6, the other measures and the weights did not change (the
table above is revision 2). Revision 0 for comparison: frozen expert 0,79 · 0,81 · 0,92, exam 0,82 · 0,95 · 0,90 — the
exam A2/B1 check fell to 0,76 (still ≥ 0,75). `writingProfile.profileRevision` stores the revision a text was profiled
with; a later revision that moves the anchors = re-run this research and raise `WRITING_PROFILE_VERSION`.
The CRM rule „unsure errors (`check`) are not counted” (`lesson-recording/countableErrors.js`, PR 1689) does not apply
here: the writing level uses only profile.py's own rule errors (`errorsPer100`), never the GEC list of a lesson.

Other measure sets checked (leave-one-out expert · exam): + voc 0,79/0,83/0,92 · 0,70/0,96/0,95 (the exam A2/B1 falls
below 0,75: A2 exam prompts carry B1 words); without sub 0,79/0,82/0,93 · 0,77/0,94/0,92; + conn no gain; ≥ 150 words
only: A2 has 37 texts left. The five measures of the brief are kept: the only set with every AUC ≥ 0,75 in both.

One text is a weak witness (exact level 60 %), so the learner level is the weighted mean of all texts:

- texts of the last **365 days**, weight = 0,5^(age / **120 days**) × min(1, words / **250**) × **3 for a timed text**
  (homework may be written with a dictionary, a translator or help; a timed text shows the learner's own level);
- score = weighted mean, `sd` = weighted standard deviation, `per` = each measure's weighted value and score;
- `confidence`: **esialgne** with < 3 texts (or no timed text and < 600 words), **kindel** with ≥ 6 texts of which ≥ 2
  timed, otherwise keskmine.

### First look at production (read only, 2026-12-09, profile.py revision 0 — not re-run with revision 2)

The pilot learners A…J with the owner's speaking level (the same letters as `speechCalibrationFixture.js`; texts
profiled locally, nothing written):

| learner | owner | speech | writing | texts / timed |
|---|---|---|---|---|
| A | A2+ | A2 · 65 % | A2 · 35 % (esialgne) | 4 / 0 |
| B | B1+ | B1 · 35 % | A2 · 95 % (esialgne) | 2 / 1 |
| C | A2 | A2 · 45 % (esialgne) | — | 0 |
| D | B1 | B1 · 25 % | B1 · 35 % (esialgne) | 2 / 2 |
| E | A2 | A2 · 90 % | B1 · 10 % | 3 / 3 |
| F | A2+ | A2 · 65 % | — | 0 |
| G | B2− | B1 · 30 % | B1 · 95 % | 9 / 0 |
| H | B1+ | B1 · 5 % | B2 · 50 % | 3 / 0 |
| I | B2 | B1 · 45 % (esialgne) | — | 0 |
| J | B2 | B1 · 60 % (esialgne) | B2 · 55 % (esialgne) | 1 / 0 |

Distance to the owner's level (owner step → its middle: A2 2,5, A2+ 2,83, B1 3,5, B1+ 3,83, B2− 4,17, B2 4,5) on the 7
learners with texts: writing 0,43 of a level, speech 0,55, the mean of both 0,38. Writing lifts the B2 learners (G, J)
that speech compresses, and H's homework texts look B2 while the owner hears B1+ (no timed text — homework can be
helped). With 7 learners this is noise-level evidence; the owner rated speaking, not writing.

### Known limits

- 35 texts of 15 learners: most learners will be „esialgne” until they hand in more texts; the proovieksam / kontrolltöö
  texts carry the weight.
- profile.py counts errors by 12 rules (no spell checker): a text with many spelling errors looks better than it is; EVKK
  has no public error annotation to calibrate against.
- lexB1 depends on the topic (an exam prompt hands the learner B1 words): that is why the exam A2/B1 lexB1 AUC is 0,33.
- Texts may be written with help (homework) or copied — the timed weight limits this, it does not detect it.
- Re-check: when ≥ 20 learners have ≥ 3 texts, compare with the owner's (or a teacher's) writing level; re-run the EVKK
  research after any `profile.py` change (a new profile version = a new `WRITING_PROFILE_VERSION`, re-profile all texts).

Re-run the research: `python3 tools/speech-calibration/evkk.py download` (once),
`$HOME/KeeleSeppTranscriber/venv/bin/python tools/speech-calibration/evkk.py profile`,
`node tools/speech-calibration/evkk-writing.mjs [--min 80] [--measures lexB1,cas,sub,len,err]`.
