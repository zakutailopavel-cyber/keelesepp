# Kokkuvõte — õpilase kokkuvõtte andmemudel (samm 1/2, ilma liideseta)

Omanik 2026-12-08: üks „Kokkuvõte” vaade õpilase kohta. Liides ootab maketi `docs/review/kokkuvote-mockup-2026-12.html`
kinnitust. See dokument kirjeldab ainult andmekihti, mida vaade loeb.

Fail: `crm-v2/src/features/students/studentSummary.js` (puhas: ei loe Firestore'i, ei kirjuta midagi, Reacti pole).
Testid: `studentSummary.test.js` (ainult väljamõeldud õppijad).

## Sisend

```
buildStudentSummary({ student, lessons, assignments, recordings, harjuta, course, now, describe? })
```

| väli | allikas (Firestore / teenus) | mida loetakse |
|---|---|---|
| `student` | `students/{id}` | `level`, `targetLevel`, `enrollments` (estimateLevels) |
| `lessons` | tunnipäevik (normalizeLesson) | `id`, `date`, `status` ('Toimunud', 'Puudus…', 'Tühistatud'), `topic`, `notes`, `topicLessonId` |
| `assignments` | `worksheetAssignments` (normalized) | `status`, `completedAt`, `dueDate`, `score {correct,total,pct,perGoal}`, `errorLog`, `worksheetDoc`, `lessonId`, `phase`, `title` |
| `recordings` | `lessonRecordings` (toores; siin `groupRecordings`) | `startedAt`, `status`, `transcript`, `analysis {checked, errors[{said,corrected,kind,unsure,source}], speech}` |
| `harjuta.stats` | `petLessonStats` | rääkimise hinnang (skillEstimate) |
| `harjuta.words` | `studentWords` | `box`, `reviews`, `reviewedAt` (sõnavara, unustatud sõnad) |
| `harjuta.grammar` | `users/{uid}.practice.grammar` | `points`, `wrong` (grammarStats.js). Production 2026-12-09: ainult 2 kontol 24-st → „grammatika enne” töötab harva |
| `harjuta.days` | `users/{uid}.practice.learnDays` | Harjuta aktiivsus (iga lõpetatud samm, sõna või lause; progress.js). **Mitte** `practice.days` — see on ainult vanad „Minu vead” päevad (B1, kontrollija 2026-12-09) |
| `harjuta.items` | Harjuta kursuse laused (`practice/engine/extract.js`) | `lessonId`, `grammar`, `id` |
| `course.curriculum` | Õppevara (`libraryService.listCurriculum`) | moodulid ja tunnid (buildTopicCatalog), `roadmapKind`, `roadmapTag` |
| `describe` | valikuline `describeAutoErrors` (errorText.js) | stuudio-töölehe `errorLog {key, answer}` → vale / õige |

**Üks õppeaine korraga (B3, `kokkuvoteSubject.js`).** Mitme ainega kaardil on Kokkuvõte valitud aine kohta (valik
„kõik” → kaardi põhiaine, vahekaart ütleb seda reaga). Kaart filtreerib tunnid ja graafiku; vahekaart filtreerib ise
(admin ja õpetaja): töölehed — Õppevara tunni `subject`, siis `en-` id, siis andnud õpetaja (lehe enda `subject` on
kaardi põhiaine ja on viimane variant); salvestused — `language: 'en'` = Inglise keel, muu = Eesti keel (muu aine:
selle aine tundide päevad); sõnad — salvestuse keel `invitationId` järgi, muu = Eesti keel; Harjuta (`practice`) ainult
Eesti keelel. `student` = kaart selle aine õppesuunaga (`studentForSubject`), nii et tase, siht ja kursus on selle aine omad.

## Väljund

- `verdict { sentence, nextStep, tone }` — numbrid `studentVerdict.js` ahelast (skillEstimate + autoSkills), lause teeb
  `verdictSentence()` 8 kriteeriumist, ilma protsentideta ja ainult mõõdetud kriteeriumidest:
  - tugevad (≥ 75 %, kuni 2) ainult keeleoskustest (maketi järgi kohalkäimist ei kiideta); nõrk (< 60 %, madalaim)
    võib olla ka kohalkäimine või kodune töö;
  - „Kõik oskused on ühtlased …” / „… vajavad veel tööd” ainult siis, kui mõõdetud on vähemalt 3 keeleoskust;
  - andmeid vähe: alla 3 toimunud tunni „pärast 3 tundi …”, muidu „vaja töölehti ja salvestatud tunde”.
  `nextStep`, `tone` ja `parentText` räägivad sellest, mida lause nimetab. `studentVerdict` tekst jääb muutmata
  (SkillEstimateCard).
- `criteria[8] { key, label, pct|null, trend|null, noData, basis }` — kuulamine, lugemine, kirjutamine, rääkimine,
  grammatika, sõnavara, kohalkäimine, kodutöö + Harjuta. `pct` = sama number, mida näitab „Õpilase hinnang”
  (keeleoskused: % teest sihttasemeni; kirjutamine, kohalolek, kodutöö: absoluutne %). Andmeid pole → `noData: true`,
  `pct: null`, mitte 0.
  - `trend`: viimased 30 päeva miinus eelmised 30 (kohalolek, kodutöö + Harjuta, kirjutamine); keeleoskustel
    skillEstimate'i 4 nädala trend (28 päeva). Kui ühes aknas on liiga vähe andmeid → `null`.
  - Kodutöö + Harjuta = kodutööde % ja Harjuta harjumuse % keskmine (kui ainult üks on olemas, siis see).
    Harjuta harjumus: `learnDays` 30 päevas, 3 päeva nädalas = 100 % (`HARJUTA_WEEK_GOAL`) — **kinnitamata** (eeldus,
    vajab omaniku kinnitust).
  - **Kohalkäimine ja kodutöö + Harjuta: üks 30 päeva aken** (B9): number, `basis` ja trend samast aknast
    (`attendanceOf` / `homeworkOf` 30 päeva). „Õpilase hinnang” (`studentVerdict`) loeb endiselt 60 päeva.
  - **Rääkimine salvestustest (ainult admin, 2026-12-09):** kui töölehtedel rääkimise andmeid pole (`noData`), lisab
    vaade (`speakingFromSpeech`, `kokkuvoteView.js`) reale `speech { text, note, trend, basis }` „Kõne taseme” järgi
    (`lesson-recording/speechLevel.js` v2, samad salvestused): `text` = tase või vahemik („A2+ … B1”), `note` =
    „tundide salvestustest” (usaldus keskmine / kindel) või „esialgne”; `trend` = astmete vahe 30 päeva tagusega (siis
    taset polnud → `null`). `buildStudentSummary`, otsuse lause ja `parentText` jäävad töölehtede andmetele; õpetaja
    näeb rida nagu enne (nagu „Kõne areng” — ainult admin).
- `mistakes[≤4] { key, label, ruleId, count, sources, example {wrong, right} }` — viimase 5 toimunud tunni ajast
  (päevik + salvestused; tunde pole → 30 päeva): salvestuste `analysis.errors` (ilma `unsure`) ja töölehtede
  `errorLog`. Rühmitus: grammatikareegel `ruleForFix(said, corrected)`; kui reeglit ei leia, analüsaatori vealiik
  (`kind`), töölehel ülesande nimi.
- `lessons[≤4] { date, lessonId, title, note, tag }` — `tag`: 'puudus' (puudumine), 'hästi' / 'kordame'
  (sama päeva salvestatud tunni `lessonVerdict` toon; salvestuseta tunni teema töölehtede % ≥ 75 / < 50), muidu `null`.
- `course { courseTitle, modulesTotal, modulesDone, currentModule {key,title}, lastModuleCheck {pct, grade, title, date}, sideModules[], cardCourse, mismatch, noData }`
  — moodul on läbitud, kui kõik tema tunnid on toimunud õpetajaga või kolm lehte tehtud; hinne `gradeSuggestion.js`.
  - **Põhiliin ja lisamoodulid (B2):** tund kuulub põhiliini, kui tema id lõpeb numbriga (`a2b1-013`, `b1b2-006`,
    `en-b2-012`; `isSpineLesson`). Lisamoodulid (`MODULE.supplement`: „Käänete kordamine” `b1b2-k…`, „Suuline osa”
    `…-s…`, A2 „Kontrolltöö” `a2-kt…`, `a2-l…`, e-eksam `a2b1-ee…`) on Õppevara nimekirja lõpus ja ei määra, kus õppija
    kursusel on: `modulesTotal`, `currentModule` ja järgmine tund loetakse ainult põhiliinist; alustatud lisamoodulid
    on eraldi `sideModules [{title, done, total}]`.
  - **Kursus toimunud tundide järgi (B6):** kursus = see, kuhu kuulub enamik toimunud tundide `topicLessonId`-sid
    (vähemalt 2); kui see erineb kaardi tasemest → `mismatch: true`, `cardCourse` = kaardi kursus. Toimunud
    kursusetunde pole → kaardi tase → siht nagu enne.
- `review[≤5] { kind: 'grammar'|'sentence'|'word', id, label, why }` — **ainult juba toimunud tundidest**
  (`coveredPool`, omanik 2026-12-01), grammatika enne: nõrgad grammatikateemad, siis „Minu vead” laused, siis unustatud
  sõnad (`box 0` pärast kordamist).
- `beforeLesson { sentence, twoMistakes, review }` — õpetajale / Paspartule enne tundi.
- `parentText` — sama otsus lihtsate sõnadega, ilma protsentide ja numbriteta (inimene saadab).
- `noData` — ükski kriteerium ei ole mõõdetud.

## Lüngad (allikat veel pole või on nõrk)

1. **Mooduli kontroll** — leitakse tunni liigi järgi (tabel allpool). `a2-097`, `a2-099` ja `b1b2-089` (proovieksamid)
   on õppekavafailides nüüd `assessment` (agent/check-kinds). Piirangud: baasi `curriculumLessons` kirjed ei muutu ise
   — kuni `roadmapKind` pole seal uuendatud (omaniku loal), Kokkuvõte neid kolme kontrolliks ei loe; production'i
   väärtusi pole päris baasist kontrollitud (ainult repositooriumi koodist). `b1noor` 1. tund (sisenemistest) on `check`
   ja loetakse: õppekavaandmetes eraldi diagnostika liiki pole. `a2-001` ja `a2b1-001` (lähtediagnostika) ei loeta.
2. **Harjuta harjumuse norm** — 3 päeva nädalas on eeldus.
3. **Sõnavara trend** — kaardi `box` ajalugu ei salvestata, trend ainult töölehtede sõnavaraülesannetest.
4. **Kuulamine** — ainult töölehtede kuulamisülesanded (`g_listen`); tunnisalvestus kuulamist ei mõõda.
5. **Stuudio-töölehe vead** vajavad `describe`'i (errorText.js) — vaade peab selle kaasa andma, muidu jäävad need vead
   välja (vanad `given/correct` kirjed loetakse ka ilma).
6. **Õpetaja tunnimärkus** tuleb ainult päeviku `notes` väljast; „räägib 38 % ajast” (maketis) tuleb `lessonTrend`ist
   ja selle teksti teeb vaade.
7. Maketi alapealkiri („Viimase 5 tunni põhjal · 41 vastust …”) — loendurid on `criteria[].basis` ridades, ühte rida
   mudel veel ei tee.

## Tunni liik (`curriculumLessons.roadmapKind`, andmefailides `kind`)

Allikad: `data/keelesepp-*.json`, `crm-v2/src/features/curriculum/*Curriculum.js` ja vanad paigalduslehed (git ajalugu:
`haldus-*-roadmap`, C1 paigaldus), mis kirjutasid `roadmapKind: lesson.kind`.

| kursus (tunni id) | väärtused | kontroll |
|---|---|---|
| Eesti keel A2 (`a2-`) | `grammar`, `vocabulary`, `communication`, `reading`, `listening`, `writing`, `integrated`, `assessment` | `assessment` |
| Eesti keel B1 (`a2b1-`), B2 (`b1b2-`) | `lesson`, `assessment` (sh vahe- ja lõpphindamine) | `assessment` |
| C1 (`est-c1-`) | `theme`, `grammar`, `assessment` | `assessment` |
| Eesti keel 9. ja 12. klass (`ek9`, `ek12`), B1 noortele, käänded | `theme`, `check` | `check` |
| English A2, B1, B2 | `theme`, `check` | `check` |
| Matemaatika | `theme`, `check` (Kontrolltöö, Proovieksam) | `check` |
| Lastele (`kidsCurriculum.js`) | `theme`, `project`, `check` (= „Pidu”) | **mitte ükski**: `check` + `roadmapTag: 'Pidu'` on pidu |
| B1 eksamiks (`b1ekspCurriculum.js`), kooli ainekavad (`tools/school-plans`) | `theme` | — |

Väärtusi `exam` ja `moduleCheck` andmetes ei ole.

Reegel (`checkByKind`): liik `assessment` või `check` → kontroll; muu liik → **ei ole** kontroll (pealkiri ega lehe
märge seda ei muuda). Ainult liigita tunni või õppekavavälise lehe puhul kehtivad vanad tunnused: tunni `assessment` /
`format: 'exam'` / `type: 'test'`, `worksheetDoc.meta.assessment` / `format: 'exam'`, pealkiri „Kontroll …”.

## Õpilase aju (vahekaardi uus ülaosa, omaniku OK 2026-12-09)

Fail: `crm-v2/src/features/students/brainSummary.js` (puhas; testid `brainSummary.test.js`, väljamõeldud õppija).
Loeb ainult `buildStudentSummary()` tulemust ja samu andmeid, mida vahekaart juba laadib (+ kaardi graafiku
esinemised). Uusi Firestore'i välju, reegleid ega funktsioone pole.

```
buildBrainSummary({ summary, student, lessons, assignments, recordings, words, practice, curriculum, occurrences, isAdmin, hasAccount, now })
→ { name, thin, hero { kicker, sentence, sub, confidence {level, note} }, goal, lamps[5], steps[≤3], unknown[], certainty }
```

- **Hindamise reeglid (PR B, kontrollija 2026-12-09):**
  - *Keelelambid (B4):* „% teest sihini” võrreldakse õppija enda keskmisega (lambid usaldusega ≥ keskmine, vähemalt 2):
    ≥ 10 p.p. üle → „ees” (sinine), ±10 → „samas tempos” (sinine), ≥ 10 alla → „jääb maha” (jälgi). Keelelamp ei ole kunagi
    punane; punane ainult absoluutne: harjumus (Regulaarsus < 60 %) või kõne taseme langus ≥ 0,15 (kindla tasemega).
    Ainult üks kindel keelelamp → „võrdlus puudub”.
  - *Esialgne (B8, B10):* lamp alla 3 andmepunkti (nt 0 % või 100 % ühe lehe järgi) → olek „esialgne”, ei pidurda kunagi.
    Admini kõne lamp ilma 30 päeva taguse tasemeta või esialgse tasemega → „esialgne”.
  - *Siht käes (B5):* ainult kõne taseme usaldusega ≥ keskmine; muidu „on kõne järgi esialgu …”. Üldine usaldus: andmetega
    lampe 1 → esialgne, 2 → kõige rohkem keskmine. `thin`: alla 2 keelelambi (mitte Regulaarsus) usaldusega ≥ keskmine;
    siis lause ütleb, millistel oskustel on mõõtmisi vähe.
  - *Pidurdab / kasvab (B7):* pidurdab = usaldusega ≥ keskmine lambist: punane, siis „jääb maha” (suurima vahega), siis
    tasane kõne. „Kasvab” trendist ≥ +5 p.p. (kõnel ≥ +0,1 astet, võrdlus ümardamata — B12), mitte pidurdava lambi kohta.
    Kirjutamisel lampi pole (ainult „Suured kriteeriumid” ja „Mida veel ei tea”), seepärast võib `studentVerdict`
    nimetada teist nõrka kohta.
  - *Kaart vastupidi (B10):* siht < tase (nt B2 → B1) → keelelampidel „% teed” ei arvutata, „kontrolli kaarti”
    (lause, `goal`, „Mida veel ei tea” → „Kaart”). Kuulamist pole → „Mida veel ei tea” → „Kuulamine”.
  - *Tekst (B11):* lauses Harjuta elemente (sõnu, õpilase lauseid) ei ole — „Harjutas kordab N asja / grammatikat”;
    üks punkt lause lõpus, suur algustäht. „Sõna” üle 3 sõna (`WORD_MAX_WORDS`) ei lähe kordamisse. Nõrk kohalkäimine →
    „räägi tunniaegadest” ja samm „kokkulepe kindlate tunniaegade kohta”.
  - *Siht ja kontroll (B12):* siht = kaardi `targetLevel` igal pool (kõne skaala mõõdab kursuse sammu, erinevus öeldakse).
    „Viimane kontroll” = selle kursuse põhiliini kontroll, mitte praegusest moodulist kaugemal, kõik faasid tehtud (ühe
    lehe kontroll nagu on); tulemus = lehtede keskmine, pealkiri = Õppevara tunni pealkiri. Aeg sihini („Praeguse
    tempoga …”) — vt N9 (`etaRange`), endine `etaTrusted` on eemaldatud.
- **Regulaarsus (B9):** üks 30 päeva aken: lambi number = nõrgem harjumus (kohalkäimine „tundides” või kodutöö + Harjuta),
  tema nimi, värv ja trend; faktid „tunnid 7 / 11 toimus”, „kodutööd 1 / 8 tehtud”, „Harjutas viimati” (`learnDays`).
- **Lambid** (järjekord): Rääkimine, Grammatika ja täpsus, Sõnavara, Lugemine ja kuulamine, Regulaarsus.
  `state`: `good` (korras) ≥ 75 %, `watch` (jälgi) ≥ 60 %, `alarm` (probleem) < 60 % — samad lävendid nagu
  `verdictSentence` (`STRONG_PCT` / `WEAK_PCT`); `none` = andmeid pole (`need` ütleb, mida on vaja). Kaks rida koos
  (lugemine + kuulamine; kohalolek + kodutöö/Harjuta) → lambi määrab nõrgem.
- **Rääkimine:** admin → „Kõne tase” (`speechLevel` v2): väärtus = tase/vahemik, usaldus = speechLevel'i oma,
  `good` kui siht käes või tase tõusis 30 päevaga ≥ 0,05, `alarm` kui langes ≥ 0,15, muidu `watch`; faktid lause
  pikkus, kõrvallaused, käänded. Õpetaja → kriteeriumi `speaking` % (töölehed / tunni analüüs) või „andmeid pole”.
  Kõik speechLevel'ist (tase, ETA, „vead kõnes”, „kõnes üle A1”) ainult adminile.
- **Usaldus lambi kohta:** andmepunktid (`criteria[].points`: töölehed / analüüsitud tunnid; regulaarsusel märgitud
  tunnid 30 päevas) < 3 → esialgne, 3–5 → keskmine, ≥ 6 → kindel. Üldine usaldus = lampide mediaan (paarisarvu korral
  madalam).
- **Trend:** kriteeriumi 30 päeva trend (protsendipunktid); kõnel taseme vahe 30 päeva tagusega. Joon (`series`) ainult
  kõnel (kuud) ja regulaarsusel (aktiivsed päevad nädalas, 6 nädalat).
- **Siht (`goal`):** admin + kõne tase + kaardi siht → skaala A2…B1 jne ja „Praeguse tempoga … ≈ kuu aasta” ainult
  siis, kui `speechLevelView` annab kuupäeva (`goal.eta.at`); muidu kursuse moodulid.
- **Järgmised 3 sammu:** (1) järgmine tund: kuupäev graafiku esinemistest (puudub → „kuupäev graafikus puudub”) +
  kursuse **põhiliini** esimene toimumata tund pärast viimati (kuupäeva järgi) toimunud põhiliini tundi; päevikus pole →
  pärast kõige kaugemat lehtedega tehtud tundi (`courseAhead`, B2); kursus vastu kaarti → märge (B6) + nõrgima lambi ülesanne;
  (2) Harjuta: `summary.review` (ainult toimunud tunnid); (3) kontroll: sama mooduli järgmine `checkByKind` tund, mitu
  tundi enne seda ja graafiku järgi ligikaudne kuupäev.
- **Mida veel ei tea:** puuduvad andmed sõnadega (kirjutamine, `none`-lambid, esialgsed lambid koos andmepunktidega,
  sõnavara trendi lünk) — mitte kunagi „0 %”.
- **Vähe andmeid (`thin`)**: kõik lambid `none` või esialgsed → lause „Esialgne pilt: N tundi, N töölehte … vaja veel
  …” (`FIRM_LESSONS` 5, `FIRM_SHEETS` 3), siht ja sammud jäävad ära.

- **Teine ring (kontrollija 2026-12-09 päris andmetel, N1–N10; `brainRound2.test.js`):**
  - *N1 kursus:* `heldCourse` vaatab viimast `RECENT_SPINE` = 3 toimunud **põhiliini** tundi (päeviku kuupäeva järgi):
    enamuse kursus; viik → kaardi kursus, kui see on viigis, muidu uusima tunni kursus. Kogu ajaloos peab sellel kursusel
    olema ≥ 2 põhiliini tundi, muidu otsustab kaart. Vanad diagnostikatunnid teisest kursusest ei vii õppijat tagasi.
  - *N2 skaala:* kõne skaala läheb kaardi sihini, kui see on skaalal (A1→B1: kuni B1, A2 vahepeal); pealkiri = skaala
    lõpp („Tee sihini · B1”). Siht väljaspool kõne skaalat (C1) → „Samm B2 · siht C1”. Marker ≤ 95 %, kuni kaardi siht pole
    kindla tasemega käes. Kursuse skaalal, kui kursuse samm ≠ kaardi siht: „Kursus A2 · siht B1”, marker ≤ 95 %.
  - *N3 Harjuta vs kodutöö:* kodutöö = ainult tähtajaga lehed (`homeworkOf`). Neid pole → Regulaarsuse rida on „Harjuta”
    („ainult Harjuta päevad”), fakt „kodutööd: tähtajata — ei mõõdeta”; lause ja samm ei nimeta kodutööd nõrgaks kohaks.
    Lambil on oma sõnad: `nextSaid`, `focusTask`.
  - *N4 thin:* `thin` loetakse admini ja õpetaja ühistel andmetel (Rääkimine töölehe/tunnianalüüsi rea järgi); admini kõne
    tase võib ainult lisada, mitte võtta. `thin` korral jäävad sammud „Järgmine tund” (kuupäev + põhiliini järgmine tund)
    ja „Kontroll”; Harjuta sammu ja nõrka kohta pole. Pealkiri „Järgmised sammud” (kui samme pole 3).
  - *N5 üks keelelamp:* olek „ainus mõõdetud” + `caption` „X % teest sihini — võrrelda pole veel millegagi”. Kindla
    andmetega keelelamp, mis langes ≥ `FALL_PCT` (15) p.p. 30 päevaga → lauses „grammatika langes N punkti kuuga”.
  - *N6 kirjutamine:* oma lampi pole; fakt „kirjutamine X % õigeid” lambis „Grammatika ja täpsus” ja kandidaat
    „pidurdab” (piisavalt vastuseid ja < 60 %), samm „üks lühike kirjutamisülesanne”.
  - *N7 tekst:* kaks lauset: „Järgmises tunnis … . Harjutuses kordame N asja toimunud tundidest.”; fakt „viimane Harjuta päev”.
  - *N8 tüüpvead:* töölehe rida ilma grammatikareeglita, mille ülesanne on juhend (`isInstruction`: tühi, < 3 tähte, lõpeb
    „.”/„!”/„?”, sisaldab „→”), ei ole veatüüp.
  - *N9 aeg sihini (`etaRange`):* ainult täis kalendrikuud (praegune kuu ei loe), ≥ 3; tõus = vähimruutude sirge viimase 3 kuu
    kaudu ≥ 0,05 astet kuus; vahemik = tõus ± müra (`SPEECH_STEADY` mõlemas otsas) → aastaaeg(ad) („suvi–sügis 2027”,
    „talv 2028” = dets 2027 – veebr 2028), üle 24 kuu → „üle kahe aasta”.
  - *N10:* esialgne 0 % → „—”; kontroll päevikus toimunud, aga hinnatud lehte pole → „Varasema kontrolli tulemust pole
    salvestatud”; kaardi tase ja kõne tase ≥ 2 CEFR-astet lahku → „Mida veel ei tea” → „Kaart: Kaardil A1, kõnes B1 —
    kontrolli kaarti” (ainult admin); `hasAccount === false` (presence.forStudent) → „Harjuta konto puudub”, Harjuta päevi
    ei loeta ega lepita kokku; üldine usaldus ≤ keskmine, kui andmed on ainult ≤ 2 keelesuunast 4-st (rääkimine,
    grammatika, sõnavara, lugemine/kuulamine); õpetaja „Kui kindel see pilt on?” ei nimeta kõne taset.
  - Labor: `kokkuvote-lab.html?view=growth&score=2.5&card=A1-B1` (N2 skaala). Ekraanipildid: `docs/review/mozg-fix-round2-2026-12/`.

- **Õpetaja hinne (SYSTEM_MAP parandus 5, 2026-12-10, `students/teacherGrades.js`).** Eraldi signaal, kõne tase
  (`speechLevel`) ei muutu. Viimase 90 päeva kontrollitud tööd: `skillGrades` (Lugemine/Kuulamine → „Lugemine ja
  kuulamine”, Grammatika ja Kirjutamine → „Grammatika ja täpsus”, Sõnavara, Rääkimine; võtme suurtäht ei loe) ja ainult
  `teacherGrade`-ga töö oskustele, mida lehe plokid treenivad (`suggestedSkills`). Lamp saab esimeseks faktiks
  „õpetaja hinne: 4 / 5 · 2 tööd”. Kaal: mõõdetud andmed võidavad — hinne ei tõsta lampi ega muuda %-i; ta **täidab** tühja
  lambi (≥ 2 tööd: `lampState(gradePercent)`, 1 töö: esialgne; selline lamp ei tee pilti „kindlaks”) ja **langetab**
  „korras” → „jälgi” („õpetaja hinne madal”), kui ≥ 2 hinde keskmine ≤ 2,5 (siis võib lamp ka „pidurdada”).
  `students.skillMap` = ainult fakt („60 % oskuste kaardil”) lambile, millel hinnatud tööd pole, ja ainult eesti keele pildis.

### Liides (PR 2/2)

`KokkuvoteTab.jsx` arvutab `buildBrainSummary()` samas `useMemo`'s nagu kokkuvõtte; graafik = kaardi
`subjectSchedule` (`StudentProfilePage` annab `schedule`), esinemised 42 päeva ette (`occurrencesForDates`).
`BrainBlock.jsx` + `brain.css` joonistavad vahekaardi ülaosa (lause + siht, 5 lampi + legend, „Järgmised 3 sammu”,
„Mida veel ei tea”). Vana tume otsuseriba jääb ära; „Suured kriteeriumid” (8 rida) avaneb lambi või nupu „Kõik 8
kriteeriumi” klõpsul. Allpool jäävad Tüüpvead, Viimased tunnid, Kursuse tee + Korda Harjutas, Kõne areng (admin).
Labor: `kokkuvote-lab.html?view=growth` (admin), `&role=teacher` (õpetaja), `?view=new` (uus õpilane, vähe andmeid).
Ekraanipildid: `docs/review/mozg-2026-12/`.
